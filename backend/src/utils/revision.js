import { prisma } from '../config/prisma.js';

export async function recordRevision({
  entityType,
  entityId,
  action,
  summary = '',
  previousData = null,
  newData = null,
  adminId = null,
}) {
  try {
    await prisma.contentRevision.create({
      data: {
        entityType,
        entityId: String(entityId),
        action,
        summary,
        previousData,
        newData,
        adminId,
      },
    });
  } catch (error) {
    console.error('Failed to record content revision:', error.message);
  }
}
