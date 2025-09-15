import { z } from "zod";
import { buildJsonSchemas } from "fastify-zod";

// Enum matching your Prisma schema
const cashDrawerStatusEnum = z.enum(["OPEN", "CLOSED", "SUSPENDED"]);

// Create Cash Drawer Schema
const createCashDrawerSchema = z.object({
  userId: z.number({
    required_error: "userId is required",
  }),
});

// All Cash Drawer Summary Schema (as plain JSON Schema)
const allCashDrawerSummarySchema = {
  type: "array",
  items: {
    type: "object",
    properties: {
      id: { type: "integer" },
      status: { type: "string" },
      openingDetails: { type: "string" },
      closingDetails: { type: ["string", "null"] },
      openingBalance: { type: "number" },
      closingBalance: { type: ["number", "null"] },
    },
    required: ["id", "status", "openingDetails", "openingBalance"],
  },
};

// Close Cash Drawer Schema
const closeCashDrawerSchema = z.object({
  status: z.enum(["CLOSED"]), // Optional: even this could be auto-set
});

// Response Schema
const cashDrawerResponseSchema = z.object({
  id: z.number(),
  userId: z.number(),
  openedAt: z.string(),
  closedAt: z.string().nullable().optional(),
  openingBalance: z.number(),
  closingBalance: z.number().nullable().optional(),
  status: cashDrawerStatusEnum,
});

// Params Schema
const getCashDrawerParamsSchema = z.object({
  id: z.string().regex(/^\d+$/),
});

// ✅ Zod schema for cashDrawerShifts response (must be included only once!)
const cashDrawerShiftsSchema = z.array(
  z.object({
    description: z.string(),
    type: z.string(),
    amount: z.number(),
    employee: z.string(),
    paymentMethod: z.string().optional(), // optional in case some transactions don't have payments
    createdDate: z.string().refine(
      (date) => !isNaN(Date.parse(date)),
      { message: "Invalid date format" }
    ),
  })
);

// ✅ Update Cash Drawer Schema (optional fields)
const updateCashDrawerSchema = z.object({
  openingBalance: z.number().nonnegative().optional(),
  closingBalance: z.number().nonnegative().optional(),
  status: cashDrawerStatusEnum.optional(),
  closedAt: z.string().optional(), // ISO Date string if needed
});

const accessCashDrawerSchema = z.object({
  cashDrawerId: z.number({ required_error: "cashDrawerId is required" }),
  openingBalance: z.number().nonnegative().optional(),
});

const accessCashDrawerResponseSchema = z.object({
  id: z.number(),
  userId: z.number(),
  openedAt: z.string(),
  status: z.string(),
  openingBalance: z.number(),
});
// ✅ Register schemas
const { schemas: cashDrawerSchemas, $ref } = buildJsonSchemas(
  {
    createCashDrawerSchema,
    closeCashDrawerSchema,
    cashDrawerResponseSchema,
    updateCashDrawerSchema,
    getCashDrawerParamsSchema,
    cashDrawerShiftsSchema, // ✅ Only once
    accessCashDrawerSchema,
    accessCashDrawerResponseSchema,
  },
  { $id: "cashDrawerSchemas" }
);

// ✅ Export all
export {
  createCashDrawerSchema,
  closeCashDrawerSchema,
  cashDrawerResponseSchema,
  getCashDrawerParamsSchema,
  cashDrawerShiftsSchema,
  cashDrawerSchemas,
  updateCashDrawerSchema,
  allCashDrawerSummarySchema,
  accessCashDrawerSchema,
  accessCashDrawerResponseSchema,
  $ref,
};


