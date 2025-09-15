import {
    createLocation,
    getAllLocations,
    getLocationById,
    updateLocationById,
    deleteLocationById,
    getAllLocationInfo,
    getAllLocationsOverall,
  } from "./location.service.js";
  
  // ✅ CREATE
  export async function createLocationHandler(req, reply) {
    try {
      const { id: adminId, role } = req.user;
      if (role !== "ADMIN") {
        return reply.status(403).send({ message: "Only admins can create locations" });
      }
  
      const location = await createLocation({ ...req.body, adminId });
      return reply.status(201).send(location);
    } catch (error) {
      console.error("Create Location Error:", error);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  // ✅ GET ALL
  export async function getAllLocationsHandler(req, reply) {
    try {
      const { role } = req.user;
      if (role !== "ADMIN") {
        return reply.status(403).send({ message: "Only admins can view all locations" });
      }
  
      const locations = await getAllLocations();
      return reply.send(locations);
    } catch (error) {
      console.error("Get All Locations Error:", error);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }

  // ✅ GET ALL
  export async function getLocationHandlerOverall(req, reply) {
    try {
      const { role } = req.user;
      if (role !== "ADMIN") {
        return reply.status(403).send({ message: "Only admins can view all locations" });
      }
  
      const locations = await getAllLocationsOverall();
      return reply.send(locations);
    } catch (error) {
      console.error("Get All Locations Error:", error);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  // ✅ GET BY ID
  export async function getLocationHandler(req, reply) {
    try {
      const { role } = req.user;
      if (role !== "ADMIN") {
        return reply.status(403).send({ message: "Only admins can view location" });
      }
  
      const id = Number(req.params.id);
      const location = await getLocationById(id);
      if (!location) return reply.status(404).send({ message: "Location not found" });
      return reply.send(location);
    } catch (error) {
      console.error("Get Location Error:", error);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  // ✅ UPDATE
  export async function updateLocationHandler(req, reply) {
    try {
      const { id: adminId, role } = req.user;
      if (role !== "ADMIN") {
        return reply.status(403).send({ message: "Only admins can update locations" });
      }
  
      const id = Number(req.params.id);
      const updated = await updateLocationById(id, { ...req.body, adminId });
      return reply.send(updated);
    } catch (error) {
      console.error("Update Location Error:", error);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  // ✅ DELETE
  export async function deleteLocationHandler(req, reply) {
    try {
      const { role } = req.user;
      if (role !== "ADMIN") {
        return reply.status(403).send({ message: "Only admins can delete locations" });
      }
  
      const id = Number(req.params.id);
      await deleteLocationById(id);
      return reply.send({ message: "Location deleted successfully" });
    } catch (error) {
      console.error("Delete Location Error:", error);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  // (optional open route)
  export async function getAllLocationInfoHandler(req, reply) {
    try {
      const locations = await getAllLocationInfo();
      return reply.send(locations);
    } catch (error) {
      console.error("Get All Location Info Error:", error);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  