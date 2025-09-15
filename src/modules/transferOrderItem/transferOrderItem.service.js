import { db } from "../../utils/prisma.js";

/* CREATE ------------------------------------------------ */
export async function createTransferOrderItem(data) {
  return db.transferOrderItem.create({ data });
}

/* READ -------------------------------------------------- */
export function getAllTransferOrderItems() {
  return db.transferOrderItem.findMany({
    include: {
      variation: {
        include: {
          item: true,
        },
      },
      transferOrder: true,
    },
    orderBy: { id: "desc" },
  });
}

export function getTransferOrderItemById(id) {
  return db.transferOrderItem.findUnique({
    where: { id },
    include: {
      variation: {
        include: {
          item: true,
        },
      },
      transferOrder: true,
    },
  });
}

/* UPDATE ------------------------------------------------ */
export function updateTransferOrderItemById(id, data) {
  return db.transferOrderItem.update({
    where: { id },
    data,
  });
}

/* DELETE ------------------------------------------------ */
export function deleteTransferOrderItemById(id) {
  return db.transferOrderItem.delete({ where: { id } });
}
