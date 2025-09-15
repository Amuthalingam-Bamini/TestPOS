import { getInventorySummaryHandler } from './inventory.controller.js';
import { $ref } from './inventory.schema.js';

async function inventoryRoutes(fastify) {
  fastify.get('/inventory-summary', {
    preHandler: fastify.authenticate, 
    response: {
      200: {
        type: 'array',
        items: $ref('inventorySummarySchema'),
      },
    },
    handler: getInventorySummaryHandler,
  });
}

export default inventoryRoutes;
