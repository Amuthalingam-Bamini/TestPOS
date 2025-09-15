import { db } from "../../utils/prisma.js";

// Create Export
export async function createExport({ fileName, sheet, status }) {
  return await db.export.create({
    data: { fileName, sheet, status: status || "Pending" },
  });
}

// Get All Exports
export async function getAllExports() {
  return await db.export.findMany({
    orderBy: { createdAt: "desc" },
  });
}

// Get Export by ID
export async function getExportById(id) {
  return await db.export.findUnique({ where: { id: Number(id) } });
}

// Update Export
export async function updateExport(id, data) {
  return await db.export.update({
    where: { id: Number(id) },
    data,
  });
}

// Delete Export
export async function deleteExport(id) {
  return await db.export.delete({ where: { id: Number(id) } });
}
