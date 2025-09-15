import { $ref } from "./user.schema.js";
import {
  logoutHandler,
  loginHandler,
  registerUserHandler,
  createUserHandler,
  getAllUsersHandler,
  getUserHandler,
  updateUserHandler,
  deleteUserHandler,
  changePasswordHandler,
  updateCashierSettingsHandler 
} from "./user.controller.js";
import { forgotPasswordHandler } from './user.controller.js';
import { resetPasswordHandler } from './user.controller.js';
/**
 * @param {import('fastify').FastifyInstance} server
 */
export async function userRoutes(server) {
  server.put(
    "/change-password",
    {
      preHandler: [server.authenticate], // ensure user is logged in
      schema: {
        body: $ref("changePasswordSchema"),
        response: {
          200: $ref("changePasswordResponseSchema"),
        },
      },
    },
    changePasswordHandler
  );
  server.post('/forgot-password', forgotPasswordHandler);
  server.post('/reset-password', resetPasswordHandler);

  server.delete('/logout', logoutHandler);

  // Login route
  server.post(
    "/login",
    {
      schema: {
        body: $ref("loginSchema"),
        response: {
          201: $ref("loginResponseSchema"),
        },
      },
    },
    loginHandler
  );

  // Create user
  server.post(
    "/",
    {
      //preHandler: [server.authenticate, server.isAdmin],
      schema: {
        body: $ref("createUserSchema"),
        response: {
          201: $ref("createUserResponseSchema"),
        },
      },
    },
    createUserHandler
  );

  // Get all users
  server.get(
    "/",
    {
      preHandler: [server.authenticate], // Middleware to protect route
      schema: {
        response: {
          200: {
            type: "array",
            items: $ref("createUserResponseSchema"),
          },
        },
      },
    },
    getAllUsersHandler
  );

  // Get user by ID
  server.get(
    "/:id",
    {
      schema: {
        params: $ref("getUserParamsSchema"),
        response: {
          200: $ref("createUserResponseSchema"),
        },
      },
    },
    getUserHandler
  );

  // Update user by ID
  server.put(
    "/:id",
    {
      schema: {
        params: $ref("getUserParamsSchema"),
        body: $ref("updateUserSchema"),
        response: {
          200: $ref("createUserResponseSchema"),
        },
      },
    },
    updateUserHandler
  );

  // Delete user by ID
  server.delete(
    "/:id",
    {
      schema: {
        params: $ref("getUserParamsSchema"),
        response: {
          200: {
            type: "object",
            properties: {
              message: { type: "string" },
            },
          },
        },
      },
    },
    deleteUserHandler
  );

  server.put(
    "/cashier/settings",
    {
      preHandler: [server.authenticate], // only logged-in users
      schema: {
        body: $ref("updateCashierSettingsSchema"),
        response: {
          200: {
            type: "object",
            properties: {
              message: { type: "string" },
              user: $ref("createUserResponseSchema"),
              employee: { type: "object" }, // basic confirmation
            },
          },
        },
      },
    },
    updateCashierSettingsHandler
  );

}

//export default userRoutes;
