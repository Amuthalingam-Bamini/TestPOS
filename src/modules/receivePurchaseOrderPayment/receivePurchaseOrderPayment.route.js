import {
  createReceivePaymentHandler,
  getAllReceivePaymentsHandler,
  getReceivePaymentHandler,
  updateReceivePaymentHandler,
  deleteReceivePaymentHandler,
  receivedPaymentGrnHandler
} from "./receivePurchaseOrderPayment.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
export async function receivePaymentRoutes(server) {
  server.post(
    "/",
    { preHandler: [server.authenticate] },
    createReceivePaymentHandler
  );

  server.get(
    "/",
    { preHandler: [server.authenticate] },
    getAllReceivePaymentsHandler
  );

  server.get(
    "/:id",
    { preHandler: [server.authenticate] },
    getReceivePaymentHandler
  );

  server.put(
    "/:id",
    { preHandler: [server.authenticate] },
    updateReceivePaymentHandler
  );

  server.delete(
    "/:id",
    { preHandler: [server.authenticate] },
    deleteReceivePaymentHandler
  );

  server.get(
    "/grn/:grnId",
    { preHandler: [server.authenticate] },
    receivedPaymentGrnHandler
  );
  
}

