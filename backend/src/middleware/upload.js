import multer from 'multer';
import path from 'path';
import { AppError } from './errorHandler.js';

const IMAGE_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'image/svg+xml',
]);

const DOCUMENT_MIME_TYPES = new Set(['application/pdf']);

const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg']);
const DOCUMENT_EXTENSIONS = new Set(['.pdf']);

function createUploadMiddleware({ allowedMimes, allowedExts, maxSizeBytes }) {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxSizeBytes,
      files: 1,
    },
    fileFilter(req, file, cb) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!allowedMimes.has(file.mimetype) || !allowedExts.has(ext)) {
        return cb(
          new AppError(
            `Unsupported file type (${file.mimetype}). Allowed extensions: ${Array.from(allowedExts).join(', ')}`,
            400
          )
        );
      }
      return cb(null, true);
    },
  });
}

export const uploadImage = createUploadMiddleware({
  allowedMimes: IMAGE_MIME_TYPES,
  allowedExts: IMAGE_EXTENSIONS,
  maxSizeBytes: 10 * 1024 * 1024,
});

export const uploadDocument = createUploadMiddleware({
  allowedMimes: DOCUMENT_MIME_TYPES,
  allowedExts: DOCUMENT_EXTENSIONS,
  maxSizeBytes: 15 * 1024 * 1024,
});

export const uploadMediaAsset = createUploadMiddleware({
  allowedMimes: new Set([...IMAGE_MIME_TYPES, ...DOCUMENT_MIME_TYPES]),
  allowedExts: new Set([...IMAGE_EXTENSIONS, ...DOCUMENT_EXTENSIONS]),
  maxSizeBytes: 15 * 1024 * 1024,
});
