import fs from "fs";
import path from "path";
import ExcelJS from "exceljs";
import { db } from "../../utils/prisma.js";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export async function uploadImportFile(file, userId) {
    const timestamp = Date.now();
    const fileName = `${timestamp}-${file.filename}`;
    const filePath = path.join(UPLOAD_DIR, fileName);
  
    // Save file to disk
    await fs.promises.writeFile(filePath, file.data);
  
    // Parse Excel
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);
  
    const sheetStats = [];
  
    workbook.eachSheet((worksheet) => {
      const sheetName = worksheet.name;
      const failedRows = []; // Track row numbers with errors
      let totalRecords = 0;
  
      worksheet.eachRow({ includeEmpty: true }, (row, rowNumber) => {
        // Skip header row if needed
        // if (rowNumber === 1) return;
  
        totalRecords++;
  
        // Check for empty cells (skip placeholder index 0)
        const hasEmptyCell = row.values.slice(1).some(
          (v) => v === null || v === undefined || v === ""
        );
  
        if (hasEmptyCell) {
          failedRows.push(rowNumber);
        }
      });
  
      const failedRecords = failedRows.length;
      const finishedRecords = totalRecords - failedRecords;
      const progress = totalRecords ? (finishedRecords / totalRecords) * 100 : 0;
  
      sheetStats.push({
        sheetName,
        totalRecords,
        errorLines: failedRecords,
        failedRecords,
        finishedRecords,
        progress: parseFloat(progress.toFixed(2)),
        errors: failedRows, // send failed row numbers to frontend
      });
    });
  
    // Save record with stats as array
    const importRecord = await db.import.create({
      data: {
        fileName,
        createdBy: userId,
        stats: sheetStats,
        status: "COMPLETED",
      },
    });
  
    return importRecord;
  }

export async function downloadImportFile(fileId) {
  const importRecord = await db.import.findUnique({ where: { id: Number(fileId) } });
  if (!importRecord) throw new Error("File not found");

  const filePath = path.join(UPLOAD_DIR, importRecord.fileName);
  if (!fs.existsSync(filePath)) throw new Error("File not found on server");

  return { filePath, fileName: importRecord.fileName };
}

export async function listImports() {
  return await db.import.findMany();
}

export async function deleteImportFile(fileId) {
  const importRecord = await db.import.findUnique({ where: { id: Number(fileId) } });
  if (!importRecord) throw new Error("File not found");

  const filePath = path.join(UPLOAD_DIR, importRecord.fileName);

  if (fs.existsSync(filePath)) {
    await fs.promises.unlink(filePath);
  }

  await db.import.delete({ where: { id: Number(fileId) } });

  return { message: "File deleted successfully" };
}
