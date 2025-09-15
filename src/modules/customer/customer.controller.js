import {
    createCustomer,
    getAllCustomers,
    getCustomerById,
    updateCustomerById,
    deleteCustomerById,
  } from "./customer.service.js";
  
  export async function createCustomerHandler(request, reply) {
    try {
      const customer = await createCustomer(request.body);
      return reply.status(201).send(customer);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function getAllCustomersHandler(request, reply) {
    try {
      const customers = await getAllCustomers();
      return reply.send(customers);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function getCustomerHandler(request, reply) {
    const { id } = request.params;
    try {
      const customer = await getCustomerById(Number(id));
      if (!customer) {
        return reply.status(404).send({ message: "Customer not found" });
      }
      return reply.send(customer);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function updateCustomerHandler(request, reply) {
    const { id } = request.params;
    const data = request.body;
    try {
      const updatedCustomer = await updateCustomerById(Number(id), data);
      return reply.send(updatedCustomer);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function deleteCustomerHandler(request, reply) {
    const { id } = request.params;
    try {
      await deleteCustomerById(Number(id));
      return reply.send({ message: "Customer deleted successfully" });
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  