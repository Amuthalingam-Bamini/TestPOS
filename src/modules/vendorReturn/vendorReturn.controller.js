import {
  createVendorReturn,
  getAllVendorReturns,
  getVendorReturnById,
  updateVendorReturn,
  deleteVendorReturn,
  getAllVendorReturnInfo,
  returnedVendorOrder,
} from "./vendorReturn.service.js";

export async function createVendorReturnHandler(request, reply) {
  try {
    const entry = await createVendorReturn(request.body);
    return reply.status(201).send(entry);
  } catch (err) {
    console.error("Create VendorReturn Error:", err);
    return reply.status(500).send({ message: err.message || "Internal Server Error" });
  }
}

export async function getAllVendorReturnsHandler(_, reply) {
  const entries = await getAllVendorReturns();
  return reply.send(entries);
}

export async function getVendorReturnByIdHandler(request, reply) {
  const { id } = request.params;
  const entry = await getVendorReturnById(id);
  if (!entry) return reply.status(404).send({ message: "VendorReturn not found" });
  return reply.send(entry);
}

export async function updateVendorReturnHandler(request, reply) {
  const { id } = request.params;
  const updated = await updateVendorReturn(id, request.body);
  return reply.send(updated);
}

export async function deleteVendorReturnHandler(request, reply) {
  const { id } = request.params;
  await deleteVendorReturn(id);
  return reply.send({ message: "VendorReturn deleted successfully" });
}

export async function getAllVendorReturnInfoHandler(_, reply) {
  try {
    const info = await getAllVendorReturnInfo();
    return reply.send(info);
  } catch (err) {
    console.error("Get All Vendor Return Info Error:", err);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}

export async function returnedVendorOrderHandler(request, reply) {
  const { id } = request.params;
  try {
    const updated = await returnedVendorOrder(id);
    return reply.send(updated);
  } catch (err) {
    console.error("Returned Vendor Order Error:", err);
    return reply.status(500).send({ message: "Internal Server Error" });
  }
}
