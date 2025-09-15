import { createTax, getAllTaxes, getTaxById, updateTaxById, deleteTaxById } from "./tax.controller.js";
import { $ref } from "./tax.schema.js";

async function taxRoutes(server) {
  server.post(
    "/",
    {
      preHandler: [server.authenticate, server.isAdmin],
      schema: {
        body: $ref("createTaxSchema"),
        response: {
          201: $ref("taxResponseSchema"),
        },
      },
    },
    createTax
  );

  server.get(
    "/",
    {
      preHandler: [server.authenticate, server.isAdmin],
      schema: {
        response: {
          200: $ref("getAllTaxesResponseSchema"),
        },
      },
    },
    getAllTaxes
  );

  server.get(
    "/:id",
    {
      preHandler: [server.authenticate, server.isAdmin],
      schema: {
        params: $ref("getTaxParamsSchema"),
        response: {
          200: $ref("taxResponseSchema"),
          404: {
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    getTaxById
  );

  server.put(
    "/:id",
    {
      preHandler: [server.authenticate, server.isAdmin],
      schema: {
        params: $ref("getTaxParamsSchema"),
        body: $ref("updateTaxSchema"),
        response: {
          200: $ref("taxResponseSchema"),
          404: {
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    updateTaxById
  );

  server.delete(
    "/:id",
    {
      preHandler: [server.authenticate, server.isAdmin],
      schema: {
        params: $ref("getTaxParamsSchema"),
        response: {
          200: $ref("deleteTaxResponseSchema"),
          404: {
            type: "object",
            properties: { message: { type: "string" } },
          },
        },
      },
    },
    deleteTaxById
  );
}

export default taxRoutes;
