//import { FastifyInstance } from "fastify";
import {
  createChargeHandler,
  getAllChargesHandler,
  getChargeByIdHandler,
  updateChargeHandler,
  deleteChargeHandler,
} from "./charge.controller.js";
import { $ref } from "./charge.schema.js";

export default async function chargeRoutes(server) {
  server.post("/", {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      body: $ref("createChargeSchema"),
      response: { 201: $ref("chargeResponseSchema") },
    },
    handler: createChargeHandler,
  });

  server.get("/", {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      response: { 200: $ref("getAllChargesResponseSchema") },
    },
    handler: getAllChargesHandler,
  });

  server.get("/:id", {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      params: $ref("chargeParamsSchema"),
      response: { 200: $ref("chargeResponseSchema") },
    },
    handler: getChargeByIdHandler,
  });

  server.put("/:id", {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      params: $ref("chargeParamsSchema"),
      body: $ref("updateChargeSchema"),
      response: { 200: $ref("chargeResponseSchema") },
    },
    handler: updateChargeHandler,
  });

  server.delete("/:id", {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      params: $ref("chargeParamsSchema"),
      response: { 200: $ref("deleteChargeResponseSchema") },
    },
    handler: deleteChargeHandler,
  });
}
