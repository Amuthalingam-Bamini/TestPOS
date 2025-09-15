import { db } from "../../utils/prisma.js";
import hashUtils from "../../utils/hash.js";

// Create user
async function createUser(input) {
  const { password,role,profileImage, ...rest } = input;
  const { hash, salt } = hashUtils.hashPassword(password);

  const user = await db.user.create({
    data: {
      ...rest,
      salt,
      password: hash,
      role: role || "CASHIER",
      profileImage
    },
  });

  return user;
}

// Get all users
async function getAllUsers() {
  // Returns an array of all users
  return await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      profileImage: true
    }
  });
}

// Get user by ID
async function getUserById(id) {
  return await db.user.findUnique({ where: { id: Number(id) } });
}

// Update user by ID
async function updateUserById(id, data) {
  return await db.user.update({
    where: { id: Number(id) },
    data,
  });
}

// Delete user by ID
async function deleteUserById(id) {
  return await db.user.delete({
    where: { id: Number(id) },
  });
}

async function findUserByEmail(email) {
  return await db.user.findUnique({
    where: { email }
  });
}

const { verifyPassword, hashPassword } = hashUtils;

async function changePassword(userId, oldPassword, newPassword, confirmPassword) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error("User not found");

  const isValid = hashUtils.verifyPassword({
    candidatePassword: oldPassword,
    salt: user.salt,
    hash: user.password,
  });

  if (!isValid) throw new Error("Old password is incorrect");
  if (newPassword !== confirmPassword) throw new Error("Passwords do not match");

  const { hash, salt } = hashUtils.hashPassword(newPassword);

  await db.user.update({
    where: { id: userId },
    data: {
      password: hash,
      salt,
    },
  });

  return { message: "Password changed successfully" };
}

export {
  createUser,
  getAllUsers,
  getUserById,
  updateUserById,
  deleteUserById,
  findUserByEmail,
  changePassword
};
