import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  Timestamp,
  type QueryConstraint,
} from 'firebase/firestore';
import { db } from './firebase';

function toIsoString(value: unknown): string {
  if (!value) return new Date().toISOString();
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function mapDoc<T extends object>(id: string, data: Record<string, unknown>): T & { id: string } {
  return {
    ...(data as T),
    id,
    createdAt: data.createdAt ? toIsoString(data.createdAt) : undefined,
    updatedAt: data.updatedAt ? toIsoString(data.updatedAt) : undefined,
  };
}

async function compressImageToJpeg(file: File, maxDimension = 1200, quality = 0.82): Promise<Blob> {
  if (!file.type.startsWith('image/')) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export async function uploadPortfolioImage(file: File, folder: 'sketches' | 'books'): Promise<string> {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

  if (!cloudName || !uploadPreset) {
    throw new Error(
      'Cloudinary is not configured yet. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to frontend/.env (or enter an /assets/... path or URL instead).'
    );
  }

  const isImage = file.type.startsWith('image/');
  const processedBlob = isImage ? await compressImageToJpeg(file) : file;
  const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '_');
  const uploadFile = new File([processedBlob], `${Date.now()}-${baseName}${isImage ? '.jpeg' : ''}`, {
    type: isImage ? 'image/jpeg' : file.type || 'application/octet-stream',
  });

  const body = new FormData();
  body.append('file', uploadFile);
  body.append('upload_preset', uploadPreset);
  body.append('folder', `marok-gazette/${folder}`);

  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
    method: 'POST',
    body,
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.secure_url) {
    const errMessage = result?.error?.message || `Cloudinary upload failed (${response.status})`;
    throw new Error(errMessage);
  }

  return result.secure_url as string;
}

async function paginatedCollection<T extends object>(
  collectionName: string,
  options: { limitCount?: number; cursorId?: string; filters?: QueryConstraint[] } = {}
): Promise<{ data: Array<T & { id: string }>; hasMore: boolean }> {
  const { limitCount, cursorId, filters = [] } = options;
  const constraints: QueryConstraint[] = [...filters, orderBy('createdAt', 'desc')];

  if (cursorId) {
    const cursorSnap = await getDoc(doc(db, collectionName, cursorId));
    if (cursorSnap.exists()) {
      constraints.push(startAfter(cursorSnap));
    }
  }

  if (limitCount) {
    constraints.push(limit(limitCount + 1));
  }

  const snap = await getDocs(query(collection(db, collectionName), ...constraints));
  const items = snap.docs.map((d) => mapDoc<T>(d.id, d.data()));

  if (limitCount && items.length > limitCount) {
    items.pop();
    return { data: items, hasMore: true };
  }

  return { data: items, hasMore: false };
}

// =======================
// SKETCHES
// =======================
export interface SketchRecord {
  id: string;
  title: string;
  category: string;
  description?: string;
  medium?: string;
  year?: string;
  imageUrl: string;
  purchaseUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export function fetchSketches(options?: { limitCount?: number; cursorId?: string }) {
  return paginatedCollection<SketchRecord>('sketches', options);
}

export async function createSketch(
  input: Omit<SketchRecord, 'id' | 'createdAt' | 'updatedAt' | 'imageUrl'> & { imageUrl?: string },
  imageFile?: File | null
): Promise<SketchRecord> {
  let imageUrl = input.imageUrl?.trim() || 'mock';
  if (imageFile) {
    imageUrl = await uploadPortfolioImage(imageFile, 'sketches');
  }
  const payload = {
    title: input.title,
    category: input.category,
    description: input.description || '',
    medium: input.medium || '',
    year: input.year || '',
    imageUrl,
    purchaseUrl: input.purchaseUrl || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'sketches'), payload);
  const created = await getDoc(docRef);
  return mapDoc<SketchRecord>(docRef.id, created.data() || payload);
}

export async function updateSketch(
  id: string,
  input: Partial<Omit<SketchRecord, 'id' | 'createdAt' | 'updatedAt'>>,
  imageFile?: File | null
): Promise<SketchRecord> {
  const docRef = doc(db, 'sketches', id);
  const updateData: Record<string, unknown> = {
    title: input.title,
    category: input.category,
    description: input.description || '',
    medium: input.medium || '',
    year: input.year || '',
    purchaseUrl: input.purchaseUrl || '',
    updatedAt: serverTimestamp(),
  };
  if (imageFile) {
    updateData.imageUrl = await uploadPortfolioImage(imageFile, 'sketches');
  } else if (input.imageUrl) {
    updateData.imageUrl = input.imageUrl;
  }
  await updateDoc(docRef, updateData);
  const updated = await getDoc(docRef);
  return mapDoc<SketchRecord>(id, updated.data() || updateData);
}

export async function deleteSketch(id: string) {
  await deleteDoc(doc(db, 'sketches', id));
}

// =======================
// BOOKS
// =======================
export interface BookRecord {
  id: string;
  title: string;
  author: string;
  yearRead: string;
  rating: string;
  review: string;
  category: 'fiction' | 'non-fiction' | 'philosophy' | 'tech';
  imageUrl: string;
  purchaseUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export function fetchBooks(options?: { limitCount?: number; cursorId?: string }) {
  return paginatedCollection<BookRecord>('books', options);
}

export async function createBook(
  input: Omit<BookRecord, 'id' | 'createdAt' | 'updatedAt' | 'imageUrl'> & { imageUrl?: string },
  imageFile?: File | null
): Promise<BookRecord> {
  let imageUrl = input.imageUrl?.trim() || 'mock';
  if (imageFile) {
    imageUrl = await uploadPortfolioImage(imageFile, 'books');
  }
  const payload = {
    title: input.title,
    author: input.author,
    yearRead: input.yearRead,
    rating: input.rating,
    review: input.review,
    category: input.category,
    imageUrl,
    purchaseUrl: input.purchaseUrl || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'books'), payload);
  const created = await getDoc(docRef);
  return mapDoc<BookRecord>(docRef.id, created.data() || payload);
}

export async function updateBook(
  id: string,
  input: Partial<Omit<BookRecord, 'id' | 'createdAt' | 'updatedAt'>>,
  imageFile?: File | null
): Promise<BookRecord> {
  const docRef = doc(db, 'books', id);
  const updateData: Record<string, unknown> = {
    title: input.title,
    author: input.author,
    yearRead: input.yearRead,
    rating: input.rating,
    review: input.review,
    category: input.category,
    purchaseUrl: input.purchaseUrl || '',
    updatedAt: serverTimestamp(),
  };
  if (imageFile) {
    updateData.imageUrl = await uploadPortfolioImage(imageFile, 'books');
  } else if (input.imageUrl) {
    updateData.imageUrl = input.imageUrl;
  }
  await updateDoc(docRef, updateData);
  const updated = await getDoc(docRef);
  return mapDoc<BookRecord>(id, updated.data() || updateData);
}

export async function deleteBook(id: string) {
  await deleteDoc(doc(db, 'books', id));
}

// =======================
// BLOGS
// =======================
export interface BlogRecord {
  id: string;
  title: string;
  tag: string;
  excerpt: string;
  content: string;
  dateStr: string;
  createdAt: string;
  updatedAt: string;
}

export function fetchBlogs(options?: { limitCount?: number; cursorId?: string; category?: string | null }) {
  const filters: QueryConstraint[] = [];
  if (options?.category) {
    filters.push(where('tag', '==', options.category));
  }
  return paginatedCollection<BlogRecord>('blogs', {
    limitCount: options?.limitCount,
    cursorId: options?.cursorId,
    filters,
  });
}

export async function createBlog(
  input: Omit<BlogRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<BlogRecord> {
  const payload = {
    title: input.title,
    tag: input.tag,
    excerpt: input.excerpt,
    content: input.content,
    dateStr: input.dateStr,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'blogs'), payload);
  const created = await getDoc(docRef);
  return mapDoc<BlogRecord>(docRef.id, created.data() || payload);
}

export async function updateBlog(
  id: string,
  input: Omit<BlogRecord, 'id' | 'createdAt' | 'updatedAt'>
): Promise<BlogRecord> {
  const docRef = doc(db, 'blogs', id);
  const updateData = {
    title: input.title,
    tag: input.tag,
    excerpt: input.excerpt,
    content: input.content,
    dateStr: input.dateStr,
    updatedAt: serverTimestamp(),
  };
  await updateDoc(docRef, updateData);
  const updated = await getDoc(docRef);
  return mapDoc<BlogRecord>(id, updated.data() || updateData);
}

export async function deleteBlog(id: string) {
  await deleteDoc(doc(db, 'blogs', id));
}

// =======================
// PROJECTS
// =======================
export interface ProjectRecord {
  id: string;
  title: string;
  subtitle: string;
  techStack: string;
  content: string;
  imageUrl: string;
  liveUrl?: string;
  githubUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export function fetchProjects() {
  return paginatedCollection<ProjectRecord>('projects');
}

export async function createProject(
  input: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt' | 'imageUrl'> & { imageUrl?: string }
): Promise<ProjectRecord> {
  const payload = {
    title: input.title,
    subtitle: input.subtitle,
    techStack: input.techStack,
    content: input.content,
    imageUrl: input.imageUrl || 'mock',
    liveUrl: input.liveUrl || '',
    githubUrl: input.githubUrl || '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'projects'), payload);
  const created = await getDoc(docRef);
  return mapDoc<ProjectRecord>(docRef.id, created.data() || payload);
}

export async function updateProject(
  id: string,
  input: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt' | 'imageUrl'> & { imageUrl?: string }
): Promise<ProjectRecord> {
  const docRef = doc(db, 'projects', id);
  const updateData: Record<string, unknown> = {
    title: input.title,
    subtitle: input.subtitle,
    techStack: input.techStack,
    content: input.content,
    liveUrl: input.liveUrl || '',
    githubUrl: input.githubUrl || '',
    updatedAt: serverTimestamp(),
  };
  if (input.imageUrl) {
    updateData.imageUrl = input.imageUrl;
  }
  await updateDoc(docRef, updateData);
  const updated = await getDoc(docRef);
  return mapDoc<ProjectRecord>(id, updated.data() || updateData);
}

export async function deleteProject(id: string) {
  await deleteDoc(doc(db, 'projects', id));
}

// =======================
// MESSAGES
// =======================
export interface MessageRecord {
  id: string;
  name: string;
  email: string;
  type: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export async function fetchMessages(): Promise<MessageRecord[]> {
  const snap = await getDocs(query(collection(db, 'messages'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => mapDoc<MessageRecord>(d.id, d.data()));
}

export async function createMessage(input: {
  name: string;
  email: string;
  type: string;
  content: string;
}): Promise<MessageRecord> {
  const payload = {
    name: input.name.trim(),
    email: input.email.trim(),
    type: input.type.trim() || 'General Inquiry',
    content: input.content.trim(),
    read: false,
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'messages'), payload);
  return {
    id: docRef.id,
    name: payload.name,
    email: payload.email,
    type: payload.type,
    content: payload.content,
    read: false,
    createdAt: new Date().toISOString(),
  };
}

export async function deleteMessage(id: string) {
  await deleteDoc(doc(db, 'messages', id));
}

// =======================
// GUESTBOOK
// =======================
export interface GuestbookRecord {
  id: string;
  name: string;
  message: string;
  createdAt: string;
}

export async function fetchGuestbook(): Promise<GuestbookRecord[]> {
  const snap = await getDocs(
    query(collection(db, 'guestbook'), orderBy('createdAt', 'desc'), limit(50))
  );
  return snap.docs.map((d) => mapDoc<GuestbookRecord>(d.id, d.data()));
}

export async function createGuestbookEntry(input: {
  name: string;
  message: string;
}): Promise<GuestbookRecord> {
  const payload = {
    name: input.name.trim(),
    message: input.message.trim(),
    createdAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, 'guestbook'), payload);
  return {
    id: docRef.id,
    name: payload.name,
    message: payload.message,
    createdAt: new Date().toISOString(),
  };
}

export async function deleteGuestbookEntry(id: string) {
  await deleteDoc(doc(db, 'guestbook', id));
}

// =======================
// SETTINGS
// =======================
export interface SettingsRecord {
  id?: string;
  instagram: string;
  auction?: string;
  linkedin: string;
  github: string;
}

export async function fetchSettings(): Promise<SettingsRecord | null> {
  const docSnap = await getDoc(doc(db, 'settings', 'global'));
  if (!docSnap.exists()) return null;
  return docSnap.data() as SettingsRecord;
}

export async function saveSettings(input: Partial<SettingsRecord>): Promise<SettingsRecord> {
  const docRef = doc(db, 'settings', 'global');
  const payload = {
    id: 'global',
    instagram: input.instagram || '',
    auction: input.auction || '',
    linkedin: input.linkedin || '',
    github: input.github || '',
    updatedAt: serverTimestamp(),
  };
  await setDoc(docRef, payload, { merge: true });
  return {
    id: 'global',
    instagram: payload.instagram,
    auction: payload.auction,
    linkedin: payload.linkedin,
    github: payload.github,
  };
}
