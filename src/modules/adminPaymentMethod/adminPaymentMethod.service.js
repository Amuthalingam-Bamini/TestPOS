// ✅ src/modules/adminPaymentMethod/adminPaymentMethod.service.js
import { db } from "../../utils/prisma.js";

export async function createAdminPaymentMethod(data) {
  return await db.adminPaymentMethod.create({ data });
}

export async function getAllAdminPaymentMethods(adminId) {
  return await db.adminPaymentMethod.findMany({
    where: { adminId },
    orderBy: { position: "asc" },
  });
}

export async function getAdminPaymentMethodById(id) {
  return await db.adminPaymentMethod.findUnique({
    where: { id },
  });
}

export async function updateAdminPaymentMethod(id, data) {
  return await db.adminPaymentMethod.update({
    where: { id },
    data,
  });
}

export async function deleteAdminPaymentMethod(id) {
  return await db.adminPaymentMethod.delete({
    where: { id },
  });
}
