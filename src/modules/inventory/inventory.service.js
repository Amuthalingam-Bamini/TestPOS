import { db } from "../../utils/prisma.js";

export const getInventorySummary = async () => {
  const query = `
    SELECT
      i.id AS "itemId",
      i.name AS "itemName",
      COALESCE(SUM(v."inStock"), 0) AS "openingQuantity",
      CASE WHEN SUM(v."inStock") = 0 THEN 0
        ELSE ROUND(
          (SUM(v."unitBuyingPrice" * v."inStock") / NULLIF(SUM(v."inStock"), 0))::numeric,
          2
        )
      END AS "avgBuyingPrice",
      COALESCE(SUM(v."inStock" * v."unitBuyingPrice"), 0) AS "openingValue",
      COALESCE(SUM(poi.quantity), 0) AS "purchaseQuantity",
      COALESCE(SUM(poi.amount), 0) AS "purchaseValue",
      COALESCE(SUM(si.quantity), 0) AS "saleQuantity",
      COALESCE(SUM(si."totalPrice"), 0) AS "saleValue",
      COALESCE(SUM(v."inStock"), 0) AS "closingQuantity",
      COALESCE(SUM(v."inStock" * v."unitBuyingPrice"), 0) AS "closingValue"
    FROM "Item" i
    LEFT JOIN "Variation" v ON v."itemId" = i.id
    LEFT JOIN "PurchaseOrderItem" poi ON poi."variationId" = v.id
    LEFT JOIN "SaleItem" si ON si."variationId" = v.id
    GROUP BY i.id, i.name
    ORDER BY i.name
  `;

  const result = await db.$queryRawUnsafe(query);

  return result.map(row => {
    const converted = {};
    for (const key in row) {
      const value = row[key];
      converted[key] = typeof value === 'bigint' ? Number(value) : value;
    }
    return converted;
  });
};
