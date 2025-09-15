import { db } from "../../utils/prisma.js";

/** Create a role with permissions (string array) */
async function createRole(data) {
  // data = { role: 'ADMIN', permissions: ['sale:create', 'sale:read'] }
  return db.employeeRole.create({ data });
}

async function getAllRoles() {
  return db.employeeRole.findMany({ include: { employees: true } });
}

async function getRoleById(id) {
  return db.employeeRole.findUnique({
    where: { id: Number(id) },
    include: { employees: true },
  });
}

async function updateRoleById(id, data) {
  return db.employeeRole.update({
    where: { id: Number(id) },
    data,
    include: { employees: true },
  });
}

async function deleteRoleById(id) {
  return db.employeeRole.delete({ where: { id: Number(id) } });
}

export {
  createRole,
  getAllRoles,
  getRoleById,
  updateRoleById,
  deleteRoleById,
};
