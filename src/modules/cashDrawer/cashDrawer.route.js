import {
  createCashDrawerHandler,
  getAllCashDrawerInfoHandler,
  getCashDrawerByIdHandler,
  closeCashDrawerHandler,
  deleteCashDrawerHandler,
  getCashDrawerShiftsHandler ,
  getCashDrawerShiftByIdHandler,
  updateCashDrawerByIdHandler,
  accessCashDrawerHandler 
} from "./cashDrawer.controller.js";
import { $ref, allCashDrawerSummarySchema,cashDrawerShiftsSchema } from "./cashDrawer.schema.js";
import { getCashDrawerShiftById } from "./cashDrawer.service.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
async function cashDrawerRoutes(server) {
  server.post("/", {
    schema: {
      body: $ref("createCashDrawerSchema"),
      response: {
        201: $ref("cashDrawerResponseSchema"),
      },
    },
    handler: createCashDrawerHandler,
  });

  // Get all cash drawers
  const getAllCashDrawerOpts = {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      response: {
        200: allCashDrawerSummarySchema,
      },
    },
    handler: getAllCashDrawerInfoHandler,
  };

  server.get("/", getAllCashDrawerOpts);

  server.get("/:id", {
    schema: {
      params: $ref("getCashDrawerParamsSchema"),
      response: {
        200: $ref("cashDrawerResponseSchema"),
      },
    },
    handler: getCashDrawerByIdHandler,
  });

  server.put("/close", {
    preHandler: [server.authenticate], // 🔴 Authenticate user
    schema: {
      body: $ref("closeCashDrawerSchema"),
      response: {
        200: $ref("cashDrawerResponseSchema"),
      },
    },
    handler: closeCashDrawerHandler,
  });
  

  server.delete("/:id", {
    schema: {
      params: $ref("getCashDrawerParamsSchema"),
      response: {
        200: {
          type: "object",
          properties: {
            message: { type: "string" },
          },
        },
      },
    },
    handler: deleteCashDrawerHandler,
  });

  server.get("/shifts", {
  schema: {
    response: {
      200: $ref("cashDrawerShiftsSchema"),
    },
  },
  handler: getCashDrawerShiftsHandler,
});

server.get(
  "/shifts/:id",
  {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      params: $ref("getCashDrawerParamsSchema"),
      response: {
        200: $ref("cashDrawerShiftsSchema"),
      },
    },
  },
  getCashDrawerShiftByIdHandler
);

server.put("/update/:id", {
  schema: {
    params: $ref("getCashDrawerParamsSchema"),
    body: $ref("updateCashDrawerSchema"),
    response: {
      200: $ref("cashDrawerResponseSchema"),
    },
  },
  handler: updateCashDrawerByIdHandler,
});

server.post("/access", {
  preHandler: [server.authenticate], // only authenticated users
  schema: {
    body: $ref("accessCashDrawerSchema"),
    response: {
      200: $ref("accessCashDrawerResponseSchema"),
    },
  },
  handler: accessCashDrawerHandler,
});
}

export default cashDrawerRoutes;
