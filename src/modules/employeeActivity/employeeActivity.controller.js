// src/modules/employeeActivity/employeeActivity.controller.js

import { db } from '../../utils/prisma.js';

export async function getAllActivities(request, reply) {
  try {
    const activities = await db.employeeActivity.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        employee: {
          select: {
            id: true,
            name: true,
            role: true
          }
        }
      }
    });
    return reply.send(activities);
  } catch (err) {
    console.error('Error fetching activities:', err);
    return reply.status(500).send({ message: 'Failed to retrieve activities' });
  }
}
