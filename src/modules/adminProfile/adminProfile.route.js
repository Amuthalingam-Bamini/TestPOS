import { $ref } from "./adminProfile.schema.js";
import {
  createAdminProfileHandler,
  getAllAdminProfilesHandler,
  getAdminProfileHandler,
  updateAdminProfileHandler,
  deleteAdminProfileHandler,
  getAdminProfileByUserIdHandler
} from "./adminProfile.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
export async function adminProfileRoutes(server) {
  // ✅ Create
  server.post(
    "/",
    {
      preHandler: [server.authenticate],
      schema: {
        body: $ref("createAdminProfileSchema"),
        response: { 201: $ref("adminProfileResponseSchema") },
      },
    },
    createAdminProfileHandler
  );

  // ✅ Get All
  server.get(
    "/",
    {
      preHandler: [server.authenticate],
      schema: { response: { 200: $ref("getAllAdminProfilesResponseSchema") } },
    },
    getAllAdminProfilesHandler
  );

  // ✅ Get One
  server.get(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getAdminProfileParamsSchema"),
        response: { 200: $ref("adminProfileResponseSchema") },
      },
    },
    getAdminProfileHandler
  );

  // ✅ Update
  server.put(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getAdminProfileParamsSchema"),
        body: $ref("updateAdminProfileSchema"),
        response: { 200: $ref("adminProfileResponseSchema") },
      },
    },
    updateAdminProfileHandler
  );

  // ✅ Delete
  server.delete(
    "/:id",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getAdminProfileParamsSchema"),
        response: { 200: $ref("deleteAdminProfileResponseSchema") },
      },
    },
    deleteAdminProfileHandler
  );

  server.get(
    "/user/:userId",
    {
      preHandler: [server.authenticate],
      schema: {
        params: $ref("getAdminProfileByUserIdParamsSchema"),
        response: { 200: $ref("adminProfileResponseSchema") },
      },
    },
    getAdminProfileByUserIdHandler
  );
}
