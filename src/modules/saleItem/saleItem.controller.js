import {
  createSaleItem,
  getAllSaleItems,
  getSaleItemById,
  updateSaleItemById,
  deleteSaleItemById,
} from "./saleItem.service.js";

// Create SaleItem
export async function createSaleItemHandler(request, reply) {
  try {
    const saleItem = await createSaleItem(request.body);
    return reply.status(201).send(saleItem);
  } catch (error) {
    console.error("Error creating saleItem:", error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}

// Get all SaleItems
export async function getAllSaleItemsHandler(request, reply) {
  try {
    const saleItems = await getAllSaleItems();
    return reply.send(saleItems);
  } catch (error) {
    console.error("Error fetching saleItems:", error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}

// Get SaleItem by ID
export async function getSaleItemByIdHandler(request, reply) {
  const { id } = request.params;
  try {
    const saleItem = await getSaleItemById(id);
    if (!saleItem) return reply.status(404).send({ message: "SaleItem not found" });
    return reply.send(saleItem);
  } catch (error) {
    console.error("Error fetching saleItem:", error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}

// Update SaleItem
export async function updateSaleItemHandler(request, reply) {
  const { id } = request.params;
  try {
    const updated = await updateSaleItemById(id, request.body);
    return reply.send(updated);
  } catch (error) {
    console.error("Error updating saleItem:", error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}

// Delete SaleItem
export async function deleteSaleItemHandler(request, reply) {
  const { id } = request.params;
  try {
    await deleteSaleItemById(id);
    return reply.send({ message: "SaleItem deleted successfully" });
  } catch (error) {
    console.error("Error deleting saleItem:", error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}
