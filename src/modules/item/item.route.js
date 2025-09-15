import { $ref } from './item.schema.js';
import {
  createItemHandler,
  getAllItemsHandler,
  getItemHandler,
  updateItemHandler,
  deleteItemHandler,
  getItemsForAdminDashboard,
  getInventoryManagementStockHandler,
  getLowStockVariationsHandler ,
  getExpiredVariationsHandler,
  getInactiveItemsHandler 
} from './item.controller.js';

/**
 * @param {import('fastify').FastifyInstance} server
 */
async function itemRoutes(server) {

    server.get(
        '/dashboard',
        {
          preHandler: [server.authenticate],
          schema: {
            response: {
              200: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'number' },
                    name: { type: 'string' },
                    sku: { type: 'string' },
                    category: { type: 'string' },
                    variation: { type: 'string' },
                    price: { type: 'number' },
                    inStock: { type: 'number' }
                  }
                }
              }
            }
          }
        },
        getItemsForAdminDashboard
      );
  // Create item
  server.post(
    '/',
    {
      preHandler: [server.authenticate],
      schema: {
        body: $ref('createItemSchema'),
        response: {
          201: $ref('itemResponseSchema'),
        },
      },
    },
    createItemHandler
  );

  // Get all items
  server.get(
    '/',
    {
      preHandler: [server.authenticate], 
      schema: {
        response: {
          200: {
            type: 'array',
            items: $ref('itemResponseSchema'),
          },
        },
      },
    },
    getAllItemsHandler
  );

  // Get item by ID
  server.get(
    '/:id',
    {
      schema: {
        params: $ref('getItemParamsSchema'),
        response: {
          200: $ref('itemResponseSchema'),
        },
      },
    },
    getItemHandler
  );

  // Update item by ID
  server.put(
    '/:id',
    {
      schema: {
        params: $ref('getItemParamsSchema'),
        body: $ref('updateItemSchema'),
        response: {
          200: $ref('itemResponseSchema'),
        },
      },
    },
    updateItemHandler
  );

  // Delete item by ID
  server.delete(
    '/:id',
    {
      preHandler: [server.authenticate, server.isAdmin],
      schema: {
        params: $ref('getItemParamsSchema'),
        response: {
          200: {
            type: 'object',
            properties: {
              message: { type: 'string' },
            },
          },
        },
      },
    },
    deleteItemHandler
  );
 
  // ✅ Inventory Management Route
  server.get(
    '/inventory_stock',
    {
      //preHandler: [server.authenticate, server.isAdmin],
      schema: {
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'number' },
                name: { type: 'string' },
                sku: { type: 'string' },
                price: { type: 'number' },
                createdDate: { type: 'string' },
                expiredDate: { type: 'string', nullable: true },
                inStock: { type: 'number' },
                category: { type: 'string', nullable: true },
                variation: { type: 'string', nullable: true },
                discount: { type: 'string', nullable: true },
                tax: { type: 'string', nullable: true },
                charge: { type: 'string', nullable: true }
              }
            }
          }
        }
      }
    },
    getInventoryManagementStockHandler
  );

  server.get(
    '/low-stock-variations',
    {
      preHandler: [server.authenticate], 
      schema: {
        querystring: {
          type: 'object',
          properties: {
            threshold: { type: 'number', default: 10 },
          },
        },
        response: {
          200: {
            type: 'array',
            items: $ref('lowStockVariationResponseSchema'),
          },
        },
      },
    },
    getLowStockVariationsHandler
  );

  server.get(
    '/expired',
    {
      preHandler: [server.authenticate],
      schema: {
        response: {
          200: {
            type: 'array',
            items: $ref('expiredVariationResponseSchema'),
          },
        },
      },
    },
    getExpiredVariationsHandler
  );

  server.get(
    '/inactive-items',
    {
      preHandler: [server.authenticate],
      schema: {
        response: {
          200: {
            type: 'array',
            items: $ref('inactiveItemSchema'),
          },
        },
      },
    },
    getInactiveItemsHandler
  );
}


export default itemRoutes;
