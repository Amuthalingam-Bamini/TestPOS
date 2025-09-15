import { db } from "./prisma.js";
//export { logEmployeeActivity, ActivityLogger } from '../employeeActivity/employeeActivity.service.js';

export async function logEmployeeActivity({ userId, action, resource = null, metadata = null }) {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      employee: {
        include: {
          role: true
        }
      }
    }
  });

  if (!user || !user.employee) return;

  await db.employeeActivity.create({
    data: {
      employeeId: user.employee.id,
      role: user.employee.role.role,
      action,
      resource,
      metadata
    }
  });
}