import {
  createGRNOrderHandler,
  getAllGRNOrdersHandler,
  getGRNOrderHandler,
  updateGRNOrderHandler,
  deleteGRNOrderHandler,
  receiveGRNOrderHandler,
  getGRNOrdersByPurchaseOrderIdHandler
} from "./grnOrder.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
export async function grnRoutes(server) {
  // Apply authentication to all routes in this module
  server.addHook("preHandler", server.authenticate);

  server.post("/", createGRNOrderHandler);
  server.get("/", getAllGRNOrdersHandler);
  server.get("/:id", getGRNOrderHandler);
  server.put("/:id", updateGRNOrderHandler);
  server.delete("/:id", deleteGRNOrderHandler);
  server.put("/receive/:id", receiveGRNOrderHandler);
  server.get("/by-purchase-order/:purchaseOrderId", getGRNOrdersByPurchaseOrderIdHandler);
}
