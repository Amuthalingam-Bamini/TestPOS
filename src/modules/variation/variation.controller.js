import {
    createVariation,
    getAllVariations,
    getVariationById,
    updateVariationById,
    deleteVariationById,
    getVariationsByItemId,
    getAllVariationsWithDetails 
  } from "./variation.service.js";
  
  export async function createVariationHandler(request, reply) {
    const body = request.body;
  
    try {
      const variation = await createVariation(body);
      return reply.status(201).send(variation);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function getAllVariationsHandler(request, reply) {
    try {
      const variations = await getAllVariations();
      return reply.send(variations);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function getVariationHandler(request, reply) {
    const { id } = request.params;
  
    try {
      const variation = await getVariationById(Number(id));
      if (!variation) {
        return reply.status(404).send({ message: "Variation not found" });
      }
      return reply.send(variation);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function updateVariationHandler(request, reply) {
    const { id } = request.params;
    const data = request.body;
  
    try {
      const updatedVariation = await updateVariationById(Number(id), data);
      return reply.send(updatedVariation);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function deleteVariationHandler(request, reply) {
    const { id } = request.params;
  
    try {
      await deleteVariationById(Number(id));
      return reply.send({ message: "Variation deleted successfully" });
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function getVariationsByItemIdHandler(request, reply) {
    const { itemId } = request.params;
  
    try {
      const variations = await getVariationsByItemId(itemId);
      return reply.send(variations);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }

  // variation.controller.js
  export async function getAllVariationsWithDetailsHandler(req, res) {
    try {
      const variations = await getAllVariationsWithDetails();
      return res.send(variations);
    } catch (error) {
      console.error(error);
      return res.status(500).send({ error: 'Failed to fetch variations with details' });
    }
  }
  
