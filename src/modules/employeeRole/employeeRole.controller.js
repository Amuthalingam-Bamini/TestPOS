import {
    createRole,
    getAllRoles,
    getRoleById,
    updateRoleById,
    deleteRoleById,
  } from "./employeeRole.service.js";
  
  export async function createRoleHandler(req, reply) {
    try {
      const role = await createRole(req.body);
      return reply.status(201).send(role);
    } catch (err) {
      console.error(err);
      return reply.status(500).send({ message: "Internal Server Error", err });
    }
  }
  
  export async function getAllRolesHandler(_, reply) {
    try {
      return reply.send(await getAllRoles());
    } catch (err) {
      console.error(err);
      return reply.status(500).send({ message: "Internal Server Error", err });
    }
  }
  
  export async function getRoleHandler({ params }, reply) {
    const role = await getRoleById(params.id);
    if (!role) return reply.status(404).send({ message: "Role not found" });
    return reply.send(role);
  }
  
  export async function updateRoleHandler({ params, body }, reply) {
    try {
      const updated = await updateRoleById(params.id, body);
      return reply.send(updated);
    } catch (err) {
      console.error(err);
      return reply.status(500).send({ message: "Internal Server Error", err });
    }
  }
  
  export async function deleteRoleHandler({ params }, reply) {
    try {
      await deleteRoleById(params.id);
      return reply.send({ message: "Role deleted successfully" });
    } catch (err) {
      console.error(err);
      return reply.status(500).send({ message: "Internal Server Error", err });
    }
  }
  