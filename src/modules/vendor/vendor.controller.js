import {
    createVendor,
    getAllVendors,
    getVendorById,
    updateVendorById,
    deleteVendorById,
    vendor_purchase_orders_info
  } from "./vendor.service.js";
  
  export async function createVendorHandler(request, reply) {
    try {
      const vendor = await createVendor(request.body);
      return reply.status(201).send(vendor);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function getAllVendorsHandler(request, reply) {
    try {
      const vendors = await getAllVendors();
      return reply.send(vendors);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function getVendorHandler(request, reply) {
    const { id } = request.params;
    try {
      const vendor = await getVendorById(Number(id));
      if (!vendor) return reply.status(404).send({ message: "Vendor not found" });
      return reply.send(vendor);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function updateVendorHandler(request, reply) {
    const { id } = request.params;
    try {
      const updatedVendor = await updateVendorById(Number(id), request.body);
      return reply.send(updatedVendor);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function deleteVendorHandler(request, reply) {
    const { id } = request.params;
    try {
      await deleteVendorById(Number(id));
      return reply.send({ message: "Vendor deleted successfully" });
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  
  export async function vendorPurchaseOrdersInfoHandler(request, reply) {
    const { id } = request.params;
  
    try {
      const vendorData = await vendor_purchase_orders_info(Number(id));
      if (!vendorData) {
        return reply.status(404).send({ message: "Vendor not found" });
      }
      return reply.send(vendorData);
    } catch (error) {
      console.error(error);
      return reply.status(500).send({ message: "Internal Server Error", error });
    }
  }
  