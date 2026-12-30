import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, ExternalLink, Loader2 } from 'lucide-react';
import { adminApi, getApiError } from '../../services/api';
import { RichTextEditor } from '../components/RichTextEditor';

const EMPTY = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  coverImage: '/images/seo-workspace.jpg',
  coverAlt: '',
  categoryId: '',
  author: 'SEO Editorial Team',
  readingTime: '5 min read',
  featured: false,
  popular: false,
  status: 'draft',
  seo: { metaTitle: '', metaDescription: '' },
};

export default function PostsManager() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([adminApi.list('posts'), adminApi.list('categories')]);
      setPosts(p || []);
      setCategories(c || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const openNew = () => {
    setForm({ ...EMPTY, categoryId: categories[0]?._id || '' });
    setEditing('new');
    setError('');
  };

  const openEdit = (post) => {
    setForm({
      ...EMPTY,
      ...post,
      categoryId: post.categoryId?._id || post.categoryId || '',
      seo: post.seo || { metaTitle: '', metaDescription: '' },
    });
    setEditing(post._id);
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing === 'new') {
        await adminApi.create('posts', form);
        showToast('Blog post created.');
      } else {
        await adminApi.update('posts', editing, form);
        showToast('Blog post updated.');
      }
      setEditing(null);
      load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog post permanently?')) return;
    try {
      await adminApi.remove('posts', id);
      showToast('Post deleted.');
      load();
    } catch (err) {
      setError(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#062450]">Blog Posts</h1>
          <p className="text-sm text-[#64748B]">Create, edit, draft, and publish SEO guides with TipTap.</p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary">
          <Plus className="h-4 w-4" /> Write New Post
        </button>
      </div>

      {toast && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">{toast}</div>}
      {error && !editing && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>}

      <div className="overflow-x-auto rounded-card border border-[#E2E8F0] bg-white">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-[#0086D9]" /></div>
        ) : (
          <table className="w-full min-w-[700px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {posts.map((p) => (
                <tr key={p._id} className="hover:bg-[#F4F7FB]/50">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#062450]">{p.title}</p>
                    <p className="text-xs text-[#64748B]">/{p.slug}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#334155]">{p.categoryId?.name || '—'}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      p.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#64748B]">
                    {p.publishedAt ? new Date(p.publishedAt).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {p.status === 'published' && (
                        <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#0086D9]" title="View Live">
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      <button type="button" onClick={() => openEdit(p)} className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#062450]">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => handleDelete(p._id)} className="rounded-lg border border-[#E2E8F0] p-1.5 text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h2 className="text-lg font-extrabold text-[#062450]">
                {editing === 'new' ? 'Create Blog Post' : 'Edit Blog Post'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded p-1 hover:bg-[#F4F7FB]">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="flex-1 space-y-4 overflow-y-auto p-6">
              {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{error}</div>}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062450]">Title *</label>
                  <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062450]">Slug (auto if blank)</label>
                  <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="input-field" />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#062450]">Excerpt *</label>
                <textarea required rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="input-field" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#062450]">Article Content (TipTap Rich Text)</label>
                <RichTextEditor value={form.content} onChange={(html) => setForm((p) => ({ ...p, content: html }))} />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062450]">Category</label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="input-field">
                    <option value="">Uncategorized</option>
                    {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062450]">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062450]">Reading Time</label>
                  <input value={form.readingTime} onChange={(e) => setForm({ ...form, readingTime: e.target.value })} className="input-field" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062450]">Cover Image URL</label>
                  <input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062450]">Author</label>
                  <input value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className="input-field" />
                </div>
              </div>

              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2 text-sm font-medium text-[#062450]">
                  <input type="checkbox" checked={Boolean(form.featured)} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                  Featured Article
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-[#062450]">
                  <input type="checkbox" checked={Boolean(form.popular)} onChange={(e) => setForm({ ...form, popular: e.target.checked })} />
                  Popular Guide
                </label>
              </div>

              <div className="grid gap-4 rounded-xl bg-[#F4F7FB] p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062450]">SEO Meta Title</label>
                  <input value={form.seo?.metaTitle || ''} onChange={(e) => setForm({ ...form, seo: { ...form.seo, metaTitle: e.target.value } })} className="input-field" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#062450]">SEO Meta Description</label>
                  <input value={form.seo?.metaDescription || ''} onChange={(e) => setForm({ ...form, seo: { ...form.seo, metaDescription: e.target.value } })} className="input-field" />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-[#E2E8F0] pt-4">
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {saving ? 'Saving...' : 'Save Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
