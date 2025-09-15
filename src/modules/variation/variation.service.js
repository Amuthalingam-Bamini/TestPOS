import { db } from "../../utils/prisma.js";

// Create variation
async function createVariation(input) {
  return await db.variation.create({
    data: input,
  });
}

// Get all variations
async function getAllVariations() {
  return await db.variation.findMany();
}

// Get variation by ID
async function getVariationById(id) {
  return await db.variation.findUnique({
    where: { id: Number(id) },
  });
}

async function updateVariationById(id, data) {
  // Fetch the current variation
  const variation = await db.variation.findUnique({
    where: { id: Number(id) },
  });

  if (!variation) {
    throw new Error(`Variation with id ${id} not found`);
  }

  // Only overwrite when explicitly provided
  const payload = {
    ...data,
    discountId: data.discountId ?? variation.discountId,
    taxId: data.taxId ?? variation.taxId,
    chargeId: data.chargeId ?? variation.chargeId,
  };

  // Validate inStock
  if (payload.inStock !== undefined && payload.inStock < 0) {
    throw new Error("inStock cannot be negative");
  }

  try {
    const updated = await db.variation.update({
      where: { id: Number(id) },
      data: payload,
    });
    return updated;
  } catch (error) {
    console.error("Error updating variation:", error);
    throw error;
  }
}


// Delete variation by ID
async function deleteVariationById(id) {
  return await db.variation.delete({
    where: { id: Number(id) },
  });
}

async function getVariationsByItemId(itemId) {
  return await db.variation.findMany({
    where: { itemId: Number(itemId) },
  });
}

// variation.service.js
async function getAllVariationsWithDetails() {
  return await db.variation.findMany({
    where: {
      discountId: {
        not: null,
      },
    },
    include: {
      item: true,
      discount: true
    },
  });
}



export {
  createVariation,
  getAllVariations,
  getVariationById,
  updateVariationById,
  deleteVariationById,
  getVariationsByItemId,
  getAllVariationsWithDetails
};
