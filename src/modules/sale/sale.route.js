import { $ref } from "./sale.schema.js";
import {
  createSaleHandler,
  getAllSalesHandler,
  getSaleHandler,
  updateSaleHandler,
  deleteSaleHandler,
  getFullSaleHandler,
  createFullSaleHandler,
  getSaleInformationHandler,
  getOrderedDetailsHandler,
  getPaymentDetailsHandler,
  getTaxSplitUpDetailsHandler,
  getSalesSummaryHandler,
  getSalesSummaryByPaymentMethodHandler,
  getItemSalesSummaryHandler,
  getCategorySalesSummaryHandler,
  getEmployeeSalesSummaryHandler,
  getCustomerSalesSummaryHandler,
  getCustomerItemsHandler,
  getTaxSummaryHandler,
  billingHandler,
  getAllBillingHandler,
  getBillingByUserIdHandler  
} from "./sale.controller.js";

/**
 * @param {import('fastify').FastifyInstance} server
 */
async function saleRoutes(server) {
  server.post("/", {
    schema: {
      body: $ref("createSaleSchema"),
      response: {
        201: $ref("createSaleResponseSchema"),
      },
    },
  }, createSaleHandler);

  server.get("/", {
    schema: {
      response: {
        200: {
          type: "array",
          items: $ref("createSaleResponseSchema"),
        },
      },
    },
  }, getAllSalesHandler);

  server.get("/:id", {
    schema: {
      params: $ref("getSaleParamsSchema"),
      response: {
        200: $ref("createSaleResponseSchema"),
      },
    },
  }, getSaleHandler);

  server.put("/:id", {
    schema: {
      params: $ref("getSaleParamsSchema"),
      body: $ref("updateSaleSchema"),
      response: {
        200: $ref("createSaleResponseSchema"),
      },
    },
  }, updateSaleHandler);

  server.delete("/:id", {
    schema: {
      params: $ref("getSaleParamsSchema"),
      response: {
        200: $ref("deleteSaleResponseSchema"),
      },
    },
  }, deleteSaleHandler);

  server.post("/full", {
    schema: {
      body: $ref("createFullSaleSchema"),
      response: {
        201: $ref("getFullSaleResponseSchema"),
      },
    },
  }, createFullSaleHandler);

  // ✅ Modified this route to use correct param schema
  server.get("/full/:id", {
    schema: {
      params: $ref("getFullSaleParamsSchema"), // ✅ Use new param schema
      response: {
        200: $ref("getFullSaleResponseSchema"),
      },
    },
  }, getFullSaleHandler);

  server.get('/transaction', {
    preHandler: [server.authenticate, server.isAdmin], // protect route
    schema: {
      response: {
        200: $ref('saleInfoArraySchema'), // expects { sales: [...] }
      },
    },
  }, getSaleInformationHandler);

  server.get("/ordered/:id", {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      params: $ref("getSaleParamsSchema"),
      response: {
        200: $ref("getOrderedDetailsResponseSchema"),
      },
    },
  }, getOrderedDetailsHandler);

  server.get("/payment/:id", {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      params: $ref("getSaleParamsSchema"),
      response: {
        200: $ref("getPaymentDetailsResponseSchema"),
      },
    },
  }, getPaymentDetailsHandler);
  
  server.get("/taxsplit/:id", {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      params: $ref("getSaleParamsSchema"),
      response: {
        200: {
          type: "object",
          properties: {
            saleId: { type: "number" },
            taxDetails: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  itemName: { type: "string" },
                  taxName: { type: "string" },
                  taxAmount: { type: "number" },
                },
              },
            },
            totalTaxAmount: { type: "number" },
          },
        },
      },
    },
  }, getTaxSplitUpDetailsHandler);
  
  server.get("/summary", {
    preHandler: [server.authenticate],
  }, getSalesSummaryHandler);
  
  server.get("/paymentMethods", {
    preHandler: [server.authenticate, server.isAdmin],
  }, getSalesSummaryByPaymentMethodHandler);
  
  server.get("/itemSales", {
    preHandler: [server.authenticate, server.isAdmin],
  }, getItemSalesSummaryHandler);
  
  server.get("/categorySales", {
    preHandler: [server.authenticate, server.isAdmin],
  }, getCategorySalesSummaryHandler);
  
  server.get("/employeeSales", {
    preHandler: [server.authenticate, server.isAdmin],
  }, getEmployeeSalesSummaryHandler);
  
  server.get("/customerSales", {
    preHandler: [server.authenticate, server.isAdmin],
  }, getCustomerSalesSummaryHandler);
  
  server.get("/customerItems", {
    preHandler: [server.authenticate, server.isAdmin],
  }, getCustomerItemsHandler);

  server.get("/taxes", {
    preHandler: [server.authenticate, server.isAdmin],
    schema: {
      description: "Tax Summary Report",
      tags: ["Sales", "Tax"],
      summary: "Tax summary with collected and non-taxable info",
      response: {
        200: {
          type: "array",
          items: {
            type: "object",
            properties: {
              taxName: { type: "string" },
              taxableAmount: { type: "number" },
              totalTax: { type: "number" },
              totalTaxCollected: { type: "number" },
              nonTaxableAmount: { type: "number" }, // Only for "Non-Taxable" row
            },
          },
        },
      },
    },
    handler: getTaxSummaryHandler,
  });

  server.post("/billing", {
    preHandler: [server.authenticate],
    schema: {
      body: $ref("billingSchema"),
      response: {
        201: $ref("billingResponseSchema"),
      },
    },
    handler: billingHandler,
  });
  
  server.get('/billingResponse', {
   //preHandler: [server.authenticate], // ✅ Ensure user is authenticated
  }, getAllBillingHandler);
  
  server.get("/billingResponse/:userId", getBillingByUserIdHandler);
}

export default saleRoutes;
