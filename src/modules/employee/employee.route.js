import { $refEmployee } from "./employee.schema.js";
import {
  createEmployeeHandler,
  getAllEmployeesHandler,
  getEmployeeHandler,
  updateEmployeeHandler,
  deleteEmployeeHandler,
  updateStoreManagerProfileHandler,
  updateCashierProfileHandler,
  getCashierProfileHandler,
  getStoreManagerProfileHandler
} from "./employee.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
async function employeeRoutes(server) {
  server.post(
    "/",
    {
      preHandler: [server.authenticate],
      schema: {
        body: $refEmployee("createEmployeeSchema"),
        response: { 201: $refEmployee("employeeResponseSchema") },
      },
    },
    createEmployeeHandler,
  );

  server.get(
    "/",
    {
      preHandler: [server.authenticate],
      schema: {
        response: {
          200: $refEmployee("getAllEmployeesResponseSchema"),
        },
      },
    },
    getAllEmployeesHandler,
  );

  server.get(
    "/:id",
    {
      schema: {
        params: $refEmployee("getEmployeeParamsSchema"),
        response: { 200: $refEmployee("employeeResponseSchema") },
      },
    },
    getEmployeeHandler,
  );

  server.put(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $refEmployee("getEmployeeParamsSchema"),
        body: $refEmployee("updateEmployeeSchema"),
        response: { 200: $refEmployee("employeeResponseSchema") },
      },
    },
    updateEmployeeHandler,
  );

  server.delete(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $refEmployee("getEmployeeParamsSchema"),
        response: {
          200: { type: "object", properties: { message: { type: "string" } } },
        },
      },
    },
    deleteEmployeeHandler,
  );
  server.put("/store-manager/profile", {
    preHandler: [server.authenticate], // JWT or session-based middleware
    handler: updateStoreManagerProfileHandler,
  });

  server.put("/cashier/profile", {
    preHandler: [server.authenticate], // JWT middleware
    handler: updateCashierProfileHandler,
  });

  server.get("/cashier/profileInfo", {
    preHandler: [server.authenticate],
    handler: getCashierProfileHandler,
  });

  server.get("/store-manager/profileInfo", {
    preHandler: [server.authenticate], // JWT or session auth
    schema: {
      response: {
        200: $refEmployee("getStoreManagerProfileResponseSchema"),
      },
    },
    handler: getStoreManagerProfileHandler,
  });
}

export default employeeRoutes;
