// src/modules/location/location.service.js
import { db } from "../../utils/prisma.js";

// 🔹 Create a new Location
export async function createLocation(data) {
  const admin = await db.user.findUnique({ where: { id: data.adminId } });

  if (!admin || admin.role !== "ADMIN") {
    throw new Error("Invalid or non-admin user provided as adminId");
  }

  return await db.location.create({
    data,
  });
}

// 🔹 Get all active and approved locations
export async function getAllLocations() {
  return await db.location.findMany({
    where: {
      status: "Active",
      approvalStatus: "Approved",
    },
    include: {
      admin: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });
}

// 🔹 Get all active and approved locations
export async function getAllLocationsOverall() {
  return await db.location.findMany({
    include: {
      admin: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });
}

// 🔹 Get a single location by ID
export async function getLocationById(id) {
  return await db.location.findUnique({
    where: { id: Number(id) },
    include: {
      admin: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });
}

// 🔹 Update a location by ID
export async function updateLocationById(id, data) {
  if (data.adminId) {
    const admin = await db.user.findUnique({ where: { id: data.adminId } });
    if (!admin || admin.role !== "ADMIN") {
      throw new Error("Invalid or non-admin user provided as adminId");
    }
  }

  return await db.location.update({
    where: { id: Number(id) },
    data,
  });
}

// 🔹 Delete a location by ID
export async function deleteLocationById(id) {
  return await db.location.delete({
    where: { id: Number(id) },
  });
}

export async function getAllLocationInfo() {
    const locations = await db.location.findMany({
      select: {
        id: true,
        name: true,
        phone: true,
        status: true,
        approvalStatus: true,
        createdAt: true,
        addressLine1: true,
        addressLine2: true,
        city: true,
      },
    });
  
    return locations.map(loc => {
      const addressParts = [loc.addressLine1, loc.addressLine2, loc.city].filter(Boolean);
      return {
        id: loc.id,
        name: loc.name,
        phone: loc.phone,
        status: loc.status,
        approvalStatus: loc.approvalStatus,
        createdAt: loc.createdAt,
        address: addressParts.join(", "),
      };
    });
  }
  