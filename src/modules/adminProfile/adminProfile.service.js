import { db } from "../../utils/prisma.js";

// Create Admin Profile
export async function createAdminProfile(data) {
  return await db.adminProfile.create({ data, include: { user: true } });
}

// Get all Admin Profiles
export async function getAllAdminProfiles() {
  return await db.adminProfile.findMany({ include: { user: true } });
}

// Get Admin Profile by ID
export async function getAdminProfileById(id) {
  return await db.adminProfile.findUnique({
    where: { id: Number(id) },
    include: { user: true },
  });
}

// Update Admin Profile
export async function updateAdminProfile(id, data) {
  return await db.adminProfile.update({
    where: { id: Number(id) },
    data,
    include: { user: true },
  });
}

// Delete Admin Profile
export async function deleteAdminProfile(id) {
  return await db.adminProfile.delete({
    where: { id: Number(id) },
  });
}

// Get Admin Profile by userId
export async function getAdminProfileByUserId(userId) {
    return await db.adminProfile.findUnique({
      where: { userId: Number(userId) },
      include: { user: true },
    });
  }
  