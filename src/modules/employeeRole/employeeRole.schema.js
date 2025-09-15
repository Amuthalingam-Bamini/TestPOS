import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const createRoleSchema = z.object({
  role: z.string({ required_error: "Role name is required" }),
  permissions: z.array(z.string()).min(1, "At least one permission is required"),
});

const updateRoleSchema = z.object({
  role: z.string().optional(),
  permissions: z.array(z.string()).optional(),
});

const getRoleParamsSchema = z.object({
  id: z.string().regex(/^\d+$/),
});

const roleResponseSchema = z.object({
  id: z.number(),
  role: z.string(),
  permissions: z.array(z.string()),
});

const getAllRolesResponseSchema = z.array(roleResponseSchema);

const { schemas: roleSchemas, $ref: $refRole } = buildJsonSchemas(
  {
    createRoleSchema,
    updateRoleSchema,
    getRoleParamsSchema,
    roleResponseSchema,
    getAllRolesResponseSchema,
  },
  { $id: "employeeRoleSchemas" },
);

export {
  createRoleSchema,
  updateRoleSchema,
  getRoleParamsSchema,
  roleResponseSchema,
  getAllRolesResponseSchema,
  roleSchemas,
  $refRole,
};
