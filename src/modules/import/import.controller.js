import fs from "fs";
import { uploadImportFile, downloadImportFile, listImports, deleteImportFile } from "./import.service.js";

/**
 * Upload Excel file handler
 */
export async function uploadImportHandler(req, reply) {
  try {
    const fileField = req.body.file;
    if (!fileField) return reply.status(400).send({ message: "No file uploaded" });

    const fileBuffer = await fileField.toBuffer();
    const userId = req.user.id;

    const result = await uploadImportFile(
      { filename: fileField.filename, data: fileBuffer },
      userId
    );

    return reply.status(201).send(result);
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: err.message });
  }
}

/**
 * Download Excel file handler
 */
export async function downloadImportHandler(req, reply) {
  try {
    const { id } = req.params;
    const { filePath, fileName } = await downloadImportFile(id);

    reply.header("Content-Disposition", `attachment; filename="${fileName}"`);
    reply.type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return reply.send(fs.createReadStream(filePath));
  } catch (err) {
    console.error(err);
    return reply.status(404).send({ message: err.message });
  }
}

/**
 * List all imports handler
 */
export async function listImportsHandler(req, reply) {
  try {
    const imports = await listImports();

    // Ensure stats is always an array for Fastify
    const formattedImports = imports.map((imp) => ({
      id: imp.id,
      fileName: imp.fileName,
      status: imp.status || "COMPLETED",
      createdAt: imp.createdAt,
      createdBy: imp.createdBy,
      stats: Array.isArray(imp.stats) ? imp.stats : [], // <--- FIX
    }));

    return reply.send(formattedImports);
  } catch (err) {
    console.error(err);
    return reply.status(500).send({ message: err.message });
  }
}

/**
 * Delete import file handler
 */
export async function deleteImportHandler(req, reply) {
  try {
    const { id } = req.params;
    const result = await deleteImportFile(id);
    return reply.send(result);
  } catch (err) {
    console.error(err);
    return reply.status(404).send({ message: err.message });
  }
}
