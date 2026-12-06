/**
 * Migration script: Supabase (REST + Storage) -> Firebase (Cloud Firestore + optional Firebase Storage)
 *
 * Prerequisites:
 *   1. Ensure backend/.env has SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 *   2. Save Firebase Service Account JSON at `backend/service-account.json`
 *      (or set GOOGLE_APPLICATION_CREDENTIALS).
 *
 * Run from `backend/`:
 *   node scripts/migrate-supabase-to-firestore.mjs
 *   node scripts/migrate-supabase-to-firestore.mjs --with-storage
 */

import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

const require = createRequire(import.meta.url);
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env');
  process.exit(1);
}

const defaultKeyPath = path.resolve(process.cwd(), 'service-account.json');
const credentialPath =
  process.env.GOOGLE_APPLICATION_CREDENTIALS || (fs.existsSync(defaultKeyPath) ? defaultKeyPath : null);

if (!credentialPath || !fs.existsSync(credentialPath)) {
  console.error(
    'Missing Firebase service account JSON.\n' +
      'Download it from Firebase Console -> Project Settings -> Service accounts -> Generate new private key\n' +
      `and save it to: ${defaultKeyPath}`
  );
  process.exit(1);
}

const serviceAccount = JSON.parse(fs.readFileSync(credentialPath, 'utf8'));
const projectId = serviceAccount.project_id || 'newspaper-portfolio-a2ed5';
const storageBucket = `${projectId}.firebasestorage.app`;

initializeApp({
  credential: cert(serviceAccount),
  projectId,
  storageBucket,
});

const db = getFirestore();
const supabase = createClient(supabaseUrl, supabaseKey);
const withStorage = process.argv.includes('--with-storage');

function toTimestamp(date) {
  return date ? Timestamp.fromDate(new Date(date)) : FieldValue.serverTimestamp();
}

async function fetchAll(tableName) {
  const { data, error } = await supabase.from(tableName).select('*');
  if (error) {
    throw new Error(`Failed reading Supabase table "${tableName}": ${error.message}`);
  }
  return data || [];
}

async function maybeCopyImageToFirebaseStorage(imageUrl, folder) {
  if (!withStorage || !imageUrl || imageUrl === 'mock') return imageUrl || 'mock';
  if (!imageUrl.includes(supabaseUrl)) return imageUrl;

  try {
    const res = await fetch(imageUrl);
    if (!res.ok) {
      console.warn(`  [warn] Could not download ${imageUrl} (${res.status}), keeping original URL.`);
      return imageUrl;
    }
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const buffer = Buffer.from(await res.arrayBuffer());
    const urlParts = imageUrl.split('/');
    const fileName = decodeURIComponent(urlParts[urlParts.length - 1] || `${Date.now()}.jpeg`);
    const destPath = `${folder}/${fileName}`;

    const bucket = getStorage().bucket();
    const file = bucket.file(destPath);
    const token = crypto.randomUUID();

    await file.save(buffer, {
      metadata: {
        contentType,
        metadata: { firebaseStorageDownloadTokens: token },
      },
    });

    return `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(destPath)}?alt=media&token=${token}`;
  } catch (err) {
    console.warn(`  [warn] Storage copy failed for ${imageUrl}: ${err.message}. Keeping original URL.`);
    return imageUrl;
  }
}

async function migrateCollection(collectionName, rows, transform) {
  let count = 0;
  for (const row of rows) {
    const { id, ...rest } = row;
    const docData = await transform(rest, id);
    await db.collection(collectionName).doc(String(id)).set(docData, { merge: true });
    count += 1;
  }
  console.log(`Migrated ${count} doc(s) -> ${collectionName}`);
}

async function main() {
  console.log(`Reading from Supabase (${supabaseUrl})...`);

  const [sketches, books, blogs, projects, messages, guestbook, settingsRows] = await Promise.all([
    fetchAll('Sketch'),
    fetchAll('Book'),
    fetchAll('BlogPost'),
    fetchAll('Project'),
    fetchAll('Message'),
    fetchAll('GuestbookEntry'),
    fetchAll('Settings'),
  ]);

  await migrateCollection('sketches', sketches, async (r) => ({
    title: r.title,
    category: r.category,
    description: r.description || '',
    medium: r.medium || '',
    year: r.year || '',
    imageUrl: await maybeCopyImageToFirebaseStorage(r.imageUrl, 'sketches'),
    purchaseUrl: r.purchaseUrl || '',
    createdAt: toTimestamp(r.createdAt),
    updatedAt: toTimestamp(r.updatedAt),
  }));

  await migrateCollection('books', books, async (r) => ({
    title: r.title,
    author: r.author,
    yearRead: r.yearRead,
    rating: r.rating,
    review: r.review,
    category: r.category,
    imageUrl: await maybeCopyImageToFirebaseStorage(r.imageUrl, 'books'),
    purchaseUrl: r.purchaseUrl || '',
    createdAt: toTimestamp(r.createdAt),
    updatedAt: toTimestamp(r.updatedAt),
  }));

  await migrateCollection('blogs', blogs, async (r) => ({
    title: r.title,
    tag: r.tag,
    excerpt: r.excerpt,
    content: r.content,
    dateStr: r.dateStr,
    createdAt: toTimestamp(r.createdAt),
    updatedAt: toTimestamp(r.updatedAt),
  }));

  await migrateCollection('projects', projects, async (r) => ({
    title: r.title,
    subtitle: r.subtitle,
    techStack: r.techStack,
    content: r.content,
    imageUrl: r.imageUrl || 'mock',
    liveUrl: r.liveUrl || '',
    githubUrl: r.githubUrl || '',
    createdAt: toTimestamp(r.createdAt),
    updatedAt: toTimestamp(r.updatedAt),
  }));

  await migrateCollection('messages', messages, async (r) => ({
    name: r.name,
    email: r.email,
    type: r.type,
    content: r.content,
    read: Boolean(r.read),
    createdAt: toTimestamp(r.createdAt),
  }));

  await migrateCollection('guestbook', guestbook, async (r) => ({
    name: r.name,
    message: r.message,
    createdAt: toTimestamp(r.createdAt),
  }));

  const globalSettings = settingsRows.find((s) => s.id === 'global') || settingsRows[0];
  if (globalSettings) {
    await db.collection('settings').doc('global').set(
      {
        id: 'global',
        instagram: globalSettings.instagram || '',
        auction: globalSettings.auction || '',
        linkedin: globalSettings.linkedin || '',
        github: globalSettings.github || '',
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    console.log('Migrated global settings -> settings/global');
  }

  console.log('Migration complete!');
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
