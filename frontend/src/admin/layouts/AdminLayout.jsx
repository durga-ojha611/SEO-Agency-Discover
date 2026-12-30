import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Briefcase,
  MapPin,
  Globe,
  FolderKanban,
  MessageSquareQuote,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
  HelpCircle,
  UserCheck,
  Tags,
  Image as ImageIcon,
  FileEdit,
  Bell,
} from 'lucide-react';
import { SEOHead } from '../../components/common/SEOHead';
import { useAdminAuth } from '../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Leads & Enquiries', to: '/admin/leads', icon: Users },
  { label: 'Website Content', to: '/admin/pages', icon: FileEdit },
  { label: 'Services', to: '/admin/services', icon: Briefcase },
  { label: 'Locations', to: '/admin/locations', icon: MapPin },
  { label: 'Location Pages', to: '/admin/location-pages', icon: Globe },
  { label: 'Blog Posts', to: '/admin/posts', icon: FileText },
  { label: 'Blog Categories', to: '/admin/categories', icon: Tags },
  { label: 'Pricing Plans', to: '/admin/pricing', icon: CreditCard },
  { label: 'Case Studies', to: '/admin/case-studies', icon: FolderKanban },
  { label: 'Testimonials', to: '/admin/testimonials', icon: MessageSquareQuote },
  { label: 'Team Members', to: '/admin/team', icon: UserCheck },
  { label: 'FAQs', to: '/admin/faqs', icon: HelpCircle },
  { label: 'Media Library', to: '/admin/media', icon: ImageIcon },
  { label: 'Footer & Settings', to: '/admin/settings', icon: Settings },
];

export function AdminLayout() {
  const { admin, logout } = useAdminAuth();
  const { settings } = useSettings();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#062450] text-white">
      {/* Pure White Logo Header Aligned With Top Bar (h-[70px]) */}
      <div className="flex h-[70px] shrink-0 items-center justify-between border-b border-r border-[#E2E8F0] bg-white px-4 lg:justify-center">
        <Link
          to="/"
          className="inline-flex h-full items-center justify-center py-1.5 focus:outline-none"
          aria-label={settings?.brandName || 'SEO Agency Discover'}
        >
          <img
            src={settings?.logo?.url || '/images/logo.jpg'}
            alt={`${settings?.brandName || 'SEO Agency Discover'} logo`}
            className="h-[54px] w-auto max-w-[200px] object-contain"
          />
        </Link>
        <button
          type="button"
          className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#062450] hover:bg-[#F4F7FB] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#0086D9] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-lg bg-[#F77A09] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#DF6C06]"
        >
          View Website <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
        >
          <LogOut className="h-3.5 w-3.5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F7FB]">
      <SEOHead title="Admin Portal | SEO Pro" noindex />

      {/* Desktop Sidebar */}
      <aside className="hidden w-[255px] shrink-0 lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-[260px] max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg border border-[#E2E8F0] p-2 text-[#062450] lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="hidden text-xs font-semibold text-[#0086D9] hover:underline sm:inline">
              ← Back to Public Website
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/admin/leads" className="relative rounded-lg p-2 text-[#334155] hover:bg-[#F4F7FB]" aria-label="View enquiries">
              <Bell className="h-5 w-5" />
            </Link>
            <div className="flex items-center gap-2.5 border-l border-[#E2E8F0] pl-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#062450] text-xs font-bold text-white">
                {(admin?.name || 'A').slice(0, 1).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-[#062450]">{admin?.name || 'Admin'}</p>
                <p className="text-[11px] capitalize text-[#64748B]">{admin?.role || 'admin'}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
