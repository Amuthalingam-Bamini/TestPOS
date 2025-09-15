// --- controller/sale.controller.js ---
import {
  createSale,
  getAllSales,
  getSaleById,
  updateSaleById,
  deleteSaleById,
  createFullSale,
  getFullSale,
  getSaleInformation,
  getOrderedDetailsBySaleId,
  getPaymentDetailsBySaleId,
  getTaxSplitUpDetailsBySaleId,
  getSalesSummary,
  getSalesSummaryByPaymentMethod,
  getItemSalesSummary,
  getCategorySalesSummary,
  getEmployeeSalesSummary,
  getCustomerSalesSummary,
  getCustomerItemDetails,
  getTaxSummaryReport,
  billing,
  getAllBillingResponses,
  getAllBillingResponsesByUserId 
} from "./sale.service.js";

// Simple create sale handler (can be removed if not needed)
export async function createSaleHandler(request, reply) {
  try {
    const sale = await createSale(request.body);
    return reply.status(201).send(sale);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}

// Get all sales
export async function getAllSalesHandler(request, reply) {
  try {
    const sales = await getAllSales();
    // Optionally convert dates for all sales if needed
    const salesWithDateStrings = sales.map(convertSaleDatesToStrings);
    return reply.send(salesWithDateStrings);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}

// Get sale by ID (simple, without nested relations)
export async function getSaleHandler(request, reply) {
  const { id } = request.params;

  try {
    const sale = await getSaleById(Number(id));
    if (!sale) {
      return reply.status(404).send({ message: "Sale not found" });
    }
    return reply.send(convertSaleDatesToStrings(sale));
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}

// Update sale by ID
export async function updateSaleHandler(request, reply) {
  const { id } = request.params;
  const data = request.body;

  try {
    const updatedSale = await updateSaleById(Number(id), data);
    return reply.send(convertSaleDatesToStrings(updatedSale));
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}

// Delete sale by ID
export async function deleteSaleHandler(request, reply) {
  const { id } = request.params;

  try {
    await deleteSaleById(Number(id));
    return reply.send({ message: "Sale deleted successfully" });
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error", error: error.message });
  }
}

// Create full sale - expects items with variationId instead of itemId
// Create full sale handler
export async function createFullSaleHandler(request, reply) {
  try {
    const fullSale = await createFullSale(request.body);
    return reply.status(201).send(fullSale);
  } catch (error) {
    console.error("Create Full Sale Error:", error);
    return reply.status(500).send({ error: error.message });
  }
}


// Get full sale with nested relations (including variation info instead of item)
export async function getFullSaleHandler(request, reply) {
  try {
    const sale = await getFullSale(parseInt(request.params.id));
    if (!sale) return reply.code(404).send({ error: "Sale not found" });
    reply.send(sale);
  } catch (error) {
    console.error(error);
    reply.code(500).send({ error: "Error retrieving sale" });
  }
}

export async function getSaleInformationHandler(request, reply) {
  try {
    const sales = await getSaleInformation();

    if (!sales || !Array.isArray(sales) || sales.length === 0) {
      return reply.status(404).send({ message: "No sales found" });
    }

    // Send response with `sales` key
    return reply.send({ sales });
  } catch (error) {
    console.error("Error in getSaleInformationHandler:", error);
    return reply.status(500).send({ error: "Error fetching transaction info" });
  }
}




// Ordered details by sale ID
export async function getOrderedDetailsHandler(request, reply) {
  const saleId = Number(request.params.id);
  try {
    const data = await getOrderedDetailsBySaleId(saleId); // should return variation details
    if (!data) return reply.code(404).send({ error: "Sale not found" });
    return reply.send(data);
  } catch (err) {
    console.error(err);
    return reply.code(500).send({ error: "Internal Server Error" });
  }
}

// Payment details by sale ID
export async function getPaymentDetailsHandler(request, reply) {
  const saleId = Number(request.params.id);
  try {
    const result = await getPaymentDetailsBySaleId(saleId);
    return reply.send(result);
  } catch (error) {
    console.error(error);
    reply.code(500).send({ error: "Failed to fetch payment details" });
  }
}

// Tax split-up by sale ID
export async function getTaxSplitUpDetailsHandler(request, reply) {
  const { id } = request.params;
  try {
    const result = await getTaxSplitUpDetailsBySaleId(Number(id));
    if (!result) {
      return reply.status(404).send({ message: "Sale not found" });
    }
    return reply.send(result);
  } catch (error) {
    console.error(error);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}

// Sales summary
export async function getSalesSummaryHandler(request, reply) {
  try {
    const summary = await getSalesSummary();
    return reply.send(summary);
  } catch (error) {
    console.error("Sales summary error:", error);
    return reply.status(500).send({ message: "Error generating sales summary" });
  }
}

// Sales summary by payment method
export async function getSalesSummaryByPaymentMethodHandler(req, reply) {
  try {
    const summary = await getSalesSummaryByPaymentMethod();
    reply.send(summary);
  } catch (error) {
    console.error("Summary by payment error:", error);
    reply.status(500).send({ error: "Failed to get payment method summary" });
  }
}

// Item sales summary
export async function getItemSalesSummaryHandler(req, reply) {
  try {
    const summary = await getItemSalesSummary(); // Already includes itemName
    reply.send(summary);
  } catch (err) {
    console.error("Item sales summary error:", err);
    reply.status(500).send({ error: "Failed to fetch item sales summary" });
  }
}


// Category sales summary
export async function getCategorySalesSummaryHandler(req, reply) {
  try {
    const result = await getCategorySalesSummary();
    reply.send(result);
  } catch (err) {
    console.error("Error in category sales summary:", err);
    reply.status(500).send({ error: "Failed to fetch category sales summary" });
  }
}

// Employee sales summary
export async function getEmployeeSalesSummaryHandler(req, reply) {
  try {
    const result = await getEmployeeSalesSummary();
    reply.send(result);
  } catch (err) {
    console.error("Error generating employee sales summary:", err);
    reply.status(500).send({ error: "Failed to fetch employee sales summary" });
  }
}

// Customer sales summary
export async function getCustomerSalesSummaryHandler(req, reply) {
  try {
    const result = await getCustomerSalesSummary();
    reply.send(result);
  } catch (err) {
    console.error("Error generating customer sales summary:", err);
    reply.status(500).send({ error: "Failed to fetch customer sales summary" });
  }
}

// Customer items (with sale and variation details)
export async function getCustomerItemsHandler(request, reply) {
  try {
    const data = await getCustomerItemDetails(); // returns variationId, saleVariationName, etc.
    return reply.send(data);
  } catch (error) {
    console.error("Error fetching customer items:", error);
    return reply.status(500).send({ error: "Internal server error" });
  }
}

// Tax summary report
export async function getTaxSummaryHandler(request, reply) {
  try {
    const data = await getTaxSummaryReport();
    return reply.send(data);
  } catch (error) {
    console.error("Error generating tax summary:", error);
    return reply.status(500).send({ error: "Internal Server Error" });
  }
}

// Billing handler - expects items with variationId
export async function billingHandler(request, reply) {
  try {
    const user = request.user;
    const data = request.body;
    // data.items array uses variationId now
    const sale = await billing({ ...data, user });
    return reply.status(201).send(sale);
  } catch (error) {
    console.error("Billing error:", error);
    return reply.status(400).send({ message: error.message });
  }
}

// Get billing details by saleId
export async function getAllBillingHandler(request, reply) {
  try {
    const sales = await getAllBillingResponses();
    return reply.send(sales);
  } catch (error) {
    console.error("Error fetching all billing responses:", error);
    return reply.status(500).send({ error: "Internal server error" });
  }
}

export async function getBillingByUserIdHandler(request, reply) {
  try {
    const userId = parseInt(request.params.userId);

    if (!userId || isNaN(userId)) {
      return reply.status(400).send({ message: "User ID is required" });
    }

    const sales = await getAllBillingResponsesByUserId(userId);
    return reply.status(200).send(sales);
  } catch (error) {
    console.error("Error in getBillingByUserIdHandler:", error);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}



// Utility function - you may already have this to convert dates if needed
function convertSaleDatesToStrings(sale) {
  return {
    ...sale,
    saleDate: sale.saleDate ? sale.saleDate.toISOString() : null,
    createdDate: sale.createdDate ? sale.createdDate.toISOString() : null,
    modifiedDate: sale.modifiedDate ? sale.modifiedDate.toISOString() : null,
  };
}
