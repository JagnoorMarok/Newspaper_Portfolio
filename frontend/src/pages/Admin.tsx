import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import MDEditor from '@uiw/react-md-editor';
import {
  GoogleAuthProvider,
  EmailAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  reauthenticateWithCredential,
  sendEmailVerification,
  type User,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useSettings } from '../context/SettingsContext';
import {
  fetchSketches,
  createSketch,
  updateSketch,
  deleteSketch,
  fetchBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  fetchProjects,
  createProject,
  updateProject,
  deleteProject,
  fetchBooks,
  createBook,
  updateBook,
  deleteBook,
  fetchMessages,
  deleteMessage,
  fetchGuestbook,
  deleteGuestbookEntry,
  saveSettings,
  type SketchRecord,
  type BlogRecord,
  type ProjectRecord,
  type BookRecord,
  type MessageRecord,
  type GuestbookRecord,
} from '../lib/firestoreApi';

const ADMIN_EMAIL = 'jagnoormarok@gmail.com';

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<
    'sketches' | 'posts' | 'messages' | 'ledger' | 'links' | 'security' | 'books' | 'projects'
  >('sketches');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    setInfo('');

    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleSendVerification = async () => {
    if (!user) return;
    try {
      await sendEmailVerification(user);
      setInfo('Verification email sent. Please check your inbox and then sign out and back in.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not send verification email.';
      setError(msg.replace('Firebase: ', ''));
    }
  };

  if (!authReady) {
    return (
      <div className="container mx-auto px-8 min-h-[60vh] flex items-center justify-center font-mono text-xs uppercase tracking-widest text-[var(--muted)]">
        Verifying Editorial Credentials...
      </div>
    );
  }

  if (!user) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="container mx-auto px-8 min-h-[60vh] flex items-center justify-center py-12"
      >
        <div className="max-w-md w-full border-[3px] border-double border-[var(--rule)] p-8 bg-[var(--paper2)]">
          <h1 className="font-serif font-black text-3xl mb-2 text-center">Editor&apos;s Room</h1>
          <div className="text-[9px] tracking-[0.15em] uppercase text-[var(--muted)] text-center mb-8 border-b border-[var(--ghost)] pb-4">
            Firebase Authenticated Personnel Only
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="btn-action primary w-full py-3 mb-6"
          >
            {loading ? 'Connecting...' : 'Sign In with Google'}
          </button>

          <div className="flex items-center gap-3 mb-6">
            <div className="h-[1px] bg-[var(--ghost)] flex-1" />
            <span className="font-mono text-[9px] uppercase tracking-widest text-[var(--muted)]">
              Or Passphrase
            </span>
            <div className="h-[1px] bg-[var(--ghost)] flex-1" />
          </div>

          <form onSubmit={handleEmailLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] tracking-[0.15em] uppercase text-[var(--ink)]">
                Editorial Email
              </label>
              <input
                type="email"
                className="bg-[var(--paper)] border-b-2 border-[var(--ink)] p-2 font-mono text-sm outline-none focus:border-[var(--accent)] text-center w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-2 relative">
              <label className="text-[10px] tracking-[0.15em] uppercase text-[var(--ink)]">
                Passphrase
              </label>
              <div className="relative w-full">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="bg-[var(--paper)] border-b-2 border-[var(--ink)] p-2 font-mono outline-none focus:border-[var(--accent)] text-center tracking-widest w-full"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
                  title={showPassword ? 'Hide passphrase' : 'Show passphrase'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            {error && <div className="text-xs text-[var(--accent)] font-mono text-center">{error}</div>}
            <button type="submit" disabled={loading} className="btn-action mt-2 py-3">
              {loading ? 'Verifying...' : 'Unlock with Email'}
            </button>
          </form>
        </div>
      </motion.div>
    );
  }

  if (user.email !== ADMIN_EMAIL) {
    return (
      <div className="container mx-auto px-8 min-h-[60vh] flex items-center justify-center">
        <div className="max-w-md w-full border-[3px] border-double border-[var(--accent)] p-8 bg-[var(--paper2)] text-center">
          <h1 className="font-serif font-black text-2xl mb-3 text-[var(--accent)]">Access Restricted</h1>
          <p className="font-fell text-base text-[var(--muted)] mb-6">
            Signed in as <span className="font-mono text-xs text-[var(--ink)]">{user.email}</span>, which is not authorized for editorial access.
          </p>
          <button onClick={handleLogout} className="btn-action primary mx-auto">
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="container mx-auto px-8 max-w-5xl"
    >
      <div className="py-8 border-b-[3px] border-double border-[var(--ink)] flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="text-center md:text-left w-full">
          <h1 className="font-serif font-black text-4xl md:text-6xl lg:text-8xl tracking-[-0.03em] uppercase">
            Editor&apos;s Dashboard
          </h1>
          <div className="text-xs md:text-sm tracking-[0.2em] uppercase text-[var(--ink)] mt-4 border-y border-[var(--ghost)] py-2 font-mono flex flex-wrap justify-center md:justify-start items-center gap-4">
            <span>Manage your digital portfolio ({user.email})</span>
            <button onClick={handleLogout} className="btn-action text-[10px] ml-auto md:ml-0">
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {!user.emailVerified && (
        <div className="my-6 border-2 border-[var(--accent)] bg-[var(--paper2)] p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-xs text-[var(--accent)]">
            Your email is not marked verified yet. Firestore write rules require a verified admin email.
          </p>
          <button type="button" onClick={handleSendVerification} className="btn-action accent text-[10px]">
            Send Verification Email
          </button>
        </div>
      )}

      {info && (
        <div className="my-4 border border-[var(--rule)] bg-[var(--paper2)] p-3 font-mono text-xs text-[var(--ink)]">
          {info}
        </div>
      )}

      <div className="flex overflow-x-auto no-scrollbar border-b border-[var(--rule)] mb-8">
        {(['sketches', 'posts', 'projects', 'books', 'messages', 'ledger', 'links', 'security'] as const).map(
          (tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap bg-transparent border-none border-r border-[var(--ghost)] px-4 md:px-6 py-3 font-mono text-[9px] md:text-[10px] tracking-[0.15em] uppercase cursor-pointer transition-colors duration-150 first:border-l hover:bg-[var(--ink)] hover:text-[var(--paper)] ${
                activeTab === tab ? 'bg-[var(--ink)] text-[var(--paper)]' : 'text-[var(--muted)]'
              }`}
            >
              {tab}
            </button>
          )
        )}
      </div>

      <div className="mb-12">
        {activeTab === 'sketches' && <ManageSketches />}
        {activeTab === 'posts' && <ManagePosts />}
        {activeTab === 'projects' && <ManageProjects />}
        {activeTab === 'books' && <ManageBooks />}
        {activeTab === 'messages' && <ManageMessages />}
        {activeTab === 'ledger' && <ManageLedger />}
        {activeTab === 'links' && <ManageLinks />}
        {activeTab === 'security' && <ManageSecurity user={user} />}
      </div>
    </motion.div>
  );
}

function ManageSketches() {
  const [sketches, setSketches] = useState<SketchRecord[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    medium: '',
    year: '',
    imageUrl: '',
    purchaseUrl: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    fetchSketches()
      .then((res) => setSketches(res.data || []))
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrMsg('');

    try {
      if (editingId) {
        const saved = await updateSketch(editingId, formData, imageFile);
        setSketches(sketches.map((s) => (s.id === editingId ? saved : s)));
      } else {
        const saved = await createSketch(formData, imageFile);
        setSketches([saved, ...sketches]);
      }
      setIsAdding(false);
      setEditingId(null);
      setFormData({
        title: '',
        category: '',
        description: '',
        medium: '',
        year: '',
        imageUrl: '',
        purchaseUrl: '',
      });
      setImageFile(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save sketch.';
      setErrMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (sketch: SketchRecord) => {
    setFormData({
      title: sketch.title || '',
      category: sketch.category || '',
      description: sketch.description || '',
      medium: sketch.medium || '',
      year: sketch.year || '',
      imageUrl: sketch.imageUrl || '',
      purchaseUrl: sketch.purchaseUrl || '',
    });
    setEditingId(sketch.id);
    setIsAdding(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this sketch?')) return;
    await deleteSketch(id);
    setSketches(sketches.filter((s) => s.id !== id));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="font-serif font-bold text-2xl mb-1">Sketches Archive</h2>
          <p className="font-fell text-[var(--muted)]">Upload and manage your pencil works.</p>
        </div>
        {!isAdding && (
          <button
            onClick={() => {
              setFormData({
                title: '',
                category: '',
                description: '',
                medium: '',
                year: '',
                imageUrl: '',
                purchaseUrl: '',
              });
              setEditingId(null);
              setImageFile(null);
              setErrMsg('');
              setIsAdding(true);
            }}
            className="btn-action primary"
          >
            Add New Sketch
          </button>
        )}
      </div>

      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 border-[3px] border-double border-[var(--rule)] p-6 bg-[var(--paper2)] grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Title*</label>
            <input
              required
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Category*</label>
            <select
              required
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="" disabled>
                Select category...
              </option>
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
              <option value="figure">Figure</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Medium</label>
            <input
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              placeholder="Graphite on Paper"
              value={formData.medium}
              onChange={(e) => setFormData({ ...formData, medium: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Year</label>
            <input
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              placeholder="2025"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Upload Image (Cloudinary)</label>
            <input
              type="file"
              accept="image/*"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) setImageFile(e.target.files[0]);
              }}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Or Image Path / URL</label>
            <input
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              placeholder="/assets/sketches/... or https://... (defaults to mock)"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-[10px] tracking-[0.15em] uppercase">Purchase / Enquiry URL</label>
            <input
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.purchaseUrl}
              onChange={(e) => setFormData({ ...formData, purchaseUrl: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-[10px] tracking-[0.15em] uppercase">Description</label>
            <textarea
              className="bg-[var(--paper)] border border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none min-h-[80px]"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          {errMsg && <div className="md:col-span-2 text-xs font-mono text-[var(--accent)]">{errMsg}</div>}
          <div className="md:col-span-2 flex gap-4 mt-2">
            <button type="submit" disabled={saving} className="btn-action primary px-8">
              {saving ? 'Saving...' : editingId ? 'Update Sketch' : 'Save Sketch'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
                setImageFile(null);
              }}
              className="btn-action"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {sketches.length === 0 && !isAdding ? (
        <div className="border border-[var(--rule)] p-8 text-center bg-[var(--paper2)]">
          <p className="font-mono text-sm mb-4">No sketches found in Firestore.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sketches.map((s) => (
            <div
              key={s.id}
              className="border border-[var(--ghost)] p-4 flex justify-between items-center bg-[var(--paper2)]"
            >
              <div>
                <span className="font-serif font-bold block">{s.title}</span>
                <span className="text-[9px] font-mono text-[var(--muted)] uppercase">{s.category}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(s)} className="btn-action text-[10px]">
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="btn-action text-[10px] text-[var(--accent)] border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--paper)]"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ManagePosts() {
  const [posts, setPosts] = useState<BlogRecord[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ title: '', tag: '', excerpt: '', content: '', dateStr: '' });

  useEffect(() => {
    fetchBlogs()
      .then((res) => setPosts(res.data || []))
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const savedPost = await updateBlog(editingId, formData);
      setPosts(posts.map((p) => (p.id === editingId ? savedPost : p)));
    } else {
      const savedPost = await createBlog(formData);
      setPosts([savedPost, ...posts]);
    }
    setIsAdding(false);
    setEditingId(null);
    setFormData({ title: '', tag: '', excerpt: '', content: '', dateStr: '' });
  };

  const handleEdit = (post: BlogRecord) => {
    setFormData({
      title: post.title || '',
      tag: post.tag || '',
      excerpt: post.excerpt || '',
      content: post.content || '',
      dateStr: post.dateStr || '',
    });
    setEditingId(post.id);
    setIsAdding(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    await deleteBlog(id);
    setPosts(posts.filter((p) => p.id !== id));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="font-serif font-bold text-2xl mb-1">Bulletin Posts</h2>
          <p className="font-fell text-[var(--muted)]">Write and edit your thoughts and articles.</p>
        </div>
        {!isAdding && (
          <button
            onClick={() => {
              setFormData({ title: '', tag: '', excerpt: '', content: '', dateStr: '' });
              setEditingId(null);
              setIsAdding(true);
            }}
            className="btn-action primary"
          >
            Draft New Post
          </button>
        )}
      </div>

      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 border-[3px] border-double border-[var(--rule)] p-6 bg-[var(--paper2)] flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Title*</label>
            <input
              required
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] tracking-[0.15em] uppercase">Tag*</label>
              <select
                required
                className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
                value={formData.tag}
                onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
              >
                <option value="" disabled>
                  Select a tag...
                </option>
                <option value="Technology">Technology</option>
                <option value="Art">Art</option>
                <option value="Reflection">Reflection</option>
                <option value="Academy">Academy</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] tracking-[0.15em] uppercase">Date String*</label>
              <input
                required
                type="text"
                className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none placeholder:text-[var(--ghost)]"
                placeholder="e.g. October 15, 2024"
                value={formData.dateStr}
                onChange={(e) => setFormData({ ...formData, dateStr: e.target.value })}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Excerpt*</label>
            <textarea
              required
              className="bg-[var(--paper)] border border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none min-h-[60px]"
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">
              Full Content* (Markdown &amp; HTML allowed)
            </label>
            <div data-color-mode="dark" className="border border-[var(--ghost)] focus-within:border-[var(--accent)]">
              <MDEditor
                value={formData.content}
                onChange={(val) => setFormData({ ...formData, content: val || '' })}
                height={400}
                className="bg-[var(--paper)] font-mono"
              />
            </div>
          </div>
          <div className="flex gap-4 mt-2">
            <button type="submit" className="btn-action primary px-8">
              {editingId ? 'Update Post' : 'Publish Post'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
              }}
              className="btn-action"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {posts.length === 0 && !isAdding ? (
        <div className="border border-[var(--rule)] p-8 text-center bg-[var(--paper2)]">
          <p className="font-mono text-sm mb-4">No posts found in Firestore.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {posts.map((p) => (
            <div
              key={p.id}
              className="border border-[var(--ghost)] p-4 flex justify-between items-center bg-[var(--paper2)]"
            >
              <div>
                <span className="font-serif font-bold block">{p.title}</span>
                <span className="text-[9px] font-mono text-[var(--muted)]">{p.dateStr}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(p)} className="btn-action text-[10px]">
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="btn-action text-[10px] text-[var(--accent)] border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--paper)]"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ManageMessages() {
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages()
      .then((data) => {
        setMessages(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    await deleteMessage(id);
    setMessages(messages.filter((m) => m.id !== id));
  };

  return (
    <div>
      <h2 className="font-serif font-bold text-2xl mb-4">Incoming Dispatches</h2>
      <p className="font-fell text-[var(--muted)] mb-6">Messages sent from the Contact page.</p>

      {loading ? (
        <div className="font-mono text-sm text-[var(--muted)]">Loading messages...</div>
      ) : messages.length === 0 ? (
        <div className="border border-[var(--rule)] p-8 text-center bg-[var(--paper2)]">
          <p className="font-mono text-sm">The inbox is currently empty.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {messages.map((msg) => (
            <div key={msg.id} className="border border-[var(--ghost)] p-4 bg-[var(--paper2)]">
              <div className="flex justify-between items-center mb-2 pb-2 border-b border-[var(--ghost)]">
                <span className="font-serif font-bold">{msg.name}</span>
                <span className="text-[9px] font-mono text-[var(--muted)] tracking-widest">
                  {new Date(msg.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-start mb-3">
                <div className="text-xs font-mono text-[var(--accent)]">
                  {msg.email} &middot; {msg.type}
                </div>
                <button
                  onClick={() => handleDelete(msg.id)}
                  className="btn-action text-[10px] text-[var(--accent)] border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--paper)] py-1 px-3"
                >
                  Delete
                </button>
              </div>
              <p className="font-fell text-sm leading-[1.5] whitespace-pre-wrap">{msg.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ManageLinks() {
  const { settings, loading, refreshSettings } = useSettings();
  const [formData, setFormData] = useState({
    instagram: settings.instagram || '',
    linkedin: settings.linkedin || '',
    github: settings.github || '',
  });
  const [status, setStatus] = useState('');

  useEffect(() => {
    setFormData({
      instagram: settings.instagram || '',
      linkedin: settings.linkedin || '',
      github: settings.github || '',
    });
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Saving...');

    try {
      await saveSettings(formData);
      await refreshSettings();
      setStatus('Settings updated successfully.');
      setTimeout(() => setStatus(''), 3000);
    } catch {
      setStatus('Error updating settings.');
    }
  };

  return (
    <div>
      <h2 className="font-serif font-bold text-2xl mb-4">External Links</h2>
      <p className="font-fell text-[var(--muted)] mb-6">Manage the URLs displayed on your Contact page.</p>

      {loading ? (
        <div className="font-mono text-sm text-[var(--muted)]">Loading settings...</div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="border-[3px] border-double border-[var(--rule)] p-6 bg-[var(--paper2)] max-w-lg"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] tracking-[0.15em] uppercase">Instagram URL</label>
              <input
                type="url"
                className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
                value={formData.instagram}
                onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                placeholder="https://instagram.com/..."
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] tracking-[0.15em] uppercase">LinkedIn URL</label>
              <input
                type="url"
                className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
                value={formData.linkedin}
                onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                placeholder="https://linkedin.com/in/..."
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] tracking-[0.15em] uppercase">GitHub URL</label>
              <input
                type="url"
                className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
                value={formData.github}
                onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                placeholder="https://github.com/..."
              />
            </div>

            <div className="flex items-center gap-4 mt-2">
              <button type="submit" className="btn-action primary px-8">
                Save Changes
              </button>
              {status && <span className="text-[10px] tracking-widest font-mono text-[var(--accent)]">{status}</span>}
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

function ManageSecurity({ user }: { user: User }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const hasPasswordProvider = user.providerData.some((p) => p.providerId === 'password');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.email) return;
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      setMessage('Firebase password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update password.';
      setError(msg.replace('Firebase: ', ''));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="font-serif font-bold text-2xl mb-4">Security Settings</h2>
      <p className="font-fell text-[var(--muted)] mb-6">
        Authentication is managed by Firebase Auth ({user.email}).
      </p>

      {!hasPasswordProvider ? (
        <div className="border border-[var(--rule)] p-6 bg-[var(--paper2)] max-w-md font-mono text-xs text-[var(--muted)]">
          You are currently signed in via a federated provider (such as Google). Password changes are managed through your Google account.
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-[0.15em] uppercase text-[var(--ink)]">
              Current Passphrase
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="bg-[var(--paper)] border-b-2 border-[var(--ink)] p-2 font-mono outline-none focus:border-[var(--accent)]"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-[10px] tracking-[0.15em] uppercase text-[var(--ink)]">
              New Passphrase
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="bg-[var(--paper)] border-b-2 border-[var(--ink)] p-2 font-mono outline-none focus:border-[var(--accent)]"
              minLength={6}
              required
            />
          </div>

          {error && <div className="text-xs text-[var(--accent)] font-mono">{error}</div>}
          {message && <div className="text-xs text-[var(--ink)] font-mono">{message}</div>}

          <button type="submit" disabled={loading} className="btn-action primary mt-4 py-3">
            {loading ? 'Updating...' : 'Change Passphrase'}
          </button>
        </form>
      )}
    </div>
  );
}

function ManageLedger() {
  const [entries, setEntries] = useState<GuestbookRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGuestbook()
      .then((data) => {
        setEntries(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this ledger entry?')) return;
    await deleteGuestbookEntry(id);
    setEntries(entries.filter((e) => e.id !== id));
  };

  return (
    <div>
      <h2 className="font-serif font-bold text-2xl mb-4">The Public Ledger</h2>
      <p className="font-fell text-[var(--muted)] mb-6">Manage entries submitted to the Guestbook.</p>

      {loading ? (
        <div className="font-mono text-sm text-[var(--muted)]">Loading ledger...</div>
      ) : entries.length === 0 ? (
        <div className="border border-[var(--rule)] p-8 text-center bg-[var(--paper2)]">
          <p className="font-mono text-sm">The ledger is currently empty.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {entries.map((entry) => (
            <div key={entry.id} className="border border-[var(--ghost)] p-4 bg-[var(--paper2)]">
              <div className="flex justify-between items-center mb-2 pb-2 border-b border-[var(--ghost)]">
                <span className="font-serif font-bold">{entry.name}</span>
                <div className="flex items-center gap-4">
                  <span className="text-[9px] font-mono text-[var(--muted)] tracking-widest">
                    {new Date(entry.createdAt).toLocaleString()}
                  </span>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="btn-action text-[10px] text-[var(--accent)] border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--paper)] py-1 px-3"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="font-fell text-sm leading-[1.5] whitespace-pre-wrap">{entry.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ManageBooks() {
  const [books, setBooks] = useState<BookRecord[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    category: '' as BookRecord['category'] | '',
    rating: '',
    yearRead: '',
    description: '',
    imageUrl: '',
    purchaseUrl: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    fetchBooks()
      .then((res) => setBooks(res.data || []))
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category) return;
    setSaving(true);
    setErrMsg('');

    try {
      const payload = {
        title: formData.title,
        author: formData.author,
        category: formData.category as BookRecord['category'],
        rating: formData.rating,
        yearRead: formData.yearRead,
        review: formData.description,
        imageUrl: formData.imageUrl,
        purchaseUrl: formData.purchaseUrl,
      };
      if (editingId) {
        const saved = await updateBook(editingId, payload, imageFile);
        setBooks(books.map((b) => (b.id === editingId ? saved : b)));
      } else {
        const saved = await createBook(payload, imageFile);
        setBooks([saved, ...books]);
      }
      setIsAdding(false);
      setEditingId(null);
      setFormData({
        title: '',
        author: '',
        category: '',
        rating: '',
        yearRead: '',
        description: '',
        imageUrl: '',
        purchaseUrl: '',
      });
      setImageFile(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save book.';
      setErrMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (book: BookRecord) => {
    setFormData({
      title: book.title || '',
      author: book.author || '',
      category: book.category || '',
      rating: book.rating || '',
      yearRead: book.yearRead || '',
      description: book.review || '',
      imageUrl: book.imageUrl || '',
      purchaseUrl: book.purchaseUrl || '',
    });
    setEditingId(book.id);
    setIsAdding(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    await deleteBook(id);
    setBooks(books.filter((b) => b.id !== id));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="font-serif font-bold text-2xl mb-1">Library Catalog</h2>
          <p className="font-fell text-[var(--muted)]">Upload and manage your readings.</p>
        </div>
        {!isAdding && (
          <button
            onClick={() => {
              setFormData({
                title: '',
                author: '',
                category: '',
                rating: '',
                yearRead: '',
                description: '',
                imageUrl: '',
                purchaseUrl: '',
              });
              setEditingId(null);
              setImageFile(null);
              setErrMsg('');
              setIsAdding(true);
            }}
            className="btn-action primary"
          >
            Add New Book
          </button>
        )}
      </div>

      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 border-[3px] border-double border-[var(--rule)] p-6 bg-[var(--paper2)] grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-[10px] tracking-[0.15em] uppercase">Title*</label>
            <input
              required
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Author*</label>
            <input
              required
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Category*</label>
            <select
              required
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as BookRecord['category'] })}
            >
              <option value="" disabled>
                Select category...
              </option>
              <option value="tech">Tech</option>
              <option value="philosophy">Philosophy</option>
              <option value="fiction">Fiction</option>
              <option value="non-fiction">Non-Fiction</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Year Read*</label>
            <input
              required
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.yearRead}
              onChange={(e) => setFormData({ ...formData, yearRead: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Rating* (e.g. 5/5)</label>
            <input
              required
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.rating}
              onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Upload Cover (Cloudinary)</label>
            <input
              type="file"
              accept="image/*"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) setImageFile(e.target.files[0]);
              }}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Or Cover Path / URL</label>
            <input
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              placeholder="/assets/books/... or https://... (defaults to mock)"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-[10px] tracking-[0.15em] uppercase">Purchase URL (Optional)</label>
            <input
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.purchaseUrl}
              onChange={(e) => setFormData({ ...formData, purchaseUrl: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1 md:col-span-2">
            <label className="text-[10px] tracking-[0.15em] uppercase">Editorial Review*</label>
            <textarea
              required
              className="bg-[var(--paper)] border border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none min-h-[120px]"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          {errMsg && <div className="md:col-span-2 text-xs font-mono text-[var(--accent)]">{errMsg}</div>}
          <div className="md:col-span-2 flex gap-4 mt-2">
            <button type="submit" disabled={saving} className="btn-action primary px-8">
              {saving ? 'Saving...' : editingId ? 'Update Book' : 'Save Book'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
                setImageFile(null);
              }}
              className="btn-action"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {books.length === 0 && !isAdding ? (
        <div className="border border-[var(--rule)] p-8 text-center bg-[var(--paper2)]">
          <p className="font-mono text-sm mb-4">No books found in Firestore.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {books.map((b) => (
            <div
              key={b.id}
              className="border border-[var(--ghost)] p-4 flex justify-between items-center bg-[var(--paper2)]"
            >
              <div>
                <span className="font-serif font-bold block">{b.title}</span>
                <span className="text-[9px] font-mono text-[var(--muted)]">
                  {b.author} &middot; {b.category}
                </span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(b)} className="btn-action text-[10px]">
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(b.id)}
                  className="btn-action text-[10px] text-[var(--accent)] border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--paper)]"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ManageProjects() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    techStack: '',
    content: '',
    liveUrl: '',
    githubUrl: '',
  });

  useEffect(() => {
    fetchProjects()
      .then((res) => setProjects(res.data || []))
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      const savedProject = await updateProject(editingId, formData);
      setProjects(projects.map((p) => (p.id === editingId ? savedProject : p)));
    } else {
      const savedProject = await createProject(formData);
      setProjects([savedProject, ...projects]);
    }
    setIsAdding(false);
    setEditingId(null);
    setFormData({ title: '', subtitle: '', techStack: '', content: '', liveUrl: '', githubUrl: '' });
  };

  const handleEdit = (project: ProjectRecord) => {
    setFormData({
      title: project.title || '',
      subtitle: project.subtitle || '',
      techStack: project.techStack || '',
      content: project.content || '',
      liveUrl: project.liveUrl || '',
      githubUrl: project.githubUrl || '',
    });
    setEditingId(project.id);
    setIsAdding(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    await deleteProject(id);
    setProjects(projects.filter((p) => p.id !== id));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="font-serif font-bold text-2xl mb-1">Press Room (Projects)</h2>
          <p className="font-fell text-[var(--muted)]">Manage the headlines and featured projects.</p>
        </div>
        {!isAdding && (
          <button
            onClick={() => {
              setFormData({ title: '', subtitle: '', techStack: '', content: '', liveUrl: '', githubUrl: '' });
              setEditingId(null);
              setIsAdding(true);
            }}
            className="btn-action primary"
          >
            Publish Project
          </button>
        )}
      </div>

      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 border-[3px] border-double border-[var(--rule)] p-6 bg-[var(--paper2)] grid grid-cols-1 gap-4"
        >
          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Headline / Title*</label>
            <input
              required
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Subtitle / Lede*</label>
            <input
              required
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Tech Stack*</label>
            <input
              required
              type="text"
              className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
              placeholder="React, Node, Next.js..."
              value={formData.techStack}
              onChange={(e) => setFormData({ ...formData, techStack: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] tracking-[0.15em] uppercase">Live URL</label>
              <input
                type="text"
                className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
                value={formData.liveUrl}
                onChange={(e) => setFormData({ ...formData, liveUrl: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] tracking-[0.15em] uppercase">GitHub URL</label>
              <input
                type="text"
                className="bg-[var(--paper)] border-b border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none"
                value={formData.githubUrl}
                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] tracking-[0.15em] uppercase">Full Story / Content*</label>
            <textarea
              required
              className="bg-[var(--paper)] border border-[var(--ghost)] p-2 font-mono text-sm focus:border-[var(--accent)] outline-none min-h-[150px]"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            />
          </div>

          <div className="flex gap-4 mt-2">
            <button type="submit" className="btn-action primary px-8">
              {editingId ? 'Update Project' : 'Publish Project'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
              }}
              className="btn-action"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {projects.length === 0 && !isAdding ? (
        <div className="border border-[var(--rule)] p-8 text-center bg-[var(--paper2)]">
          <p className="font-mono text-sm mb-4">No projects found in Firestore.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              className="border border-[var(--ghost)] p-4 flex justify-between items-center bg-[var(--paper2)]"
            >
              <div>
                <span className="font-serif font-bold block">{p.title}</span>
                <span className="text-[9px] font-mono text-[var(--muted)]">{p.techStack}</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(p)} className="btn-action text-[10px]">
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="btn-action text-[10px] text-[var(--accent)] border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--paper)]"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
