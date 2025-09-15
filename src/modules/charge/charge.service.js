import { db } from "../../utils/prisma.js";

export async function createCharge(data) {
  return await db.charge.create({ data });
}

export async function getAllCharges() {
  return await db.charge.findMany();
}

export async function getChargeById(id) {
  return await db.charge.findUnique({ where: { id: Number(id) } });
}

export async function updateChargeById(id, data) {
  return await db.charge.update({ where: { id: Number(id) }, data });
}

export async function deleteChargeById(id) {
  await db.charge.delete({ where: { id: Number(id) } });
  return { message: "Charge deleted successfully" };
}
