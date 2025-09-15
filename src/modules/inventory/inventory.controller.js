import { getInventorySummary } from "./inventory.service.js";

export const getInventorySummaryHandler = async (req, reply) => {
  try {
    const data = await getInventorySummary();
    return reply.send(data);
  } catch (error) {
    req.log.error(error);
    return reply.status(500).send({ error: "Failed to fetch inventory summary" });
  }
};
