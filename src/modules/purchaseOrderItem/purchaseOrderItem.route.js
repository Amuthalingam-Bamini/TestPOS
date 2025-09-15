import { $ref } from './purchaseOrderItem.schema.js';
import {
  createPurchaseOrderItemHandler,
  getAllPurchaseOrderItemsHandler,
  getPurchaseOrderItemByIdHandler,
  updatePurchaseOrderItemHandler,
  deletePurchaseOrderItemHandler,
} from './purchaseOrderItem.controller.js';

/**
 * @param {import('fastify').FastifyInstance} server
 */
async function purchaseOrderItemRoutes(server) {
  server.get(
    '/',
    {
      //preHandler: [server.authenticate],
      schema: {
        response: {
          200: $ref('poItemListResponse'),
        },
      },
    },
    getAllPurchaseOrderItemsHandler
  );

  server.get(
    '/:id',
    {
      //preHandler: [server.authenticate],
      schema: {
        params: $ref('poItemUrlParams'),
        response: {
          200: $ref('poItemResponse'),
        },
      },
    },
    getPurchaseOrderItemByIdHandler
  );

  server.post(
    '/',
    {
      //preHandler: [server.authenticate],
      schema: {
        body: $ref('poItemCreateBody'),
        response: {
          201: $ref('poItemResponse'),
        },
      },
    },
    createPurchaseOrderItemHandler
  );

  server.put(
    '/:id',
    {
      //preHandler: [server.authenticate],
      schema: {
        params: $ref('poItemUrlParams'),
        body: $ref('poItemUpdateBody'),
        response: {
          200: $ref('poItemResponse'),
        },
      },
    },
    updatePurchaseOrderItemHandler
  );

  server.delete(
    '/:id',
    {
      //preHandler: [server.authenticate],
      schema: {
        params: $ref('poItemUrlParams'),
        response: {
          200: $ref('deleteResponseSchema'),
        },
      },
    },
    deletePurchaseOrderItemHandler
  );
}

export default purchaseOrderItemRoutes;
