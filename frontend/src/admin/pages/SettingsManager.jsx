import { useEffect, useState } from 'react';
import { Save, Loader2, Upload, Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { adminApi, getApiError } from '../../services/api';
import { useSettings } from '../../context/SettingsContext';
import { useAdminAuth } from '../context/AuthContext';

export default function SettingsManager() {
  const { refreshSettings } = useSettings();
  const { admin, refreshSession } = useAdminAuth();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Admin email change state
  const [emailForm, setEmailForm] = useState({ newEmail: '', currentPassword: '' });
  const [emailShowPw, setEmailShowPw] = useState(false);
  const [emailSaving, setEmailSaving] = useState(false);
  const [emailMessage, setEmailMessage] = useState('');
  const [emailError, setEmailError] = useState('');

  const handleEmailChange = async (e) => {
    e.preventDefault();
    setEmailMessage('');
    setEmailError('');
    setEmailSaving(true);
    try {
      const res = await adminApi.changeEmail({
        newEmail: emailForm.newEmail.trim(),
        currentPassword: emailForm.currentPassword,
      });
      await refreshSession();
      setEmailMessage(res.message || 'Admin login email updated successfully.');
      setEmailForm({ newEmail: '', currentPassword: '' });
    } catch (err) {
      setEmailError(getApiError(err, 'Could not change admin email.'));
    } finally {
      setEmailSaving(false);
    }
  };

  // Admin password change state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwShow, setPwShow] = useState({ current: false, next: false, confirm: false });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState('');
  const [pwError, setPwError] = useState('');

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMessage('');
    setPwError('');
    if (pwForm.newPassword.length < 8) {
      setPwError('New password must be at least 8 characters long.');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    setPwSaving(true);
    try {
      const res = await adminApi.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwMessage(res.message || 'Admin password updated successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwError(getApiError(err, 'Could not change password.'));
    } finally {
      setPwSaving(false);
    }
  };

  useEffect(() => {
    adminApi
      .getSettings()
      .then((data) => setForm(data))
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError('');
    try {
      const uploaded = await adminApi.uploadMedia(file, `${form?.brandName || 'Agency'} logo`);
      setForm((prev) => ({ ...prev, logo: { ...prev.logo, url: uploaded.url } }));
      setMessage('Logo uploaded! Click "Save All Settings" to publish it.');
    } catch (err) {
      setError(getApiError(err, 'Logo upload failed.'));
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const updated = await adminApi.updateSettings(form);
      setForm(updated);
      await refreshSettings();
      setMessage('Site settings saved and refreshed live.');
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <div className="py-16 text-center text-sm text-[#64748B]">Loading settings...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#062450]">Site Settings</h1>
        <p className="text-sm text-[#64748B]">Manage agency branding, navbar CTA, footer links & audit card, contact numbers, social profiles, and default SEO.</p>
      </div>

      {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">{message}</div>}
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Brand & Navbar */}
        <div className="rounded-card border border-[#E2E8F0] bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-[#062450]">Brand & Navbar</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Brand Name</label>
              <input value={form.brandName || ''} onChange={(e) => setForm({ ...form, brandName: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Logo (Displayed on White)</label>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white p-1">
                  <img
                    src={form.logo?.url || '/images/logo.jpg'}
                    alt="Logo preview"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <label className="btn-secondary cursor-pointer py-2 text-xs">
                  {uploadingLogo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  {uploadingLogo ? 'Uploading...' : 'Upload Logo'}
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" disabled={uploadingLogo} />
                </label>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Navbar CTA Label</label>
              <input value={form.navbar?.ctaLabel || ''} onChange={(e) => setForm({ ...form, navbar: { ...form.navbar, ctaLabel: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Navbar CTA Link</label>
              <input value={form.navbar?.ctaLink || ''} onChange={(e) => setForm({ ...form, navbar: { ...form.navbar, ctaLink: e.target.value } })} className="input-field" />
            </div>
          </div>
        </div>

        {/* Contact & Social */}
        <div className="rounded-card border border-[#E2E8F0] bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-[#062450]">Contact Information, WhatsApp & Social</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Business Email</label>
              <input value={form.contact?.email || ''} onChange={(e) => setForm({ ...form, contact: { ...form.contact, email: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">WhatsApp Number (digits only)</label>
              <input value={form.contact?.whatsapp || ''} onChange={(e) => setForm({ ...form, contact: { ...form.contact, whatsapp: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Primary Phone</label>
              <input value={form.contact?.phone || ''} onChange={(e) => setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Secondary Phone</label>
              <input value={form.contact?.phone2 || ''} onChange={(e) => setForm({ ...form, contact: { ...form.contact, phone2: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Instagram URL</label>
              <input value={form.socialLinks?.instagram || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, instagram: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">YouTube URL</label>
              <input value={form.socialLinks?.youtube || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, youtube: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">LinkedIn URL</label>
              <input value={form.socialLinks?.linkedin || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">X (Twitter) URL</label>
              <input value={form.socialLinks?.twitter || ''} onChange={(e) => setForm({ ...form, socialLinks: { ...form.socialLinks, twitter: e.target.value } })} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#062450]">Office / Location</label>
              <input value={form.contact?.address || ''} onChange={(e) => setForm({ ...form, contact: { ...form.contact, address: e.target.value } })} className="input-field" />
            </div>
          </div>
        </div>

        {/* Footer Content */}
        <div id="footer" className="scroll-mt-24 rounded-card border border-[#E2E8F0] bg-white p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-[#062450]">Footer Content</h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Logo, phone numbers, email, office address, and social links above are automatically shown in the footer. Edit footer text below.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#062450]">Footer Description / Tagline</label>
              <textarea rows={2} value={form.footer?.description || ''} onChange={(e) => setForm({ ...form, footer: { ...form.footer, description: e.target.value } })} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#062450]">Copyright Text</label>
              <input value={form.footer?.copyrightText || ''} onChange={(e) => setForm({ ...form, footer: { ...form.footer, copyrightText: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Location Line</label>
              <input value={form.footer?.locationLine || ''} onChange={(e) => setForm({ ...form, footer: { ...form.footer, locationLine: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Credit Label</label>
              <input value={form.footer?.creditLabel || ''} onChange={(e) => setForm({ ...form, footer: { ...form.footer, creditLabel: e.target.value } })} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-bold text-[#062450]">Credit URL</label>
              <input value={form.footer?.creditUrl || ''} onChange={(e) => setForm({ ...form, footer: { ...form.footer, creditUrl: e.target.value } })} className="input-field" />
            </div>
          </div>
        </div>

        {/* Default SEO */}
        <div className="rounded-card border border-[#E2E8F0] bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-[#062450]">Default SEO</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Default Meta Title</label>
              <input value={form.defaultSEO?.metaTitle || ''} onChange={(e) => setForm({ ...form, defaultSEO: { ...form.defaultSEO, metaTitle: e.target.value } })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#062450]">Default Meta Description</label>
              <input value={form.defaultSEO?.metaDescription || ''} onChange={(e) => setForm({ ...form, defaultSEO: { ...form.defaultSEO, metaDescription: e.target.value } })} className="input-field" />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save All Settings
          </button>
        </div>
      </form>

      {/* Admin Security: Change Login Email */}
      <form onSubmit={handleEmailChange} className="rounded-card border border-[#E2E8F0] bg-white p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] pb-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E3F3FD] text-[#0086D9]">
            <Mail className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#062450]">Admin Security — Change Login Email</h2>
            <p className="text-xs text-[#64748B]">
              Current email: <span className="font-semibold text-[#062450]">{admin?.email || '—'}</span>
            </p>
          </div>
        </div>

        {emailMessage && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
            {emailMessage}
          </div>
        )}
        {emailError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {emailError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#062450]">New Admin Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="newadmin@yourdomain.com"
              value={emailForm.newEmail}
              onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#062450]">Current Password</label>
            <div className="relative">
              <input
                type={emailShowPw ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={emailForm.currentPassword}
                onChange={(e) => setEmailForm({ ...emailForm, currentPassword: e.target.value })}
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setEmailShowPw((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#062450]"
                aria-label="Toggle password visibility"
              >
                {emailShowPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={emailSaving} className="btn-navy px-5 py-2.5 text-xs">
            {emailSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
            {emailSaving ? 'Updating...' : 'Update Login Email'}
          </button>
        </div>
      </form>

      {/* Admin Security: Change Password */}
      <form onSubmit={handlePasswordChange} className="rounded-card border border-[#E2E8F0] bg-white p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] pb-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E3F3FD] text-[#0086D9]">
            <Lock className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#062450]">Admin Security — Change Password</h2>
            <p className="text-xs text-[#64748B]">Update your administrator login password securely.</p>
          </div>
        </div>

        {pwMessage && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700">
            {pwMessage}
          </div>
        )}
        {pwError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
            {pwError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#062450]">Current Password</label>
            <div className="relative">
              <input
                type={pwShow.current ? 'text' : 'password'}
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="input-field pr-10"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setPwShow({ ...pwShow, current: !pwShow.current })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#062450]"
                aria-label="Toggle current password visibility"
              >
                {pwShow.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#062450]">New Password</label>
            <div className="relative">
              <input
                type={pwShow.next ? 'text' : 'password'}
                required
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="input-field pr-10"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setPwShow({ ...pwShow, next: !pwShow.next })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#062450]"
                aria-label="Toggle new password visibility"
              >
                {pwShow.next ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#062450]">Confirm New Password</label>
            <div className="relative">
              <input
                type={pwShow.confirm ? 'text' : 'password'}
                required
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                className="input-field pr-10"
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setPwShow({ ...pwShow, confirm: !pwShow.confirm })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#062450]"
                aria-label="Toggle confirm password visibility"
              >
                {pwShow.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={pwSaving} className="btn-navy px-6 py-2.5">
            {pwSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Update Admin Password
          </button>
        </div>
      </form>
    </div>
  );
}
