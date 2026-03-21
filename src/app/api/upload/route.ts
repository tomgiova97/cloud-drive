import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import AdmZip from 'adm-zip';
import { v4 as uuidv4 } from 'uuid';
import { initCleanupTask } from '@/lib/cleanup';
import { generatePassword } from '@/lib/utils';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
const DB_PATH = path.join(process.cwd(), 'metadata.json');

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const MAX_SIZE_BYTES = 3 * 1024 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const ttl = formData.get('ttl') as string;

    // Server-side size validation
    const totalSize = files.reduce((acc, f) => acc + f.size, 0);
    if (totalSize > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: "File too large" }, { status: 413 });
    }

    const password = generatePassword(20);
    const fileId = uuidv4();
    let finalFileName = '';

    if (files.length === 1 && !files[0].name.includes('/')) {
      finalFileName = `${fileId}-${files[0].name}`;
      const buffer = Buffer.from(await files[0].arrayBuffer());
      fs.writeFileSync(path.join(UPLOAD_DIR, finalFileName), buffer);
    } else {
      // Multiple files or Folders
      const zip = new AdmZip();
      for (const file of files) {
        const buffer = Buffer.from(await file.arrayBuffer());
        // 'file.name' contains path info when using webkitdirectory
        zip.addFile(file.name, buffer);
      }
      finalFileName = `${fileId}-bundle.zip`;
      zip.writeZip(path.join(UPLOAD_DIR, finalFileName));
    }

    const ttlMs = { '1h': 3600000, '1d': 86400000, '1m': 2592000000, '1y': 31536000000 }[ttl] || 3600000;

    const db = fs.existsSync(DB_PATH) ? JSON.parse(fs.readFileSync(DB_PATH, 'utf-8')) : {};
    db[password] = {
      path: finalFileName,
      name: files.length > 1 ? "Archive.zip" : files[0].name,
      size: files.length > 1 ? "Compressed Folder" : `${(files[0].size / 1024 / 1024).toFixed(2)} MB`,
      expiry: Date.now() + ttlMs
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(db));

    return NextResponse.json({ password });
  } catch (error) {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}