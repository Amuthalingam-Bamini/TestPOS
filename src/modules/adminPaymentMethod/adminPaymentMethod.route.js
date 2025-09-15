// ✅ src/modules/adminPaymentMethod/adminPaymentMethod.route.js
import {
    createAdminPaymentMethodHandler,
    getAllAdminPaymentMethodsHandler,
    getAdminPaymentMethodByIdHandler,
    updateAdminPaymentMethodHandler,
    deleteAdminPaymentMethodHandler,
  } from "./adminPaymentMethod.controller.js";
  import { $ref } from "./adminPaymentMethod.schema.js";
  
  export default async function adminPaymentMethodRoutes(server) {
    server.post(
      "/",
      {
        preHandler: [server.authenticate],
        schema: {
          body: $ref("createAdminPaymentMethodSchema"),
          response: { 201: $ref("adminPaymentMethodResponseSchema") },
        },
      },
      createAdminPaymentMethodHandler
    );
  
    server.get("/", { preHandler: [server.authenticate] }, getAllAdminPaymentMethodsHandler);
  
    server.get("/:id", { preHandler: [server.authenticate] }, getAdminPaymentMethodByIdHandler);
  
    server.put("/:id", { preHandler: [server.authenticate] }, updateAdminPaymentMethodHandler);
  
    server.delete("/:id", { preHandler: [server.authenticate] }, deleteAdminPaymentMethodHandler);
  }