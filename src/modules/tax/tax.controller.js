import * as taxService from "./tax.service.js";
import { $ref } from "./tax.schema.js";

async function createTax(request, reply) {
  const input = request.body;
  const tax = await taxService.createTax(input);
  return reply.code(201).send(tax);
}

async function getAllTaxes(request, reply) {
  const taxes = await taxService.getAllTaxes();
  return reply.send(taxes);
}

async function getTaxById(request, reply) {
  const { id } = request.params;
  const tax = await taxService.getTaxById(id);
  if (!tax) {
    return reply.code(404).send({ message: `Tax with id ${id} not found` });
  }
  return reply.send(tax);
}

async function updateTaxById(request, reply) {
  const { id } = request.params;
  const data = request.body;

  try {
    const updatedTax = await taxService.updateTaxById(id, data);
    return reply.send(updatedTax);
  } catch (error) {
    return reply.code(404).send({ message: `Tax with id ${id} not found` });
  }
}

async function deleteTaxById(request, reply) {
  const { id } = request.params;

  try {
    const response = await taxService.deleteTaxById(id);
    return reply.send(response);
  } catch (error) {
    return reply.code(404).send({ message: `Tax with id ${id} not found` });
  }
}

export {
  createTax,
  getAllTaxes,
  getTaxById,
  updateTaxById,
  deleteTaxById,
};
