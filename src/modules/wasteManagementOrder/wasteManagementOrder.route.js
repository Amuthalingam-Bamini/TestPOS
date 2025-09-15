import {
  createWasteOrderHandler,
  getAllWasteOrdersHandler,
  getWasteOrderHandler,
  updateWasteOrderHandler,
  deleteWasteOrderHandler,
  createWasteItemHandler,
  getAllWasteItemsHandler,
  getWasteItemHandler,
  updateWasteItemHandler,
  deleteWasteItemHandler,
  receiveWasteOrderHandler,
  getWasteOrderFullHandler
} from "./wasteManagementOrder.controller.js";

import { $ref } from "./wasteManagementOrder.schema.js";

/**
 * JWT authentication middleware
 * @param {import('fastify').FastifyRequest} request
 * @param {import('fastify').FastifyReply} reply
 */
async function authenticate(request, reply) {
  try {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return reply.status(401).send({ message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];

    // Assuming you have a JWT verify function
    // e.g., import jwt from 'jsonwebtoken';
    // jwt.verify(token, process.env.JWT_SECRET);
    request.user = token; // optionally store token payload
  } catch (err) {
    return reply.status(401).send({ message: "Invalid or expired token" });
  }
}

/**
 * @param {import('fastify').FastifyInstance} server
 */
export default async function wasteManagementOrderRoutes(server) {
  // --- Waste Orders ---
  server.post(
    "/",
    {
      preHandler: authenticate,
      schema: { body: $ref("createWasteOrderSchema") }
    },
    createWasteOrderHandler
  );

  server.get("/", { preHandler: authenticate }, getAllWasteOrdersHandler);

  server.get("/:id", { preHandler: authenticate }, getWasteOrderHandler);

  server.put(
    "/:id",
    {
      preHandler: authenticate,
      schema: { body: $ref("updateWasteOrderSchema") }
    },
    updateWasteOrderHandler
  );

  server.delete("/:id", { preHandler: authenticate }, deleteWasteOrderHandler);

  // Receive order
  server.put("/:id/receive", { preHandler: authenticate }, receiveWasteOrderHandler);

  // --- Waste Items ---
  server.post(
    "/items",
    {
      preHandler: authenticate,
      schema: { body: $ref("createWasteItemSchema") }
    },
    createWasteItemHandler
  );

  server.get("/items", { preHandler: authenticate }, getAllWasteItemsHandler);

  server.get("/items/:id", { preHandler: authenticate }, getWasteItemHandler);

  server.put(
    "/items/:id",
    {
      preHandler: authenticate,
      schema: { body: $ref("updateWasteItemSchema") }
    },
    updateWasteItemHandler
  );

  server.delete("/items/:id", { preHandler: authenticate }, deleteWasteItemHandler);

  server.get(
    "/details/:id",
    { preHandler: authenticate, schema: { response: { 200: $ref("wasteOrderFullResponseSchema") } } },
    getWasteOrderFullHandler
  );
}
