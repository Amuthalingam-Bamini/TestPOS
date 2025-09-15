import { db } from '../../utils/prisma.js';
import * as itemService from './item.service.js';
import { getLowStockVariations,getExpiredVariationsWithItemDetails, getInactiveItemsWithDetails } from './item.service.js';
import { ActivityLogger } from '../employeeActivity/employeeActivity.service.js';
import { createItemPriceChange } from '../itemPriceChange/itemPriceChange.service.js';

// Create Item
export async function createItemHandler(request, reply) {
  try {
    const userId = request.user?.id;
    if (!userId) return reply.status(401).send({ message: "Unauthorized" });

    const item = await itemService.createItem(request.body);
    await ActivityLogger.createItem(userId, item);
    reply.code(201).send(item);
  } catch (err) {
    console.error(err);
    reply.code(500).send({ message: "Failed to create item" });
  }
}

// Get all items
export async function getAllItemsHandler(request, reply) {
  try {
    const items = await itemService.getAllItems();
    return reply.send(items);
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ message: "Internal Server Error" });
  }
}

// Get item by ID
export async function getItemHandler(request, reply) {
  try {
    const item = await itemService.getItemById(request.params.id);
    if (!item) return reply.code(404).send({ message: "Item not found" });
    return reply.send(item);
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ message: "Internal Server Error" });
  }
}

// Update item by ID
export async function updateItemHandler(request, reply) {
  try {
    const updatedItem = await itemService.updateItemById(request.params.id, request.body);
    return reply.send(updatedItem);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}

// Delete item by ID
export async function deleteItemHandler(request, reply) {
  const userId = request.user?.id;
  if (!userId) return reply.status(401).send({ message: 'Unauthorized' });

  try {
    await itemService.deleteItemById(request.params.id);
    await ActivityLogger.deleteItem(userId, request.user.role, Number(request.params.id));
    return reply.send({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: 'Internal Server Error' });
  }
}

// Dashboard handler
export async function getItemsForAdminDashboard(request, reply) {
  try {
    const items = await itemService.getAllItemsWithDetails();
    return reply.code(200).send(items);
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ message: 'Internal Server Error' });
  }
}

// Inventory Management Handler
export async function getInventoryManagementStockHandler(request, reply) {
  try {
    const inventory = await itemService.inventoryManagementStock();
    return reply.code(200).send(inventory);
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ message: 'Internal Server Error' });
  }
}

export async function getLowStockVariationsHandler(request, reply) {
  try {
    const threshold = Number(request.query.threshold || 10); // optional custom threshold
    const variations = await getLowStockVariations(threshold);
    return reply.code(200).send(variations);
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ message: 'Internal Server Error' });
  }
}

export async function getExpiredVariationsHandler(request, reply) {
  try {
    const data = await getExpiredVariationsWithItemDetails();
    return reply.code(200).send(data);
  } catch (err) {
    request.log.error(err);
    return reply.code(500).send({ message: 'Internal Server Error' });
  }
}

export async function getInactiveItemsHandler(request, reply) {
  try {
    const items = await getInactiveItemsWithDetails();
    return reply.code(200).send(items);
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ message: 'Failed to fetch inactive items' });
  }
}