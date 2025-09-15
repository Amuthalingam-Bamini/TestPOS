import {
    createExport,
    getAllExports,
    getExportById,
    updateExport,
    deleteExport,
  } from "./export.service.js";
  
  export async function createExportHandler(req, reply) {
    try {
      const exportFile = await createExport(req.body);
      return reply.status(201).send(exportFile);
    } catch (err) {
      return reply.status(500).send({ message: err.message });
    }
  }
  
  export async function getAllExportsHandler(req, reply) {
    try {
      const exports = await getAllExports();
      return reply.send(exports);
    } catch (err) {
      return reply.status(500).send({ message: err.message });
    }
  }
  
  export async function getExportHandler(req, reply) {
    try {
      const exportFile = await getExportById(req.params.id);
      if (!exportFile) return reply.status(404).send({ message: "Export not found" });
      return reply.send(exportFile);
    } catch (err) {
      return reply.status(500).send({ message: err.message });
    }
  }
  
  export async function updateExportHandler(req, reply) {
    try {
      const updated = await updateExport(req.params.id, req.body);
      return reply.send(updated);
    } catch (err) {
      return reply.status(500).send({ message: err.message });
    }
  }
  
  export async function deleteExportHandler(req, reply) {
    try {
      await deleteExport(req.params.id);
      return reply.send({ message: "Export deleted successfully" });
    } catch (err) {
      return reply.status(500).send({ message: err.message });
    }
  }
  