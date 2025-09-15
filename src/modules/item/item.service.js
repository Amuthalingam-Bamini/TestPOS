import { db } from "../../utils/prisma.js";
import { createItemPriceChange } from "../itemPriceChange/itemPriceChange.service.js";

async function createItem(data) {
  const { variations = [], inStock, ...itemFields } = data; // ignore 'inStock' here

  return db.$transaction(async (tx) => {
    // 1️⃣ Create Item WITHOUT inStock (set to 0 initially)
    const item = await tx.item.create({
      data: {
        ...itemFields,
        inStock: 0,  // temp 0, will update after variations created
      },
    });

    // 2️⃣ Create Variations if any
    if (variations.length) {
      const rows = variations.map((v) => ({
        name: v.name,
        sku: v.sku ?? `${item.sku}-${v.name}`.toUpperCase().replace(/\s+/g, "-"),
        barcode: v.barcode ?? "",
        measurementUnit: v.measurementUnit ?? "",
        type: v.type ?? "DEFAULT",
        unitBuyingPrice: v.unitBuyingPrice ?? 0,
        unitSellingPrice: v.unitSellingPrice ?? 0,
        mrp: v.mrp ?? 0,
        inStock: v.inStock ?? 0,
        discountId: v.discountId ?? null,
        taxId: v.taxId ?? null,
        chargeId: v.chargeId ?? null,
        expiredDate: v.expiredDate ?? null,
        itemId: item.id,
      }));

      await tx.variation.createMany({ data: rows });

      // 3️⃣ Sum the inStock of all created variations
      const totalStock = rows.reduce((acc, cur) => acc + (cur.inStock || 0), 0);

      // 4️⃣ Update the item's inStock to totalStock
      await tx.item.update({
        where: { id: item.id },
        data: { inStock: totalStock },
      });

      // 5️⃣ Return item with variations including updated inStock
      return tx.item.findUnique({
        where: { id: item.id },
        include: { variations: true },
      });
    } else {
      // No variations, just return item
      return item;
    }
  });
}


// Get all items with inStock calculated from variations
async function getAllItems() {
  const items = await db.item.findMany({
    select: {
      id: true,
      name: true,
      sku: true,
      description: true,
      categoryId: true,
      createdDate: true,
      modifiedDate: true,
      category: { select: { name: true } },
      variations: {
        select: {
          id: true,
          name: true,
          sku: true,
          barcode: true,
          measurementUnit: true,
          type: true,
          unitBuyingPrice: true,
          unitSellingPrice: true,
          mrp: true,
          inStock: true,
          discount: { select: { name: true } },
          tax: { select: { name: true } },
          charge: { select: { name: true } },
          expiredDate: true,
        },
      },
    },
  });

  // Calculate item.inStock as sum of variation inStock
  return items.map(item => ({
    ...item,
    inStock: item.variations.reduce((sum, v) => sum + (v.inStock || 0), 0),
  }));
}

// Get single item by id with inStock calculated from variations
async function getItemById(id) {
  const item = await db.item.findUnique({
    where: { id: Number(id) },
    select: {
      id: true,
      name: true,
      sku: true,
      description: true,
      categoryId: true,
      createdDate: true,
      modifiedDate: true,
      category: { select: { name: true } },
      variations: {
        select: {
          id: true,
          name: true,
          sku: true,
          barcode: true,
          measurementUnit: true,
          type: true,
          unitBuyingPrice: true,
          unitSellingPrice: true,
          mrp: true,
          inStock: true,
          discount: { select: { name: true } },
          tax: { select: { name: true } },
          charge: { select: { name: true } },
          expiredDate: true,
        },
      },
    },
  });

  if (!item) return null;

  return {
    ...item,
    inStock: item.variations.reduce((sum, v) => sum + (v.inStock || 0), 0),
  };
}
async function updateItemById(id, data) {
  return db.$transaction(async (tx) => {
    // 1️⃣ Fetch current item & variations (for price change tracking)
    const oldItem = await tx.item.findUnique({
      where: { id: Number(id) },
      select: {
        variations: {
          select: {
            id: true,
            unitBuyingPrice: true,
            unitSellingPrice: true,
            mrp: true,
          },
        },
      },
    });

    // 2️⃣ Update item fields
    const updatedItem = await tx.item.update({
      where: { id: Number(id) },
      data,
    });

    // 3️⃣ Handle price changes only at variation level if variations are updated
    // For simplicity, this example does not handle updates to variations here.
    // You can add variation update logic similarly if needed.

    return updatedItem;
  });
}

async function deleteItemById(id) {
  return db.item.delete({ where: { id: Number(id) } });
}

// Dashboard helper
async function getAllItemsWithDetails() {
  const items = await db.item.findMany({
    select: {
      id: true,
      name: true,
      sku: true,
      category: { select: { name: true } },
      variations: {
        select: {
          name: true,
          inStock: true,
          unitSellingPrice: true, // to calculate price
        },
      },
    },
  });

  return items.map((i) => {
    // total inStock = sum of variation.inStock
    const totalStock = i.variations.reduce((sum, v) => sum + (v.inStock || 0), 0);

    // you might want to expose average / first variation price
    const price = i.variations.length > 0 ? i.variations[0].unitSellingPrice : 0;

    return {
      id: i.id,
      name: i.name,
      sku: i.sku,
      category: i.category?.name || null,
      variation: i.variations.map((v) => v.name).join(", ") || null,
      inStock: totalStock,
      price,
    };
  });
}

// Inventory management
async function inventoryManagementStock() {
  return await db.item.findMany({
    select: {
      id: true,
      name: true,
      sku: true,
      inStock: true,
      createdDate: true,
      // expiredDate removed to fix the Prisma validation error
      category: {
        select: {
          name: true,
        },
      },
    },
  });
}

async function getLowStockVariations(threshold = 10) {
  const variations = await db.variation.findMany({
    where: {
      inStock: {
        lte: threshold,
      },
    },
    select: {
      id: true,
      name: true,
      sku: true,
      barcode: true,
      measurementUnit: true,
      type: true,
      unitBuyingPrice: true,
      unitSellingPrice: true,
      mrp: true,
      inStock: true,
      expiredDate: true,
      item: {
        select: {
          id: true,
          name: true,
          sku: true,
          description: true,
          inStock: true,
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  return variations;
}

import { addMonths } from 'date-fns';

async function getExpiredVariationsWithItemDetails() {
  const today = new Date();
  const threeMonthsFromNow = addMonths(today, 3);

  return db.variation.findMany({
    where: {
      expiredDate: {
        gte: today,
        lte: threeMonthsFromNow,
      },
    },
    select: {
      id: true,
      name: true,
      sku: true,
      type: true,
      barcode: true,
      measurementUnit: true,
      unitBuyingPrice: true,
      unitSellingPrice: true,
      mrp: true,
      inStock: true,
      expiredDate: true,
      createdDate: true,
      modifiedDate: true,
      item: {
        select: {
          id: true,
          name: true,
          sku: true,
          inStock: true,
          description: true,
          createdDate: true,
          modifiedDate: true,
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
}

import { subDays } from 'date-fns';
async function getInactiveItemsWithDetails() {
  const sixtyDaysAgo = subDays(new Date(), 60);

  return db.item.findMany({
    where: {
      modifiedDate: {
        lte: sixtyDaysAgo,
      },
    },
    select: {
      id: true,
      name: true,
      sku: true,
      inStock: true,
      description: true,
      createdDate: true,
      modifiedDate: true,
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      variations: {
        select: {
          id: true,
          name: true,
          sku: true,
          type: true,
          barcode: true,
          measurementUnit: true,
          unitBuyingPrice: true,
          unitSellingPrice: true,
          mrp: true,
          inStock: true,
          expiredDate: true,
          createdDate: true,
          modifiedDate: true,
        },
      },
    },
  });
}
export {
  createItem,
  getAllItems,
  getItemById,
  updateItemById,
  deleteItemById,
  getAllItemsWithDetails,
  inventoryManagementStock,
  getLowStockVariations,
  getExpiredVariationsWithItemDetails,
  getInactiveItemsWithDetails
};
