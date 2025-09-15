// ✅ Zod Schema Changes (employee.schema.js)
import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

const employeeCore = {
  email: z.string().email().optional(),
  username: z.string().optional(),
  location: z.string().optional(),
  roleId: z.number().optional(),
  userId: z.number().optional(),
  phoneNumber: z.string().optional(),
  dob: z.string().datetime().optional(),
  dateOfJoining: z.string().datetime().optional(),
  gender: z.string().optional(),
};

const createEmployeeSchema = z.object({ ...employeeCore });
const updateEmployeeSchema = z.object({ ...employeeCore });

const getEmployeeParamsSchema = z.object({ id: z.string().regex(/\d+/) });
const employeeResponseSchema = z.object({ id: z.number(), ...employeeCore, createdAt: z.string() });
const getAllEmployeesResponseSchema = z.array(employeeResponseSchema);

const updateStoreManagerSchema = {
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    username: z.string().min(2),
    location: z.string().optional(),
    password: z.string().min(6).optional(),
    phoneNumber: z.string().optional(),
    dob: z.string().datetime().optional(),
    dateOfJoining: z.string().datetime().optional(),
    gender: z.string().optional(),
  })
};

const updateCashierProfileSchema = updateStoreManagerSchema;

const getStoreManagerProfileResponseSchema = z.object({
  message: z.string(),
  storeManagerProfileInfo: employeeResponseSchema,
});

const { schemas: employeeSchemas, $ref: $refEmployee } = buildJsonSchemas({
  createEmployeeSchema,
  updateEmployeeSchema,
  getEmployeeParamsSchema,
  employeeResponseSchema,
  getAllEmployeesResponseSchema,
  updateStoreManagerSchema,
  updateCashierProfileSchema,
  getStoreManagerProfileResponseSchema
}, { $id: "employeeSchemas" });

export {
  createEmployeeSchema,
  updateEmployeeSchema,
  getEmployeeParamsSchema,
  employeeResponseSchema,
  getAllEmployeesResponseSchema,
  updateStoreManagerSchema,
  updateCashierProfileSchema,
  employeeSchemas,
  getStoreManagerProfileResponseSchema,
  $refEmployee,
};
