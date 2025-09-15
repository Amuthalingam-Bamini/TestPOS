import { db } from "../../utils/prisma.js";

// Create a new customer
async function createCustomer(input) {
  const customer = await db.customer.create({
    data: input,
  });

  return customer;
}

// Get all customers
async function getAllCustomers() {
  return await db.customer.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
    },
  });
}

// Get customer by ID
async function getCustomerById(id) {
  return await db.customer.findUnique({
    where: { id: Number(id) },
  });
}

// Update customer by ID
async function updateCustomerById(id, data) {
  return await db.customer.update({
    where: { id: Number(id) },
    data,
  });
}

// Delete customer by ID
async function deleteCustomerById(id) {
  return await db.customer.delete({
    where: { id: Number(id) },
  });
}

export {
  createCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomerById,
  deleteCustomerById,
};
