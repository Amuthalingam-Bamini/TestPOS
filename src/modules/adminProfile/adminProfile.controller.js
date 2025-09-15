import {
    createAdminProfile,
    getAllAdminProfiles,
    getAdminProfileById,
    updateAdminProfile,
    deleteAdminProfile,
    getAdminProfileByUserId
  } from "./adminProfile.service.js";
  
  //
  // ✅ Create
  //
  export async function createAdminProfileHandler(request, reply) {
    try {
      const profile = await createAdminProfile(request.body);
      return reply.status(201).send(profile);
    } catch (error) {
      console.error("Create AdminProfile Error:", error);
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  //
  // ✅ Get All
  //
  export async function getAllAdminProfilesHandler(request, reply) {
    try {
      const profiles = await getAllAdminProfiles();
      return reply.send(profiles);
    } catch (error) {
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  //
  // ✅ Get by ID
  //
  export async function getAdminProfileHandler(request, reply) {
    const { id } = request.params;
    const profile = await getAdminProfileById(Number(id));
    if (!profile) return reply.status(404).send({ message: "AdminProfile not found" });
    return reply.send(profile);
  }
  
  //
  // ✅ Update
  //
  export async function updateAdminProfileHandler(request, reply) {
    const { id } = request.params;
    try {
      const updated = await updateAdminProfile(Number(id), request.body);
      return reply.send(updated);
    } catch (error) {
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }
  
  //
  // ✅ Delete
  //
  export async function deleteAdminProfileHandler(request, reply) {
    const { id } = request.params;
    try {
      await deleteAdminProfile(Number(id));
      return reply.send({ message: "AdminProfile deleted successfully" });
    } catch (error) {
      return reply.status(500).send({ message: "Internal Server Error" });
    }
  }

  export async function getAdminProfileByUserIdHandler(request, reply) {
    const { userId } = request.params;
    const profile = await getAdminProfileByUserId(Number(userId));
    if (!profile) return reply.status(404).send({ message: "AdminProfile not found for this userId" });
    return reply.send(profile);
  }
  