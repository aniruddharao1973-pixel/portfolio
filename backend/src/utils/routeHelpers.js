import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { recordRevision } from './revision.js';

export const reorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        order: z.number().int().min(0),
      })
    )
    .min(1),
});

export const publishStatusSchema = z.object({
  status: z.enum(['DRAFT', 'PUBLISHED']),
});

export async function applyReorder(modelName, items, adminId = null) {
  await prisma.$transaction(
    items.map((item) =>
      prisma[modelName].update({
        where: { id: item.id },
        data: { order: item.order },
      })
    )
  );

  await recordRevision({
    entityType: modelName,
    entityId: 'batch-reorder',
    action: 'REORDER',
    summary: `Reordered ${items.length} ${modelName} items`,
    newData: items,
    adminId,
  });
}

export function shouldIncludeDrafts(req) {
  return Boolean(req.admin && (req.query.includeDrafts === 'true' || req.query.preview === 'true'));
}

export async function updateEntityPublishStatus(modelName, id, statusInput, adminId = null) {
  const { status } = publishStatusSchema.parse(statusInput);
  const existing = await prisma[modelName].findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    const err = new Error(`${modelName} record not found`);
    err.statusCode = 404;
    throw err;
  }

  const updated = await prisma[modelName].update({
    where: { id },
    data: { status },
  });

  await recordRevision({
    entityType: modelName,
    entityId: id,
    action: status === 'PUBLISHED' ? 'PUBLISH' : 'UNPUBLISH',
    summary: `${status === 'PUBLISHED' ? 'Published' : 'Unpublished'} ${modelName} record`,
    previousData: { status: existing.status },
    newData: { status: updated.status },
    adminId,
  });

  return updated;
}

export async function softDeleteEntity(modelName, id, adminId = null) {
  const existing = await prisma[modelName].findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    const err = new Error(`${modelName} record not found`);
    err.statusCode = 404;
    throw err;
  }

  await prisma[modelName].update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await recordRevision({
    entityType: modelName,
    entityId: id,
    action: 'DELETE',
    summary: `Soft-deleted ${modelName} record`,
    previousData: existing,
    adminId,
  });
}
