import {
    createVendorHandler,
    getAllVendorsHandler,
    getVendorHandler,
    updateVendorHandler,
    deleteVendorHandler,
    vendorPurchaseOrdersInfoHandler
  } from "./vendor.controller.js";
  
  import { $ref } from "./vendor.schema.js";
  
  /**
   * @param {import('fastify').FastifyInstance} server
   */
  async function vendorRoutes(server) {
    server.post(
      "/",
      {
        preHandler: [server.authenticate],
        schema: {
          body: $ref("createVendorSchema"),
          response: {
            201: $ref("vendorResponseSchema"),
          },
        },
      },
      createVendorHandler
    );
  
    server.get(
      "/",
      {
        preHandler: [server.authenticate], 
        schema: {
          response: {
            200: {
              type: "array",
              items: $ref("vendorResponseSchema"),
            },
          },
        },
      },
      getAllVendorsHandler
    );
    
    server.get(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getVendorParamsSchema"),
          response: {
            200: $ref("vendorResponseSchema"),
          },
        },
      },
      getVendorHandler
    );
  
    server.put(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getVendorParamsSchema"),
          body: $ref("updateVendorSchema"),
          response: {
            200: $ref("vendorResponseSchema"),
          },
        },
      },
      updateVendorHandler
    );
  
    server.delete(
      "/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getVendorParamsSchema"),
          response: {
            200: $ref("deleteVendorResponseSchema"),
          },
        },
      },
      deleteVendorHandler
    );

    server.get(
      "/purchase-orders-info/:id",
      {
        preHandler: [server.authenticate],
        schema: {
          params: $ref("getVendorParamsSchema"),
          response: {
            200: $ref("vendorPurchaseOrdersInfoSchema"),
          },
        },
      },
      vendorPurchaseOrdersInfoHandler
    );
  }
  
  export default vendorRoutes;
  