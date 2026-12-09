import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { env } from './env.js';

const SUBDIR_MAP = {
  PROFILE: 'profile',
  BLOG: 'blog',
  HOBBY: 'hobbies',
  CERTIFICATE: 'certificates',
  DOCUMENT: 'documents',
  PROJECT: 'projects',
  GENERATED: 'generated',
  GENERAL: 'general',
  RESUME: 'resumes',
};

function sanitizeSubdir(category = 'GENERAL') {
  return SUBDIR_MAP[String(category).toUpperCase()] || 'general';
}

function buildSafeFilename(originalName) {
  const ext = path.extname(originalName).toLowerCase().replace(/[^a-z0-9.]/g, '');
  const base = path
    .basename(originalName, path.extname(originalName))
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48) || 'asset';
  const unique = crypto.randomBytes(6).toString('hex');
  return `${Date.now()}-${unique}-${base}${ext}`;
}

function resolveLocalSafePath(storageKey) {
  const normalized = storageKey.replace(/\\/g, '/').replace(/^\/+/, '');
  const targetPath = path.resolve(env.localUploadDir, normalized);
  const rootDir = path.resolve(env.localUploadDir);
  if (!targetPath.startsWith(rootDir + path.sep) && targetPath !== rootDir) {
    throw new Error('Invalid storage path');
  }
  return targetPath;
}

class LocalStorageAdapter {
  async saveFile({ buffer, originalName, category }) {
    const subdir = sanitizeSubdir(category);
    const fileName = buildSafeFilename(originalName);
    const storageKey = `${subdir}/${fileName}`;
    const fullPath = resolveLocalSafePath(storageKey);

    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);

    return {
      fileName,
      storageKey,
      url: `/uploads/${storageKey}`,
      driver: 'LOCAL',
    };
  }

  async deleteFile(storageKey) {
    if (!storageKey) return;
    const fullPath = resolveLocalSafePath(storageKey);
    try {
      await fs.unlink(fullPath);
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }
    }
  }

  async readFileStreamInfo(storageKey) {
    const fullPath = resolveLocalSafePath(storageKey);
    await fs.access(fullPath);
    return { fullPath };
  }
}

class AzureBlobStorageAdapter {
  constructor() {
    if (!env.azureStorageConnectionString) {
      throw new Error(
        'STORAGE_DRIVER=azure requires AZURE_STORAGE_CONNECTION_STRING to be configured.'
      );
    }
  }

  async saveFile() {
    throw new Error(
      'Azure Blob Storage adapter requires @azure/storage-blob package installation before enabling STORAGE_DRIVER=azure.'
    );
  }

  async deleteFile() {
    throw new Error(
      'Azure Blob Storage adapter requires @azure/storage-blob package installation before enabling STORAGE_DRIVER=azure.'
    );
  }

  async readFileStreamInfo() {
    throw new Error(
      'Azure Blob Storage adapter requires @azure/storage-blob package installation before enabling STORAGE_DRIVER=azure.'
    );
  }
}

export const storageService =
  env.storageDriver === 'azure' ? new AzureBlobStorageAdapter() : new LocalStorageAdapter();
