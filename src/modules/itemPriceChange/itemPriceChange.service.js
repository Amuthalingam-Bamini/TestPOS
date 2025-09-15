import { db } from "../../utils/prisma.js";

/* CREATE */
export const createItemPriceChange = async (input) => {
  // input only has variationId, newSellingPrice, newBuyingPrice

  if (!input.variationId) {
    throw new Error("variationId is required");
  }

  // Fetch the Variation to get itemId and old prices
  const variation = await db.variation.findUnique({
    where: { id: input.variationId },
  });

  if (!variation) {
    throw new Error(`Variation with id=${input.variationId} not found`);
  }

  const oldSellingPrice = variation.unitSellingPrice;
  const oldBuyingPrice = variation.unitBuyingPrice;

  const sellingDifference = Number((input.newSellingPrice - oldSellingPrice).toFixed(2));
  const buyingDifference = Number((input.newBuyingPrice - oldBuyingPrice).toFixed(2));

  // Create the itemPriceChange record
  const createdRecord = await db.itemPriceChange.create({
    data: {
      variationId: input.variationId,
      itemId: variation.itemId,
      oldSellingPrice,
      oldBuyingPrice,
      newSellingPrice: input.newSellingPrice,
      newBuyingPrice: input.newBuyingPrice,
      sellingDifference,
      buyingDifference,
    },
  });

  // Update Variation prices to the new values
  await db.variation.update({
    where: { id: input.variationId },
    data: {
      unitSellingPrice: input.newSellingPrice,
      unitBuyingPrice: input.newBuyingPrice,
    },
  });

  // Return the newly created itemPriceChange record including modification date
  return db.itemPriceChange.findUnique({
    where: { id: createdRecord.id },
    select: {
      id: true,
      itemId: true,
      oldSellingPrice: true,
      oldBuyingPrice: true,
      newSellingPrice: true,
      newBuyingPrice: true,
      sellingDifference: true,
      buyingDifference: true,
      modifiedDate: true,
      variationId: true,
    },
  });
};

/* READ ALL */
export const getAllItemPriceChanges = () =>
  db.itemPriceChange.findMany({
    include: {
      item: {
        select: {
          id: true,
          name: true,
        },
      },
      variation: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { modifiedDate: "desc" },
  });

/* READ ONE */
export const getItemPriceChangeById = (id) =>
  db.itemPriceChange.findUnique({
    where: { id: Number(id) },
    include: {
      item: {
        select: {
          id: true,
          name: true,
        },
      },
      variation: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

/* UPDATE */
export const updateItemPriceChangeById = async (id, data) => {
  const existing = await db.itemPriceChange.findUnique({
    where: { id: Number(id) },
  });

  if (!existing) {
    throw new Error(`ItemPriceChange with id=${id} not found`);
  }

  // Use incoming values or fallback to existing
  const oldSellingPrice = data.oldSellingPrice ?? existing.oldSellingPrice;
  const newSellingPrice = data.newSellingPrice ?? existing.newSellingPrice;
  const oldBuyingPrice = data.oldBuyingPrice ?? existing.oldBuyingPrice;
  const newBuyingPrice = data.newBuyingPrice ?? existing.newBuyingPrice;

  const sellingDifference = Number((newSellingPrice - oldSellingPrice).toFixed(2));
  const buyingDifference = Number((newBuyingPrice - oldBuyingPrice).toFixed(2));

  const updatedData = {
    ...data,
    sellingDifference,
    buyingDifference,
  };

  return db.itemPriceChange.update({
    where: { id: Number(id) },
    data: updatedData,
    include: {
      item: {
        select: { id: true, name: true },
      },
      variation: {
        select: { id: true, name: true },
      },
    },
  });
};

/* DELETE */
export const deleteItemPriceChangeById = (id) =>
  db.itemPriceChange.delete({ where: { id: Number(id) } });

/* SUMMARY */
export const getPriceChangeSummary = () =>
  db.itemPriceChange.findMany({
    select: {
      item: {
        select: {
          name: true, // Item name
        },
      },
      variation: {
        select: {
          name: true, // Variation name
        },
      },
      newSellingPrice: true,
      newBuyingPrice: true,
      oldSellingPrice: true,
      oldBuyingPrice: true,
      sellingDifference: true,
      buyingDifference: true,
      modifiedDate: true,
    },
    orderBy: { modifiedDate: "desc" },
  });

