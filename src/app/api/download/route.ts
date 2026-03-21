import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
const DB_PATH = path.join(process.cwd(), 'metadata.json');

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pw = searchParams.get('pw');

  if (!pw || !fs.existsSync(DB_PATH)) return new Response("Not Found", { status: 404 });

  const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
  const fileData = db[pw];

  if (!fileData) return new Response("File Not Found", { status: 404 });

  const filePath = path.join(UPLOAD_DIR, fileData.path);
  if (!fs.existsSync(filePath)) return new Response("Physical file missing", { status: 404 });

  const fileBuffer = fs.readFileSync(filePath);

  return new NextResponse(fileBuffer, {
    headers: {
      'Content-Disposition': `attachment; filename="${fileData.name}"`,
      'Content-Type': 'application/octet-stream',
    },
  });
}