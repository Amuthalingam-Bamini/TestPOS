// 🔴 ADDED import to handle Decimal properly
import { Prisma } from "@prisma/client";
import { db } from "../../utils/prisma.js";
import { getAllCashDrawerInformation,getCashDrawerShifts,
  getCashDrawerShiftById,updateCashDrawerById, createCashDrawer,accessCashDrawer } from "./cashDrawer.service.js"; // ✅ Required


// 🔴 MODIFIED: Create a new cash drawer with auto status logic
export async function createCashDrawerHandler(request, reply) {
  const { userId } = request.body; // 🟡 Only take userId now

  try {
    const drawer = await createCashDrawer({ userId });
    return reply.status(201).send(drawer);
  } catch (error) {
    console.error(error);
    return reply.status(403).send({ message: error.message || "Failed to create cash drawer." });
  }
}

// Get all cash drawers
export async function getAllCashDrawerInfoHandler(request, reply) {
  try {
    const drawers = await getAllCashDrawerInformation();
    const formatted = drawers.map(d => ({
      id: d.id,
      status: d.status,
      openingDetails: `${d.user.name} @ ${d.openedAt.toISOString()}`,
      closingDetails: d.closedAt ? `${d.user.name} @ ${d.closedAt.toISOString()}` : null,
      openingBalance: parseFloat(d.openingBalance),
      closingBalance: d.closingBalance ? parseFloat(d.closingBalance) : null,
    }));
    reply.send(formatted);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Error fetching cash drawer summary", error });
  }
}


// Get cash drawer by ID
export async function getCashDrawerByIdHandler(request, reply) {
  const { id } = request.params;

  try {
    const cashDrawer = await db.cashDrawer.findUnique({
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

    if (!cashDrawer) {
      return reply.status(404).send({ message: "Cash drawer not found" });
    }

    const response = {
      id: cashDrawer.id,
      userId: cashDrawer.userId,
      openedAt: cashDrawer.openedAt.toISOString(),
      closedAt: cashDrawer.closedAt ? cashDrawer.closedAt.toISOString() : null,
      openingBalance: parseFloat(cashDrawer.openingBalance.toString()),
      closingBalance: cashDrawer.closingBalance
        ? parseFloat(cashDrawer.closingBalance.toString())
        : null,
      status: cashDrawer.status,
    };

    return reply.send(response);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal server error", error });
  }
}

function sanitizeCashDrawer(cashDrawer) {
  return {
    id: cashDrawer.id,
    userId: cashDrawer.userId,
    openedAt: cashDrawer.openedAt?.toISOString(),
    closedAt: cashDrawer.closedAt ? cashDrawer.closedAt.toISOString() : null,
    openingBalance: parseFloat(cashDrawer.openingBalance.toString()),
    closingBalance: cashDrawer.closingBalance ? parseFloat(cashDrawer.closingBalance.toString()) : null,
    status: cashDrawer.status,
  };
}

export async function closeCashDrawerHandler(request, reply) {
  const userId = request.user.id;
  const role = request.user.role;

  if (role !== "CASHIER") {
    return reply.status(403).send({ message: "Only cashiers can close cash drawers." });
  }

  try {
    // Find open cash drawer assigned to the cashier
    const openDrawer = await db.cashDrawer.findFirst({
      where: {
        userId,
        status: "OPEN",
      },
      select: {
        id: true,
        openingBalance: true,
        openedAt: true,
      },
    });

    if (!openDrawer) {
      return reply.status(404).send({ message: "No open cash drawer found for this cashier." });
    }

    const now = new Date();

    // Aggregate sum of sales transactions between openedAt and now
    const salesAggregate = await db.cashDrawerTransaction.aggregate({
      _sum: {
        amount: true,
      },
      where: {
        cashDrawerId: openDrawer.id,
        type: "SALE",
        createdAt: {
          gte: openDrawer.openedAt,
          lte: now,
        },
      },
    });

    const totalSales = salesAggregate._sum.amount || 0;
    const closingBalance = Number(openDrawer.openingBalance) + Number(totalSales);

    // Update cash drawer with closing info
    const updatedDrawer = await db.cashDrawer.update({
      where: { id: openDrawer.id },
      data: {
        closingBalance: new Prisma.Decimal(closingBalance),
        status: "CLOSED",
        closedAt: now,
      },
    });

    return reply.send({
      ...updatedDrawer,
      openingBalance: parseFloat(updatedDrawer.openingBalance.toString()),
      closingBalance: parseFloat(updatedDrawer.closingBalance.toString()),
      openedAt: updatedDrawer.openedAt.toISOString(),
      closedAt: updatedDrawer.closedAt.toISOString(),
    });
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error", error });
  }
}




// Delete cash drawer
export async function deleteCashDrawerHandler(request, reply) {
  const { id } = request.params;

  try {
    await db.cashDrawer.delete({
      where: { id: Number(id) },
    });

    return reply.send({ message: "Cash drawer deleted successfully" });
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Error deleting cash drawer", error });
  }
}

export async function getCashDrawerShiftsHandler(request, reply) {
  try {
    const transactions = await db.cashDrawerTransaction.findMany({
      include: {
        cashDrawer: {
          include: { user: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = transactions.map((tx) => ({
      description: tx.note || "",
      type: tx.type,
      amount: parseFloat(tx.amount.toString()),
      employee: tx.cashDrawer.user.name,
      createdDate: tx.createdAt.toISOString(),
    }));

    return reply.send(formatted);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Failed to get cash drawer shifts", error });
  }
}
// Get shifts by cashDrawerId from params
export async function getCashDrawerShiftByIdHandler(request, reply) {
  const { id } = request.params;

  try {
    const shifts = await getCashDrawerShiftById(id);

    if (!shifts || shifts.length === 0) {
      return reply.status(404).send({ message: "No shifts found for this cash drawer ID" });
    }

    return reply.send(shifts);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Failed to get cash drawer shifts by ID", error });
  }
}

// ✅ Update Cash Drawer Handler
export async function updateCashDrawerByIdHandler(request, reply) {
  const { id } = request.params;
  const payload = request.body;

  try {
    const updated = await updateCashDrawerById(id, {
      ...(payload.openingBalance !== undefined && {
        openingBalance: new Prisma.Decimal(payload.openingBalance),
      }),
      ...(payload.closingBalance !== undefined && {
        closingBalance: new Prisma.Decimal(payload.closingBalance),
      }),
      ...(payload.status && { status: payload.status }),
      ...(payload.closedAt && { closedAt: new Date(payload.closedAt) }),
    });

    return reply.send({
      ...updated,
      openingBalance: parseFloat(updated.openingBalance),
      closingBalance: updated.closingBalance
        ? parseFloat(updated.closingBalance)
        : null,
    });
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Failed to update cash drawer", error });
  }
}

export async function accessCashDrawerHandler(request, reply) {
  const { cashDrawerId, openingBalance } = request.body;
  const user = request.user;

  if (user.role !== "CASHIER") {
    return reply.status(403).send({ message: "Only cashiers can access the cash drawer." });
  }

  try {
    const drawer = await accessCashDrawer({
      userId: user.id,  // Injected from JWT
      cashDrawerId,
      openingBalance,
    });

    return reply.status(200).send({
      id: drawer.id,
      userId: drawer.userId,
      openedAt: drawer.openedAt.toISOString(),
      status: drawer.status,
      openingBalance: parseFloat(drawer.openingBalance.toString()),
    });
  } catch (error) {
    console.error(error);
    return reply.status(400).send({ message: error.message });
  }
}
