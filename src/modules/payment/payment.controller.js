import { db } from '../../utils/prisma.js';

// Create Payment
export async function createPaymentHandler(request, reply) {
  const data = request.body;

  try {
    const payment = await db.payment.create({
      data,
    });
    return reply.status(201).send(payment);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: 'Internal Server Error', error });
  }
}

// Get All Payments
export async function getAllPaymentsHandler(request, reply) {
  try {
    const payments = await db.payment.findMany();
    return reply.send(payments);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: 'Internal Server Error', error });
  }
}

// Get Payment by ID
export async function getPaymentByIdHandler(request, reply) {
  const { id } = request.params;

  try {
    const payment = await db.payment.findUnique({
      where: { id: Number(id) },
    });

    if (!payment) {
      return reply.status(404).send({ message: 'Payment not found' });
    }

    return reply.send(payment);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: 'Internal Server Error', error });
  }
}

// Update Payment by ID
export async function updatePaymentByIdHandler(request, reply) {
  const { id } = request.params;
  const data = request.body;

  try {
    const updatedPayment = await db.payment.update({
      where: { id: Number(id) },
      data,
    });

    return reply.send(updatedPayment);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: 'Internal Server Error', error });
  }
}

// Delete Payment by ID
export async function deletePaymentByIdHandler(request, reply) {
  const { id } = request.params;

  try {
    await db.payment.delete({
      where: { id: Number(id) },
    });

    return reply.send({ message: 'Payment deleted successfully' });
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: 'Internal Server Error', error });
  }
}

export async function getPaymentCashierInfoHandlerByUserId(request, reply) {
  try {
    const userId = parseInt(request.params.id);
    if (isNaN(userId)) {
      return reply.status(400).send({ message: "Invalid user ID" });
    }

    // ✅ Fetch all refund entries for the logged-in user
    const refunds = await db.refund.findMany({
      where: {
        userId: userId,
      },
    });

    const payments = await db.payment.findMany({
      where: {
        sale: {
          userId: userId,
        },
      },
      include: {
        sale: {
          include: {
            customer: true,
            saleItems: {
              include: {
                variation: {
                  include: {
                    item: true,
                    discount: true,
                    tax: true,
                  },
                },
                discount: true,
                tax: true,
              },
            },
          },
        },
      },
    });

    const response = payments
      // ✅ Skip payments that match any refund entry
      .filter((payment) => {
        return !refunds.some((refund) =>
          refund.saleId === payment.saleId &&
          refund.paymentAmount === payment.amount &&
          refund.balance === payment.balance &&
          refund.paymentMethod === payment.paymentMethod
        );
      })
      .map((payment) => {
        const { sale } = payment;

        // ✅ Filter sale items not refunded
        const filteredItems = sale.saleItems.filter((si) => {
          return !refunds.some((refund) =>
            refund.saleId === sale.id &&
            refund.changedVariationId === si.variationId &&
            refund.changedQuantity === si.quantity
          );
        });

        // ✅ Map items to response format
        const items = filteredItems.map((si) => {
          const unitTotal = si.unitPrice * si.quantity;

          const discountAmount = si.discount
            ? unitTotal * (si.discount.percentage / 100)
            : 0;

          const taxAmount = si.tax
            ? unitTotal * (si.tax.percentage / 100)
            : 0;

          const totalWithoutAdjustments = unitTotal;

          const itemName = si.variation?.item?.name && si.variation?.name
            ? `${si.variation.item.name} - ${si.variation.name}`
            : "Unknown";

          return {
            itemName,
            quantity: si.quantity,
            unitPrice: si.unitPrice,
            discountName: si.discount?.name || null,
            discountAmount,
            taxName: si.tax?.name || null,
            taxAmount,
            total: totalWithoutAdjustments,
          };
        });

        // ✅ Calculate total amount excluding refunded items
        const totalSaleAmount = filteredItems.reduce(
          (acc, si) => acc + si.totalPrice,
          0
        );

        return {
          paymentId: payment.id,
          paymentDate: payment.paymentDate,
          paymentMethod: payment.paymentMethod,
          paymentAmount: payment.amount,
          balance: payment.balance,
          customerName: sale.customer?.name || "Guest",
          saleDate: sale.createdDate,
          items,
          totalSaleAmount,
          saleId: sale.id,
          userId: sale.userId,
        };
      });

    return reply.send(response);
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}
