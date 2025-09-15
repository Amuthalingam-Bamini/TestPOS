// Required Imports
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
  changePassword,
  findUserByEmail,
} from "./user.service.js";

import hashUtils from "../../utils/hash.js";
import { sendResetPasswordEmail } from "../../utils/mailer.js";
import { generateResetToken, verifyResetToken } from "../../utils/token.js";
import { db } from "../../utils/prisma.js";
import { ActivityLogger } from "../../modules/employeeActivity/employeeActivity.service.js";

const { verifyPassword, hashPassword } = hashUtils;

//
// ✅ 1. Register User with Employee Check
//
export async function registerUserHandler(request, reply) {
  const { email, password, name, role } = request.body;

  try {
    const existingUser = await db.user.findUnique({ where: { email } });
    if (existingUser) return reply.status(409).send({ message: "User already exists." });

    const employee = await db.employee.findFirst({
      where: {
        email,
        role: { name: role },
      },
      include: { role: true, user: true },
    });

    if (!employee) return reply.status(403).send({ message: "No matching employee found." });
    if (employee.username !== name) return reply.status(403).send({ message: "Username mismatch." });
    if (employee.userId) return reply.status(409).send({ message: "User already linked to employee." });

    const { hash, salt } = hashPassword(password);
    const user = await createUser({ name, email, password: hash, salt, role });

    await db.employee.update({ where: { id: employee.id }, data: { userId: user.id } });
    await ActivityLogger.createUser(user.id, user.id, role);

    return reply.status(201).send(user);
  } catch (error) {
    console.error("Register Error:", error);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}

//
// ✅ 2. Login Handler
//
export async function loginHandler(request, reply) {
  const { email, password } = request.body;

  // ✅ 1. Find user by email
  const user = await findUserByEmail(email);
  if (!user) {
    return reply.status(401).send({ message: "Invalid email or password" });
  }

  // ✅ 2. Validate password
  const isValid = verifyPassword({
    candidatePassword: password,
    salt: user.salt,
    hash: user.password,
  });

  if (!isValid) {
    return reply.status(401).send({ message: "Invalid email or password" });
  }

  // ✅ 3. Sign JWT token with payload
  const token = request.jwt.sign({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  // ✅ 4. Set cookie with token (secure = true in production)
  reply.setCookie('access_token', token, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    secure: false, // must match logout
  });
  
  

  // ✅ 5. Optional: Log user login activity
  await ActivityLogger.login(user.id, user.role);

  // ✅ 6. Return token + user info for frontend state
  return reply.send({
    accessToken: token, // in case frontend stores in memory/localStorage
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      profileImage: user.profileImage,
    },
  });
}


//
// ✅ 3. Logout
//
export async function logoutHandler(request, reply) {
  reply.clearCookie('access_token', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: false
  });

  return reply.send({ message: 'Logged out successfully' });
}


//
// ✅ 4. Forgot Password (Send Email Link)
//
export async function forgotPasswordHandler(req, reply) {
  const { email } = req.body;

  const user = await db.user.findUnique({ where: { email } });
  if (!user) return reply.status(404).send({ message: "User not found" });

  const token = generateResetToken(user.id);
  await sendResetPasswordEmail(email, token);

  return reply.send({ message: "Reset link sent to email" });
}

export async function resetPasswordHandler(req, reply) {
  const { token, password } = req.body;

  if (!token || !password) {
    return reply.code(400).send({ error: "Token and password are required" });
  }

  const decoded = verifyResetToken(token);

  if (!decoded) {
    return reply.code(400).send({ error: "Invalid or expired token" });
  }

  try {
    const user = await db.user.findUnique({ where: { id: decoded.userId } });
    if (!user) return reply.code(404).send({ error: "User not found" });

    const { hash, salt } = hashPassword(password);

    await db.user.update({
      where: { id: user.id },
      data: { password: hash, salt },
    });

    return reply.send({ message: "Password reset successful" });
  } catch (err) {
    console.error("Reset Password Error:", err);
    return reply.code(500).send({ error: "Internal Server Error" });
  }
}

//
// ✅ 6. Change Password (Authenticated User)
//
export async function changePasswordHandler(request, reply) {
  const userId = request.user.id;
  const { oldPassword, newPassword, confirmPassword } = request.body;

  try {
    const result = await changePassword(userId, oldPassword, newPassword, confirmPassword);
    return reply.send(result);
  } catch (error) {
    return reply.status(400).send({ message: error.message });
  }
}

//
// ✅ 7. CRUD: Admin Create User
//
export async function createUserHandler(request, reply) {
  const { email, name, password, role } = request.body;

  try {
    const existingUser = await db.user.findUnique({ where: { email } });
    if (existingUser) {
      return reply.status(409).send({ message: "User already exists" });
    }

    // ✅ FIXED: Use 'role' instead of 'name'
    const employee = await db.employee.findFirst({
      where: {
        email,
        role: {
          is: {
            role: role, // ✅ Use the correct field name from EmployeeRole
          },
        },
      },
      include: { role: true, user: true },
    });

    if (!employee) {
      return reply.status(403).send({ message: "No matching employee found." });
    }

    if (employee.username !== name) {
      return reply.status(403).send({ message: "Username mismatch." });
    }

    if (employee.userId) {
      return reply.status(409).send({ message: "Employee already linked to user." });
    }

    const { hash, salt } = hashPassword(password);

    const user = await db.user.create({
      data: {
        name,
        email,
        password: hash,
        salt,
        role: role || "CASHIER",
      },
    });

    await db.employee.update({
      where: { id: employee.id },
      data: { userId: user.id },
    });

    if (request.user?.id) {
      await ActivityLogger.createUser(request.user.id, user.id, request.user.role);
    }

    return reply.status(201).send(user);
  } catch (error) {
    console.error("Admin Create User Error:", error);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}


//
// ✅ 8. CRUD: Get All Users
//
export async function getAllUsersHandler(request, reply) {
  try {
    const users = await getAllUsers();
    return reply.send(users);
  } catch (error) {
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}

//
// ✅ 9. CRUD: Get, Update, Delete by ID
//
export async function getUserHandler(request, reply) {
  const { id } = request.params;
  const user = await getUserById(Number(id));
  if (!user) return reply.status(404).send({ message: "User not found" });
  return reply.send(user);
}

export async function updateUserHandler(request, reply) {
  const { id } = request.params;
  const updated = await updateUserById(Number(id), request.body);
  return reply.send(updated);
}

export async function deleteUserHandler(request, reply) {
  const { id } = request.params;
  await deleteUserById(Number(id));
  return reply.send({ message: "User deleted successfully" });
}

//
// ✅ 10. Cashier Settings Update
//
export async function updateCashierSettingsHandler(request, reply) {
  const userId = request.user?.id;
  const { name, email, password, username, location } = request.body;

  if (!userId) return reply.status(401).send({ message: "Unauthorized" });

  try {
    const userUpdateData = {};
    if (name) userUpdateData.name = name;
    if (email) userUpdateData.email = email;
    if (password) {
      const { hash, salt } = hashUtils.hashPassword(password);
      userUpdateData.password = hash;
      userUpdateData.salt = salt;
    }

    const updatedUser = await db.user.update({ where: { id: userId }, data: userUpdateData });

    const updatedEmployee = await db.employee.updateMany({
      where: { userId },
      data: { ...(username && { username }), ...(location && { location }) },
    });

    return reply.send({
      message: "Cashier settings updated successfully",
      user: updatedUser,
      employee: updatedEmployee,
    });
  } catch (err) {
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}
