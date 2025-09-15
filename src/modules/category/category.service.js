import { db } from "../../utils/prisma.js";

// Create Category
async function createCategory(data) {
  return await db.category.create({
    data,
  });
}

// Get all categories
async function getAllCategories() {
  return await db.category.findMany({
    orderBy: { createdDate: "desc" },
  });
}

// Get category by ID
async function getCategoryById(id) {
  return await db.category.findUnique({
    where: { id: Number(id) },
  });
}

// Update category by ID
async function updateCategoryById(id, data) {
  return await db.category.update({
    where: { id: Number(id) },
    data,
  });
}

// Delete category by ID
async function deleteCategoryById(id) {
  await db.category.delete({
    where: { id: Number(id) },
  });
}

async function getAllVariationInfo() {
  return await db.variation.findMany({
    orderBy: { createdDate: "desc" },
    include: {
      item: {
        select: {
          id: true,
          name: true,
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

export {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategoryById,
  deleteCategoryById,
  getAllVariationInfo
};
