import {
    createCharge,
    getAllCharges,
    getChargeById,
    updateChargeById,
    deleteChargeById,
  } from "./charge.service.js";
  
  export async function createChargeHandler(req, reply) {
    const charge = await createCharge(req.body);
    return reply.code(201).send(charge);
  }
  
  export async function getAllChargesHandler(req, reply) {
    const charges = await getAllCharges();
    return reply.send(charges);
  }
  
  export async function getChargeByIdHandler(req, reply) {
    const charge = await getChargeById(req.params.id);
    if (!charge) return reply.code(404).send({ message: "Not found" });
    return reply.send(charge);
  }
  
  export async function updateChargeHandler(req, reply) {
    const charge = await updateChargeById(req.params.id, req.body);
    return reply.send(charge);
  }
  
  export async function deleteChargeHandler(req, reply) {
    const result = await deleteChargeById(req.params.id);
    return reply.send(result);
  }
  