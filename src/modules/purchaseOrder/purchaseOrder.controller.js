import {
    createPurchaseOrder,
    getAllPurchaseOrders,
    getPurchaseOrderById,
    updatePurchaseOrder,
    deletePurchaseOrder,
    getPurchaseOrdersInformation,
    getPurchaseOrderSummary,
    getPurchaseOrderItemsProfitInfo,
    getPurchaseOrderTotalProfitInfo,
    getPurchaseOrderAggregatedProfitInfo,
  } from "./purchaseOrder.service.js";
  
  export async function createPurchaseOrderHandler(request, reply) {
    try {
      const po = await createPurchaseOrder(request.body);
      return reply.status(201).send(po);
    } catch (err) {
      request.log.error(err);
      return reply.status(500).send({ message: "Failed to create PO", err });
    }
  }
  
  export async function getAllPurchaseOrdersHandler(_, reply) {
    try {
      const pos = await getAllPurchaseOrders();
      return reply.send(pos);
    } catch (err) {
      reply.code(500).send({ message: "Internal Server Error", err });
    }
  }
  
  export async function getPurchaseOrderHandler(request, reply) {
    const { id } = request.params;
    try {
      const po = await getPurchaseOrderById(id);
      if (!po) return reply.code(404).send({ message: "PO not found" });
      return reply.send(po);
    } catch (err) {
      reply.code(500).send({ message: "Internal Server Error", err });
    }
  }
  
  export async function updatePurchaseOrderHandler(request, reply) {
    const { id } = request.params;
    try {
      const po = await updatePurchaseOrder(id, request.body);
      return reply.send(po);
    } catch (err) {
      reply.code(500).send({ message: "Internal Server Error", err });
    }
  }
  
  export async function deletePurchaseOrderHandler(request, reply) {
    const { id } = request.params;
    try {
      await deletePurchaseOrder(id);
      return reply.send({ message: "Purchase order deleted" });
    } catch (err) {
      reply.code(500).send({ message: "Internal Server Error", err });
    }
  }
 
  // src/modules/purchaseOrder/purchaseOrder.controller.js
export async function purchaseOrdersInformationHandler(request, reply) {
  try {
    const data = await getPurchaseOrdersInformation();
    return reply.send(data);
  } catch (error) {
    request.log.error(error);
    return reply.status(500).send({ error: "Failed to fetch purchase order information" });
  }
}

export async function purchaseOrderSummaryHandler(request, reply) {
  try {
    const summary = await getPurchaseOrderSummary();
    return reply.send(summary);
  } catch (err) {
    request.log.error(err);
    return reply.status(500).send({ error: "Failed to fetch purchase‑order summary" });
  }
}

export async function getPOItemWiseProfitHandler(request, reply) {
  try {
    const items = await getPurchaseOrderItemsProfitInfo();
    return reply.send(items);
  } catch (err) {
    request.log.error(err);
    return reply.status(500).send({ message: "Failed to fetch item profit info", err });
  }
}

export async function getTotalProfitInfoHandler(request, reply) {
  try {
    const data = await getPurchaseOrderTotalProfitInfo();
    return reply.send(data);
  } catch (err) {
    request.log.error(err);
    return reply.status(500).send({ message: "Failed to fetch total profit info", err });
  }
}

export async function getAggregatedProfitInfoHandler(request, reply) {
  try {
    const data = await getPurchaseOrderAggregatedProfitInfo();
    return reply.send(data);
  } catch (err) {
    request.log.error(err);
    return reply.status(500).send({ message: "Failed to fetch aggregated profit info", err });
  }
}
