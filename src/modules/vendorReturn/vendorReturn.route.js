import {
  createVendorReturnHandler,
  getAllVendorReturnsHandler,
  getVendorReturnByIdHandler,
  updateVendorReturnHandler,
  deleteVendorReturnHandler,
  getAllVendorReturnInfoHandler,
  returnedVendorOrderHandler,
} from "./vendorReturn.controller.js";

import { $ref } from "./vendorReturn.schema.js";

export default async function vendorReturnRoutes(fastify) {
  fastify.addHook("preHandler", fastify.authenticate);

  fastify.post("/", { schema: { body: $ref("createVendorReturnSchema") } }, createVendorReturnHandler);
  fastify.get("/", getAllVendorReturnsHandler);
  fastify.get("/:id", { schema: { params: $ref("getVendorReturnParamsSchema") } }, getVendorReturnByIdHandler);
  fastify.put("/:id", { schema: { params: $ref("getVendorReturnParamsSchema"), body: $ref("updateVendorReturnSchema") } }, updateVendorReturnHandler);
  fastify.delete("/:id", { schema: { params: $ref("getVendorReturnParamsSchema") } }, deleteVendorReturnHandler);

  fastify.get("/info", getAllVendorReturnInfoHandler);
  fastify.put("/:id/return", { schema: { params: $ref("getVendorReturnParamsSchema") } }, returnedVendorOrderHandler);
}
