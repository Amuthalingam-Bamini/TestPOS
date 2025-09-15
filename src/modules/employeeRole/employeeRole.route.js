import { $refRole } from "./employeeRole.schema.js";
import {
  createRoleHandler,
  getAllRolesHandler,
  getRoleHandler,
  updateRoleHandler,
  deleteRoleHandler,
} from "./employeeRole.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
async function roleRoutes(server) {
  server.post(
    "/",
    {
      preHandler: [server.authenticate],
      schema: {
        body: $refRole("createRoleSchema"),
        response: { 201: $refRole("roleResponseSchema") },
      },
    },
    createRoleHandler,
  );

  server.get(
    "/",
    {
      preHandler: [server.authenticate],
      schema: {
        response: { 200: $refRole("getAllRolesResponseSchema") },
      },
    },
    getAllRolesHandler,
  );

  server.get(
    "/:id",
    {
      schema: {
        params: $refRole("getRoleParamsSchema"),
        response: { 200: $refRole("roleResponseSchema") },
      },
    },
    getRoleHandler,
  );

  server.put(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $refRole("getRoleParamsSchema"),
        body: $refRole("updateRoleSchema"),
        response: { 200: $refRole("roleResponseSchema") },
      },
    },
    updateRoleHandler,
  );

  server.delete(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $refRole("getRoleParamsSchema"),
        response: {
          200: { type: "object", properties: { message: { type: "string" } } },
        },
      },
    },
    deleteRoleHandler,
  );
}

export default roleRoutes;
