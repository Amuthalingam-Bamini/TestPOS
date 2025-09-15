import {
  createDiscount,
  getAllDiscounts,
  getDiscountById,
  updateDiscountById,
  deleteDiscountById,
} from "./discount.service.js";

// Create discount handler
async function createDiscountHandler(req, reply) {
  const discount = await createDiscount(req.body);
  reply.code(201).send(discount);
}

// Get all discounts handler
async function getAllDiscountsHandler(req, reply) {
  const discounts = await getAllDiscounts();
  reply.send(discounts);
}

// Get discount by ID handler
async function getDiscountHandler(req, reply) {
  const discount = await getDiscountById(req.params.id);
  if (!discount) {
    return reply.code(404).send({ message: "Discount not found" });
  }
  reply.send(discount);
}

// Update discount handler
async function updateDiscountHandler(req, reply) {
  try {
    const updated = await updateDiscountById(req.params.id, req.body);
    reply.send(updated);
  } catch (error) {
    reply.code(404).send({ message: "Discount not found" });
  }
}

// Delete discount handler
async function deleteDiscountHandler(req, reply) {
  try {
    await deleteDiscountById(req.params.id);
    reply.send({ message: "Discount deleted successfully" });
  } catch (error) {
    reply.code(404).send({ message: "Discount not found" });
  }
}

export {
  createDiscountHandler,
  getAllDiscountsHandler,
  getDiscountHandler,
  updateDiscountHandler,
  deleteDiscountHandler,
};
