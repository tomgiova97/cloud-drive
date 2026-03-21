import cron, { ScheduledTask } from 'node-cron';
import fs from 'fs';
import path from 'path';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
const DB_PATH = path.join(process.cwd(), 'metadata.json');

let currentTask: ScheduledTask | null = null;

export function initCleanupTask() {
  if (currentTask) return;

  currentTask = cron.schedule('*/30 * * * *', () => {
    if (!fs.existsSync(DB_PATH)) return; // Don't stop yet, just wait for a file

    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    const keys = Object.keys(db);

    if (keys.length === 0) {
      console.log('Storage empty. Sleeping cleanup task.');
      stopTask();
      return;
    }

    const now = Date.now();
    let changed = false;

    keys.forEach((pw) => {
      if (now > db[pw].expiry) {
        const filePath = path.join(UPLOAD_DIR, db[pw].path);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        delete db[pw];
        changed = true;
        console.log(`Cleaned up expired file for PW: ${pw}`);
      }
    });

    if (changed) fs.writeFileSync(DB_PATH, JSON.stringify(db));
  });

  console.log('Spray Share Cleanup Service: ONLINE');
}

function stopTask() {
  if (currentTask) {
    currentTask.stop();
    currentTask = null;
  }
}