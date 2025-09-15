import * as grnService from "./grnOrder.service.js";

// Create GRNOrder
export async function createGRNOrderHandler(req, reply) {
  try {
    const grn = await grnService.createGRNOrder(req.body);
    return reply.status(201).send(grn);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: error.message });
  }
}

// Get all GRNOrders
export async function getAllGRNOrdersHandler(req, reply) {
  try {
    const grns = await grnService.getAllGRNOrders();
    return reply.send(grns);
  } catch (error) {
    return reply.status(500).send({ message: error.message });
  }
}

// Get single GRNOrder
export async function getGRNOrderHandler(req, reply) {
  try {
    const grn = await grnService.getGRNOrderById(Number(req.params.id));
    if (!grn) return reply.status(404).send({ message: "GRNOrder not found" });
    return reply.send(grn);
  } catch (error) {
    return reply.status(500).send({ message: error.message });
  }
}

// Update GRNOrder
export async function updateGRNOrderHandler(req, reply) {
  try {
    const grn = await grnService.updateGRNOrder(Number(req.params.id), req.body);
    return reply.send(grn);
  } catch (error) {
    return reply.status(500).send({ message: error.message });
  }
}

// Delete GRNOrder
export async function deleteGRNOrderHandler(req, reply) {
  try {
    await grnService.deleteGRNOrder(Number(req.params.id));
    return reply.send({ message: "GRNOrder deleted successfully" });
  } catch (error) {
    return reply.status(500).send({ message: error.message });
  }
}

export async function receiveGRNOrderHandler(req, reply) {
  try {
    const updatedGRN = await grnService.receiveGRNOrder(Number(req.params.id));
    return reply.send(updatedGRN);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: error.message });
  }
}

// Get GRNOrders by purchaseOrderId
export async function getGRNOrdersByPurchaseOrderIdHandler(req, reply) {
  try {
    const { purchaseOrderId } = req.params;
    const grns = await grnService.getGRNOrdersByPurchaseOrderId(purchaseOrderId);

    if (!grns || grns.length === 0) {
      return reply.status(404).send({ message: "No GRNOrders found for this purchaseOrderId" });
    }

    return reply.send(grns);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: error.message });
  }
}
