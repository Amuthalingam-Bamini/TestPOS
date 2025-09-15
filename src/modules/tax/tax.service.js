import { db } from "../../utils/prisma.js";

// Create tax
async function createTax(input) {
  return await db.tax.create({
    data: input,
  });
}

// Get all taxes
async function getAllTaxes() {
  return await db.tax.findMany();
}

// Get tax by ID
async function getTaxById(id) {
  return await db.tax.findUnique({
    where: { id: Number(id) },
  });
}

// Update tax by ID
async function updateTaxById(id, data) {
  return await db.tax.update({
    where: { id: Number(id) },
    data,
  });
}

// Delete tax by ID
async function deleteTaxById(id) {
  await db.tax.delete({
    where: { id: Number(id) },
  });
  return { message: `Tax with id ${id} deleted successfully` };
}

export {
  createTax,
  getAllTaxes,
  getTaxById,
  updateTaxById,
  deleteTaxById,
};
