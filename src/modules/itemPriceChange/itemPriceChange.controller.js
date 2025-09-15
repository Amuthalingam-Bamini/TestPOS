import {
  createItemPriceChange,
  getAllItemPriceChanges,
  getItemPriceChangeById,
  updateItemPriceChangeById,
  deleteItemPriceChangeById,
  getPriceChangeSummary,
} from "./itemPriceChange.service.js";

/* CREATE */
export async function createItemPriceChangeHandler(req, reply) {
  try {
    const rec = await createItemPriceChange(req.body);
    return reply.status(201).send(rec);
  } catch (err) {
    req.log.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}

/* READ ALL */
export async function getAllItemPriceChangesHandler(req, reply) {
  try {
    const changes = await getAllItemPriceChanges();
    return reply.send(changes);
  } catch (err) {
    req.log.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}

/* READ ONE */
export async function getItemPriceChangeHandler(req, reply) {
  try {
    const rec = await getItemPriceChangeById(req.params.id);
    if (!rec) return reply.status(404).send({ message: "Not found" });
    return reply.send(rec);
  } catch (err) {
    req.log.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}

/* UPDATE */
export async function updateItemPriceChangeHandler(req, reply) {
  try {
    const rec = await updateItemPriceChangeById(req.params.id, req.body);
    return reply.send(rec);
  } catch (err) {
    req.log.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}

/* DELETE */
export async function deleteItemPriceChangeHandler(req, reply) {
  try {
    await deleteItemPriceChangeById(req.params.id);
    return reply.send({ message: "ItemPriceChange deleted" });
  } catch (err) {
    req.log.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}

/* SUMMARY */
export async function getPriceChangeSummaryHandler(req, reply) {
  try {
    const summary = await getPriceChangeSummary();
    return reply.send(summary);
  } catch (err) {
    req.log.error(err);
    return reply.status(500).send({ message: "Internal Server Error", err });
  }
}
