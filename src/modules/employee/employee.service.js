// ✅ Updated createEmployee & updateEmployeeById service in employee.service.js
import { db } from "../../utils/prisma.js";
import hashUtils from "../../utils/hash.js";

async function createEmployee(data) {
  return db.employee.create({
    data,
    include: { role: true, user: true },
  });
}

async function getAllEmployees() {
  return db.employee.findMany({ include: { role: true, user: true } });
}

async function getEmployeeById(id) {
  return db.employee.findUnique({
    where: { id: Number(id) },
    include: { role: true, user: true },
  });
}

async function updateEmployeeById(id, data) {
  return db.employee.update({
    where: { id: Number(id) },
    data,
    include: { role: true, user: true },
  });
}

async function deleteEmployeeById(id) {
  return db.employee.delete({ where: { id: Number(id) } });
}

async function updateStoreManagerProfile(userId, data) {
  const {
    name,
    password,
    email,
    username,
    location,
    salt,
    phoneNumber,
    dob,
    dateOfJoining,
    gender,
    profileImage, // ✅ added
  } = data;

  const employee = await db.employee.findUnique({
    where: { userId },
    include: { user: true },
  });

  if (!employee) throw new Error("Employee not found for the given user ID");

  const updated = await db.$transaction(async (tx) => {
    const updatedEmployee = await tx.employee.update({
      where: { userId },
      data: {
        email,
        username,
        location,
        phoneNumber,
        dob: dob ? new Date(dob) : undefined,
        dateOfJoining: dateOfJoining ? new Date(dateOfJoining) : undefined,
        gender,
      },
      include: { role: true, user: true },
    });

    const userUpdateData = {
      name,
      email,
    };

    if (password && salt) {
      userUpdateData.password = password;
      userUpdateData.salt = salt;
    }

    if (profileImage) {
      userUpdateData.profileImage = profileImage;
    }

    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: userUpdateData,
    });

    return { updatedEmployee, updatedUser };
  });

  return updated;
}


async function updateCashierProfile(userId, data) {
  const { name, password, email, username, location, salt, phoneNumber, dob, dateOfJoining, gender, profileImage } = data;

  const employee = await db.employee.findUnique({
    where: { userId },
    include: { user: true },
  });
  if (!employee) throw new Error("Employee not found for the given user ID");

  const updated = await db.$transaction(async (tx) => {
    // Update employee details except profileImage (belongs to user)
    const updatedEmployee = await tx.employee.update({
      where: { userId },
      data: { email, username, location, phoneNumber, dob, dateOfJoining, gender },
      include: { role: true, user: true },
    });

    // Prepare user update data including profileImage
    const userUpdateData = { name, email };
    if (password && salt) {
      userUpdateData.password = password;
      userUpdateData.salt = salt;
    }
    if (profileImage !== undefined) {
      userUpdateData.profileImage = profileImage;  // <-- added this line
    }

    const updatedUser = await tx.user.update({
      where: { id: userId },
      data: userUpdateData,
    });

    return { updatedEmployee, updatedUser };
  });

  return updated;
}

async function getCashierProfile(userId) {
  const employee = await db.employee.findUnique({
    where: { userId },
    include: {
      role: true,
      user: true,
    },
  });

  if (!employee) {
    throw new Error("Cashier not found for the given user ID");
  }

  return employee;
}

async function getStoreManagerProfile(userId) {
  const employee = await db.employee.findUnique({
    where: { userId },
    include: {
      role: true,
      user: true,
    },
  });

  if (!employee) {
    throw new Error("Store Manager not found for the given user ID");
  }

  const roleNormalized = employee.role.role.toLowerCase().replace("_", "-");

  if (roleNormalized !== "store-manager") {
    throw new Error("User is not a Store Manager");
  }

  return employee;
}



export {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployeeById,
  deleteEmployeeById,
  updateStoreManagerProfile,
  updateCashierProfile,
  getCashierProfile,
  getStoreManagerProfile
};