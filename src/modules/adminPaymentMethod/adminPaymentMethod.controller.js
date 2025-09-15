// ✅ src/modules/adminPaymentMethod/adminPaymentMethod.controller.js
import {
    createAdminPaymentMethod,
    getAllAdminPaymentMethods,
    getAdminPaymentMethodById,
    updateAdminPaymentMethod,
    deleteAdminPaymentMethod,
  } from "./adminPaymentMethod.service.js";
  
  export async function createAdminPaymentMethodHandler(req, reply) {
    const { id: adminId, role } = req.user;
    if (role !== "ADMIN") return reply.status(403).send({ message: "Forbidden" });
  
    try {
      const method = await createAdminPaymentMethod({ ...req.body, adminId });
      return reply.status(201).send(method);
    } catch (err) {
      console.error(err);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  export async function getAllAdminPaymentMethodsHandler(req, reply) {
    const { id: adminId, role } = req.user;
    if (role !== "ADMIN") return reply.status(403).send({ message: "Forbidden" });
  
    try {
      const methods = await getAllAdminPaymentMethods(adminId);
      return reply.send(methods);
    } catch (err) {
      console.error(err);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  export async function getAdminPaymentMethodByIdHandler(req, reply) {
    try {
      const method = await getAdminPaymentMethodById(Number(req.params.id));
      if (!method) return reply.status(404).send({ message: "Not Found" });
      return reply.send(method);
    } catch (err) {
      console.error(err);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  export async function updateAdminPaymentMethodHandler(req, reply) {
    try {
      const method = await updateAdminPaymentMethod(Number(req.params.id), req.body);
      return reply.send(method);
    } catch (err) {
      console.error(err);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  export async function deleteAdminPaymentMethodHandler(req, reply) {
    try {
      await deleteAdminPaymentMethod(Number(req.params.id));
      return reply.send({ message: "Deleted successfully" });
    } catch (err) {
      console.error(err);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  