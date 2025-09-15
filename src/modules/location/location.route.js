// ✅ location.route.js
import {
    createLocationHandler,
    getAllLocationsHandler,
    getLocationHandler,
    updateLocationHandler,
    deleteLocationHandler,
    getAllLocationInfoHandler,
    getLocationHandlerOverall
  } from "./location.controller.js";
  import { $ref } from "./location.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  export default async function locationRoutes(server) {
    // 🔐 Protected: Only authenticated admin can create
    server.post(
      "/",
      {
        preHandler: [server.authenticate],
        schema: {
          body: $ref("createLocationSchema"),
          response: { 201: $ref("locationResponseSchema") },
        },
      },
      createLocationHandler
    );
  
    // 🔐 Protected: Only admin
    server.get(
      "/",
      {
        preHandler: [server.authenticate],
      },
      getAllLocationsHandler
    );

    // 🔐 Protected: Only admin
    server.get(
      "/overall",
      {
        preHandler: [server.authenticate],
      },
      getLocationHandlerOverall
    );
  
    // 🔐 Protected: Only admin
    server.get(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: { params: $ref("getLocationParamsSchema") },
      },
      getLocationHandler
    );
  
    // 🔐 Protected: Only admin
    server.put(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getLocationParamsSchema"),
          body: $ref("updateLocationSchema"),
          response: { 200: $ref("locationResponseSchema") },
        },
      },
      updateLocationHandler
    );
  
    // 🔐 Protected: Only admin
    server.delete(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getLocationParamsSchema"),
          response: {
            200: {
              type: "object",
              properties: {
                message: { type: "string" },
              },
            },
          },
        },
      },
      deleteLocationHandler
    );
  
    // ✅ Optional: open or you can also protect with server.authenticate
    server.get(
      "/info",
      {
        schema: {
          response: {
            200: $ref("getAllLocationInfoResponseSchema"),
          },
        },
      },
      getAllLocationInfoHandler
    );
  }
  