import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Search, Loader2, AlertCircle, Upload } from 'lucide-react';
import { adminApi, getApiError } from '../../services/api';

export function ResourceCrudPage({
  title,
  subtitle,
  resource,
  columns,
  fields,
  emptyItem,
  singular = 'Item',
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.list(resource);
      setItems(data || []);
    } catch (err) {
      setError(getApiError(err, `Failed to load ${title.toLowerCase()}.`));
    } finally {
      setLoading(false);
    }
  }, [resource, title]);

  useEffect(() => {
    load();
  }, [load]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const openNew = () => {
    setEditing('new');
    setForm(typeof emptyItem === 'function' ? emptyItem() : { ...emptyItem });
    setError('');
  };

  const openEdit = (item) => {
    const hydrated = { ...item };
    fields.forEach((f) => {
      if (f.type === 'lines' && Array.isArray(hydrated[f.name])) {
        hydrated[f.name] = hydrated[f.name].join('\n');
      }
    });
    setEditing(item._id);
    setForm(hydrated);
    setError('');
  };

  const handleImageUpload = async (fieldName, file) => {
    if (!file) return;
    setUploadingField(fieldName);
    setError('');
    try {
      const media = await adminApi.uploadMedia(file);
      setForm((prev) => ({ ...prev, [fieldName]: media.url }));
    } catch (err) {
      setError(getApiError(err, 'Image upload failed. Please use JPG, PNG, WebP, or SVG under 5 MB.'));
    } finally {
      setUploadingField('');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = { ...form };
      fields.forEach((f) => {
        if (f.type === 'lines') {
          payload[f.name] = String(payload[f.name] || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
        } else if (f.type === 'number') {
          payload[f.name] = payload[f.name] === '' || payload[f.name] == null ? null : Number(payload[f.name]);
        }
      });

      if (editing === 'new') {
        await adminApi.create(resource, payload);
        showToast(`${singular} created successfully.`);
      } else {
        await adminApi.update(resource, editing, payload);
        showToast(`${singular} updated successfully.`);
      }
      setEditing(null);
      load();
    } catch (err) {
      setError(getApiError(err, `Could not save ${singular.toLowerCase()}.`));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this ${singular.toLowerCase()}?`)) return;
    try {
      await adminApi.remove(resource, id);
      showToast(`${singular} deleted.`);
      load();
    } catch (err) {
      setError(getApiError(err, `Could not delete ${singular.toLowerCase()}.`));
    }
  };

  const filtered = items.filter((it) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return Object.values(it).some((v) => String(v ?? '').toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#062450]">{title}</h1>
          <p className="text-sm text-[#64748B]">{subtitle}</p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary">
          <Plus className="h-4 w-4" /> Add {singular}
        </button>
      </div>

      {toast && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
          {toast}
        </div>
      )}
      {error && !editing && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <div className="rounded-card border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] p-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}...`}
              className="input-field py-2 pl-9"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#64748B]">
            <Loader2 className="h-5 w-5 animate-spin text-[#0086D9]" /> Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#64748B]">
            No {title.toLowerCase()} found. Click “Add {singular}” to create one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  {columns.map((col) => (
                    <th key={col.key} className="px-5 py-3">{col.label}</th>
                  ))}
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((item) => (
                  <tr key={item._id} className="hover:bg-[#F4F7FB]/50">
                    {columns.map((col) => (
                      <td key={col.key} className="px-5 py-3.5 text-[#334155]">
                        {col.render ? col.render(item) : String(item[col.key] ?? '—')}
                      </td>
                    ))}
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#062450] hover:border-[#0086D9] hover:text-[#0086D9]"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item._id)}
                          className="rounded-lg border border-[#E2E8F0] p-1.5 text-red-600 hover:border-red-300 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h2 className="text-lg font-extrabold text-[#062450]">
                {editing === 'new' ? `Add ${singular}` : `Edit ${singular}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded p-1 text-[#64748B] hover:bg-[#F4F7FB]">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 space-y-4 overflow-y-auto p-6">
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              {fields.map((f) => (
                <div key={f.name}>
                  {f.type === 'checkbox' ? (
                    <label className="flex items-center gap-2.5 text-sm font-medium text-[#062450]">
                      <input
                        type="checkbox"
                        checked={Boolean(form[f.name])}
                        onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.checked }))}
                        className="rounded border-[#E2E8F0] text-[#0086D9]"
                      />
                      {f.label}
                    </label>
                  ) : (
                    <>
                      <label className="mb-1 block text-xs font-bold text-[#062450]">
                        {f.label} {f.required ? '*' : ''}
                      </label>
                      {f.type === 'textarea' || f.type === 'lines' ? (
                        <textarea
                          rows={f.rows || 3}
                          required={f.required}
                          placeholder={f.placeholder || ''}
                          value={form[f.name] ?? ''}
                          onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                          className="input-field"
                        />
                      ) : f.type === 'image' ? (
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              placeholder="/images/... or https://..."
                              value={form[f.name] ?? ''}
                              onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                              className="input-field flex-1"
                            />
                            <label className="btn-secondary cursor-pointer py-2 text-xs">
                              {uploadingField === f.name ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Upload className="h-3.5 w-3.5" />
                              )}
                              {uploadingField === f.name ? 'Uploading...' : 'Upload Image'}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                disabled={uploadingField === f.name}
                                onChange={(e) => {
                                  handleImageUpload(f.name, e.target.files?.[0]);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                          {form[f.name] && (
                            <img
                              src={form[f.name]}
                              alt="Preview"
                              className="h-28 w-44 rounded-lg border border-[#E2E8F0] object-cover"
                            />
                          )}
                        </div>
                      ) : f.type === 'select' ? (
                        <select
                          value={form[f.name] ?? ''}
                          onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                          className="input-field"
                        >
                          {(f.options || []).map((opt) => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={f.type || 'text'}
                          required={f.required}
                          placeholder={f.placeholder || ''}
                          value={form[f.name] ?? ''}
                          onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                          className="input-field"
                        />
                      )}
                      {f.hint && <p className="mt-1 text-[11px] text-[#64748B]">{f.hint}</p>}
                    </>
                  )}
                </div>
              ))}

              <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
