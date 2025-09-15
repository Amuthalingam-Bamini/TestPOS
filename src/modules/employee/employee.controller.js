import {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployeeById,
  deleteEmployeeById,
  updateStoreManagerProfile,
  updateCashierProfile,
  getCashierProfile,
  getStoreManagerProfile
} from "./employee.service.js";

import hashUtils from "../../utils/hash.js";
const { hashPassword, verifyPassword } = hashUtils;

// Create Employee
export async function createEmployeeHandler(req, reply) {
  try {
    const employee = await createEmployee(req.body);
    return reply.status(201).send(employee);
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}

// Get All Employees
export async function getAllEmployeesHandler(_, reply) {
  try {
    return reply.send(await getAllEmployees());
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}

// Get Employee by ID
export async function getEmployeeHandler({ params }, reply) {
  const employee = await getEmployeeById(params.id);
  if (!employee) return reply.status(404).send({ message: "Employee not found" });
  return reply.send(employee);
}

// Update Employee by ID
export async function updateEmployeeHandler({ params, body }, reply) {
  try {
    const updated = await updateEmployeeById(params.id, body);
    return reply.send(updated);
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}

// Delete Employee
export async function deleteEmployeeHandler({ params }, reply) {
  try {
    await deleteEmployeeById(params.id);
    return reply.send({ message: "Employee deleted successfully" });
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}

// 🔄 Update Store Manager Profile (supports profileImage)
export async function updateStoreManagerProfileHandler(request, reply) {
  try {
    const userId = request.user.id;
    const data = request.body;

    if (data.password) {
      const { hash, salt } = hashPassword(data.password);
      data.password = hash;
      data.salt = salt;
    }

    const result = await updateStoreManagerProfile(userId, data);

    reply.send({
      message: "Profile updated successfully",
      employee: result.updatedEmployee,
      user: result.updatedUser,
    });
  } catch (error) {
    console.error("Error updating store manager profile:", error);
    reply.status(500).send({ error: error.message });
  }
}

// 🔄 Update Cashier Profile (supports profileImage)
export async function updateCashierProfileHandler(request, reply) {
  try {
    const userId = request.user.id;
    const data = request.body;

    if (data.password) {
      const { hash, salt } = hashPassword(data.password);
      data.password = hash;
      data.salt = salt;
    }

    const result = await updateCashierProfile(userId, data);

    reply.send({
      message: "Cashier profile updated successfully",
      employee: result.updatedEmployee,
      user: result.updatedUser,
    });
  } catch (error) {
    console.error("Error updating cashier profile:", error);
    reply.status(500).send({ error: error.message });
  }
}

// ✅ Get Cashier Profile (includes profileImage)
export async function getCashierProfileHandler(request, reply) {
  try {
    const userId = request.user.id;
    const employee = await getCashierProfile(userId);

    reply.send({
      message: "Cashier profile fetched successfully",
      cashierProfileInfo: employee,
    });
  } catch (error) {
    console.error("Error fetching cashier profile:", error);
    reply.status(500).send({ error: error.message });
  }
}

// ✅ Get Store Manager Profile (includes profileImage)
export async function getStoreManagerProfileHandler(request, reply) {
  try {
    const userId = request.user.id;
    console.log("Fetching store manager profile for userId:", userId);
    const employee = await getStoreManagerProfile(userId);

    reply.send({
      message: "Store Manager profile fetched successfully",
      storeManagerProfileInfo: employee,
    });
  } catch (error) {
    console.error("Error fetching store manager profile:", error);
    reply.status(500).send({ error: error.message });
  }
}
