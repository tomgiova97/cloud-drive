import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'metadata.json');
const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pw = searchParams.get('pw');

  if (!fs.existsSync(DB_PATH)) return NextResponse.json({}, { status: 404 });

  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  const fileData = db[pw || ''];

  if (!fileData) return NextResponse.json({}, { status: 404 });

  // Check Expiry
  if (Date.now() > fileData.expiry) {
    // Optional: Delete immediately if expired
    delete db[pw!];
    fs.writeFileSync(DB_PATH, JSON.stringify(db));
    if (fs.existsSync(path.join(UPLOAD_DIR, fileData.path))) {
        fs.unlinkSync(path.join(UPLOAD_DIR, fileData.path));
    }
    return NextResponse.json({ error: "Expired" }, { status: 404 });
  }

  return NextResponse.json({
    name: fileData.name,
    size: fileData.size,
    type: fileData.path.endsWith('.zip') ? 'application/zip' : 'File',
    // In a real app, create a separate download route or serve static
    downloadUrl: `/api/download?pw=${pw}` 
  });
}