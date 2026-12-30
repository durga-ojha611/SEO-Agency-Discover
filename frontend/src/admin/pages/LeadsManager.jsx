import { useCallback, useEffect, useState } from 'react';
import { Search, Download, X, MessageSquarePlus, ExternalLink, Loader2 } from 'lucide-react';
import { adminApi, getApiError } from '../../services/api';

const STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'proposal_sent', label: 'Proposal Sent' },
  { value: 'won', label: 'Won' },
  { value: 'lost', label: 'Lost' },
];

const BADGE_CLASS = {
  new: 'bg-[#EBF5FC] text-[#0086D9]',
  contacted: 'bg-emerald-50 text-emerald-700',
  qualified: 'bg-orange-50 text-[#F77A09]',
  proposal_sent: 'bg-indigo-50 text-indigo-700',
  won: 'bg-green-100 text-green-800',
  lost: 'bg-slate-100 text-slate-600',
};

export default function LeadsManager() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.listLeads({
        status: statusFilter,
        search: search.trim() || undefined,
      });
      setLeads(data || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const openDetail = async (id) => {
    setDetailLoading(true);
    try {
      const data = await adminApi.getLead(id);
      setSelected(data);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await adminApi.updateLead(selected._id, { status: newStatus });
      setSelected(updated);
      load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!note.trim() || !selected) return;
    setSaving(true);
    try {
      const act = await adminApi.addLeadNote(selected._id, note.trim());
      setSelected((prev) => ({ ...prev, activities: [act, ...(prev.activities || [])] }));
      setNote('');
      load();
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#062450]">Leads & Enquiries</h1>
          <p className="text-sm text-[#64748B]">Track free SEO audit requests, consultations, and follow-up history.</p>
        </div>
        <a href={`${import.meta.env.VITE_API_URL || '/api'}/admin/leads/export`} className="btn-secondary">
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-card border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#E2E8F0] p-4">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, website..."
              className="input-field py-2 pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto py-2"
          >
            <option value="all">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-[#64748B]">
            <Loader2 className="h-5 w-5 animate-spin text-[#0086D9]" /> Loading leads...
          </div>
        ) : leads.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#64748B]">No enquiries found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Website</th>
                  <th className="px-4 py-3">Service / Plan</th>
                  <th className="px-4 py-3">Budget</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {leads.map((l) => (
                  <tr key={l._id} className="hover:bg-[#F4F7FB]/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#062450]">{l.name}</p>
                      <p className="text-xs text-[#64748B]">{l.email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#0086D9]">
                      {l.website ? (
                        <a href={l.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:underline">
                          {l.website.replace(/^https?:\/\//, '').slice(0, 28)}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#334155]">
                      {l.serviceName || '—'}
                      {l.planName && <span className="block font-semibold text-[#F77A09]">{l.planName} Plan</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#334155]">{l.budget || '—'}</td>
                    <td className="px-4 py-3 text-xs text-[#64748B]">
                      {new Date(l.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${BADGE_CLASS[l.status] || 'bg-slate-100 text-slate-600'}`}>
                        {l.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => openDetail(l._id)} className="text-xs font-bold text-[#0086D9] hover:underline">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lead Detail Drawer */}
      {(selected || detailLoading) && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-full w-full max-w-lg flex-col bg-white">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <h2 className="text-lg font-extrabold text-[#062450]">Lead Details</h2>
              <button type="button" onClick={() => setSelected(null)} className="rounded p-1 text-[#64748B] hover:bg-[#F4F7FB]">
                <X className="h-5 w-5" />
              </button>
            </div>

            {detailLoading || !selected ? (
              <div className="flex flex-1 items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-[#0086D9]" /></div>
            ) : (
              <div className="flex-1 space-y-5 overflow-y-auto p-6">
                <div>
                  <h3 className="text-xl font-bold text-[#062450]">{selected.name}</h3>
                  <p className="text-sm text-[#0086D9]">{selected.email}</p>
                  {selected.phone && <p className="text-xs text-[#64748B]">{selected.phone}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#062450]">Lead Status</label>
                  <select
                    value={selected.status}
                    disabled={saving}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="input-field"
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F4F7FB] p-4 text-xs">
                  <div>
                    <span className="text-[#64748B]">Type</span>
                    <p className="font-semibold capitalize text-[#062450]">{selected.type.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Budget</span>
                    <p className="font-semibold text-[#062450]">{selected.budget || '—'}</p>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Service</span>
                    <p className="font-semibold text-[#062450]">{selected.serviceName || '—'}</p>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Plan</span>
                    <p className="font-semibold text-[#062450]">{selected.planName || '—'}</p>
                  </div>
                  {selected.website && (
                    <div className="col-span-2">
                      <span className="text-[#64748B]">Website</span>
                      <a href={selected.website} target="_blank" rel="noreferrer" className="block font-semibold text-[#0086D9] hover:underline">
                        {selected.website}
                      </a>
                    </div>
                  )}
                </div>

                {selected.message && (
                  <div>
                    <p className="text-xs font-bold text-[#062450]">Message / Goals</p>
                    <p className="mt-1.5 rounded-lg border border-[#E2E8F0] bg-white p-3.5 text-sm leading-relaxed text-[#334155]">
                      {selected.message}
                    </p>
                  </div>
                )}

                <form onSubmit={handleAddNote} className="space-y-2 border-t border-[#E2E8F0] pt-4">
                  <label className="text-xs font-bold text-[#062450]">Add Internal Follow-Up Note</label>
                  <textarea
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Record call notes, next steps, or audit observations..."
                    className="input-field"
                  />
                  <button type="submit" disabled={saving || !note.trim()} className="btn-navy py-2 text-xs">
                    <MessageSquarePlus className="h-4 w-4" /> Save Note
                  </button>
                </form>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Activity History</p>
                  {(selected.activities || []).length === 0 ? (
                    <p className="text-xs text-[#64748B]">No notes or status changes logged yet.</p>
                  ) : (
                    selected.activities.map((a) => (
                      <div key={a._id} className="rounded-lg border border-[#E2E8F0] bg-[#F4F7FB] p-3 text-xs">
                        <p className="text-[#062450]">{a.note}</p>
                        <p className="mt-1 text-[10px] text-[#64748B]">
                          {a.actor} • {new Date(a.createdAt).toLocaleString('en-IN')}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
