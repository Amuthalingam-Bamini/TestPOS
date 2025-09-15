import { db } from "../../utils/prisma.js";
import { Prisma } from "@prisma/client"; // ✅ Import Prisma here
// Create a new Cash Drawer
export async function createCashDrawer(input) {
  const { userId } = input;

  // 🟡 Fetch user role
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  if (!user || user.role !== "ADMIN") {
    throw new Error("Only ADMIN can create a cash drawer.");
  }

  const cashDrawer = await db.cashDrawer.create({
    data: {
      userId,
      openingBalance: 0.0, // 🟡 Auto-set to 0.0
      status: "CLOSED",     // 🟡 Default status
      // openedAt is auto-generated via Prisma default (if set)
    },
  });

  return cashDrawer;
}

// Get all Cash Drawers
export async function getAllCashDrawerInformation() {
  return await db.cashDrawer.findMany({
    include: {
      user: { select: { id: true, name: true } },
    },
    orderBy: { openedAt: "desc" },
  });
}

// Get Cash Drawer by ID
export async function getCashDrawerById(id) {
  return await db.cashDrawer.findUnique({
    where: { id: Number(id) },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

// Close Cash Drawer (update closing balance and status)
export async function closeCashDrawer(id, { closingBalance, status }) {
  return await db.cashDrawer.update({
    where: { id: Number(id) },
    data: {
      closingBalance,
      status,
      closedAt: new Date(),
    },
  });
}

// Delete Cash Drawer
export async function deleteCashDrawer(id) {
  return await db.cashDrawer.delete({
    where: { id: Number(id) },
  });
}

export async function updateCashDrawerById(id, data) {
  return await db.cashDrawer.update({
    where: { id: Number(id) },
    data,
  });
}

export async function getCashDrawerShifts(userId) {
  const transactions = await db.cashDrawerTransaction.findMany({
    where: {
      cashDrawer: {
        userId: Number(userId),
      },
    },
    include: {
      cashDrawer: {
        include: {
          user: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return transactions.map((tx) => ({
    description: tx.note || "-",
    type: tx.type,
    amount: parseFloat(tx.amount.toString()),
    employee: tx.cashDrawer.user.name,
    createdDate: tx.createdAt.toISOString(),
  }));
}

// Get shifts by cashDrawerId (id param)
export async function getCashDrawerShiftById(cashDrawerId) {
  const transactions = await db.cashDrawerTransaction.findMany({
    where: {
      cashDrawerId: Number(cashDrawerId),
    },
    include: {
      cashDrawer: {
        include: {
          user: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!transactions || transactions.length === 0) {
    return null; // or return [] if you prefer
  }

  return transactions.map((tx) => ({
    description: tx.note || "-",
    type: tx.type,
    amount: parseFloat(tx.amount.toString()),
    employee: tx.cashDrawer.user?.name || "Unknown",
    createdDate: tx.createdAt.toISOString(),
  }));
}

export async function accessCashDrawer({ userId, cashDrawerId, openingBalance = 0 }) {
  const user = await db.user.findUnique({ where: { id: userId } });

  if (!user) throw new Error("User not found");
  if (user.role !== "CASHIER") throw new Error("Only cashiers can access cash drawers");

  const cashDrawer = await db.cashDrawer.findUnique({ where: { id: cashDrawerId } });

  if (!cashDrawer) throw new Error("Cash drawer not found");

  if (cashDrawer.status !== "CLOSED") {
    throw new Error("Cash drawer is already open or suspended");
  }

  const updated = await db.cashDrawer.update({
    where: { id: cashDrawerId },
    data: {
      userId,
      openedAt: new Date(),
      status: "OPEN",
      openingBalance: new Prisma.Decimal(openingBalance),
    },
  });

  return updated;
}