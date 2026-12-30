import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FileText,
  Briefcase,
  FolderKanban,
  Plus,
  ArrowRight,
  Settings,
  CreditCard,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { adminApi } from '../../services/api';
import { LoadingState } from '../../components/common/LoadingState';

const STATUS_BADGE = {
  new: 'bg-[#EBF5FC] text-[#0086D9]',
  contacted: 'bg-emerald-50 text-emerald-700',
  qualified: 'bg-orange-50 text-[#F77A09]',
  proposal_sent: 'bg-indigo-50 text-indigo-700',
  won: 'bg-green-100 text-green-800',
  lost: 'bg-slate-100 text-slate-600',
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .dashboard()
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState label="Loading dashboard metrics..." />;

  const counts = data?.counts || {};
  const stats = [
    { label: 'Total Leads', value: counts.totalLeads ?? 0, sub: `${counts.newLeads ?? 0} new`, icon: Users, bg: 'bg-[#EBF5FC]', color: 'text-[#0086D9]' },
    { label: 'Published Posts', value: counts.publishedPosts ?? 0, sub: `${counts.draftPosts ?? 0} drafts`, icon: FileText, bg: 'bg-indigo-50', color: 'text-indigo-600' },
    { label: 'Active Services', value: counts.activeServices ?? 0, sub: 'live on site', icon: Briefcase, bg: 'bg-emerald-50', color: 'text-emerald-600' },
    { label: 'Case Studies', value: counts.caseStudies ?? 0, sub: `${counts.testimonials ?? 0} testimonials`, icon: FolderKanban, bg: 'bg-orange-50', color: 'text-[#F77A09]' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#062450] sm:text-3xl">Dashboard</h1>
          <p className="text-sm text-[#64748B]">Live overview of your website content and enquiries from MongoDB.</p>
        </div>
        <Link to="/admin/posts" className="btn-primary">
          <Plus className="h-4 w-4" /> Add New Post
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="flex items-center gap-4 rounded-card border border-[#E2E8F0] bg-white p-5">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${s.bg} ${s.color}`}>
                <Icon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-xs font-semibold text-[#64748B]">{s.label}</p>
                <p className="text-2xl font-extrabold text-[#062450]">{s.value}</p>
                <p className="text-[11px] font-medium text-[#0086D9]">{s.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Leads Table */}
        <div className="rounded-card border border-[#E2E8F0] bg-white lg:col-span-8">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <h2 className="text-base font-bold text-[#062450]">Recent Leads</h2>
            <Link to="/admin/leads" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0086D9] hover:underline">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F4F7FB] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Budget</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {(data?.recentLeads || []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-[#64748B]">
                      No enquiries submitted yet.
                    </td>
                  </tr>
                ) : (
                  data.recentLeads.map((l) => (
                    <tr key={l._id} className="hover:bg-[#F4F7FB]/50">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-[#062450]">{l.name}</p>
                        <p className="text-xs text-[#64748B]">{l.email}</p>
                      </td>
                      <td className="px-5 py-3 text-xs text-[#334155]">{l.serviceName || l.planName || l.type.replace('_', ' ')}</td>
                      <td className="px-5 py-3 text-xs text-[#334155]">{l.budget || '—'}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${STATUS_BADGE[l.status] || 'bg-slate-100 text-slate-600'}`}>
                          {l.status.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Leads Chart & Quick Actions */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-card border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-base font-bold text-[#062450]">Leads by Status</h2>
            <div className="mt-4 h-44 w-full">
              {(data?.leadsByStatus || []).length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.leadsByStatus}>
                    <XAxis dataKey="status" tick={{ fontSize: 10, fill: '#64748B' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748B' }} width={24} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0086D9" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[#64748B]">
                  No lead data yet.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-card border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-base font-bold text-[#062450]">Quick Actions</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link to="/admin/services" className="flex flex-col items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F7FB] p-3.5 text-center text-xs font-semibold text-[#062450] hover:border-[#0086D9]">
                <Briefcase className="h-5 w-5 text-[#0086D9]" /> Manage Services
              </Link>
              <Link to="/admin/posts" className="flex flex-col items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F7FB] p-3.5 text-center text-xs font-semibold text-[#062450] hover:border-[#0086D9]">
                <FileText className="h-5 w-5 text-[#F77A09]" /> Write a Blog
              </Link>
              <Link to="/admin/pricing" className="flex flex-col items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F7FB] p-3.5 text-center text-xs font-semibold text-[#062450] hover:border-[#0086D9]">
                <CreditCard className="h-5 w-5 text-[#0086D9]" /> Edit Pricing
              </Link>
              <Link to="/admin/settings" className="flex flex-col items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F4F7FB] p-3.5 text-center text-xs font-semibold text-[#062450] hover:border-[#0086D9]">
                <Settings className="h-5 w-5 text-[#062450]" /> Site Settings
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Latest Blog Posts */}
      <div className="rounded-card border border-[#E2E8F0] bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#062450]">Latest Blog Posts</h2>
          <Link to="/admin/posts" className="text-xs font-semibold text-[#0086D9] hover:underline">Manage all →</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {(data?.latestPosts || []).map((p) => (
            <div key={p._id} className="overflow-hidden rounded-xl border border-[#E2E8F0]">
              <img
                src={p.coverImage || '/images/seo-workspace.jpg'}
                alt={p.title}
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="p-3.5">
                <span className="rounded-full bg-[#EBF5FC] px-2 py-0.5 text-[10px] font-bold uppercase text-[#0086D9]">
                  {p.status}
                </span>
                <p className="mt-1.5 line-clamp-1 text-sm font-bold text-[#062450]">{p.title}</p>
                <p className="mt-0.5 text-[11px] text-[#64748B]">{p.readingTime}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
