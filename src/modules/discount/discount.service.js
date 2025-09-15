import { db } from "../../utils/prisma.js";

// Create discount
async function createDiscount(data) {
  return await db.discount.create({ data });
}

// Get all discounts
async function getAllDiscounts() {
  return await db.discount.findMany();
}

// Get discount by ID
async function getDiscountById(id) {
  return await db.discount.findUnique({
    where: { id: Number(id) },
  });
}

// Update discount by ID
async function updateDiscountById(id, data) {
  return await db.discount.update({
    where: { id: Number(id) },
    data,
  });
}

// Delete discount by ID
async function deleteDiscountById(id) {
  return await db.discount.delete({
    where: { id: Number(id) },
  });
}

export {
  createDiscount,
  getAllDiscounts,
  getDiscountById,
  updateDiscountById,
  deleteDiscountById,
};
