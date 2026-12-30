import { useCallback, useEffect, useState } from 'react';
import { Upload, Video, Trash2, Copy, Check, Loader2 } from 'lucide-react';
import { adminApi, getApiError } from '../../services/api';

function isVideoItem(m) {
  return (m.mimeType && m.mimeType.startsWith('video/')) || /\.(mp4|webm|mov|ogg)(\?.*)?$/i.test(m.url || '');
}

export default function MediaManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copiedId, setCopiedId] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.list('media');
      setItems(data || []);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      await adminApi.uploadMedia(file);
      load();
    } catch (err) {
      setError(getApiError(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingVideo(true);
    setProgress(0);
    setError('');
    try {
      await adminApi.uploadVideo(file, '', setProgress);
      load();
    } catch (err) {
      setError(getApiError(err, 'Video upload failed.'));
    } finally {
      setUploadingVideo(false);
      setProgress(0);
      e.target.value = '';
    }
  };

  const handleCopy = (id, url) => {
    navigator.clipboard?.writeText(url).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1800);
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this media record?')) return;
    await adminApi.remove('media', id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#062450]">Media Library</h1>
          <p className="text-sm text-[#64748B]">
            Upload images (up to 5 MB) or videos (MP4, WebM, MOV, OGG up to 100 MB) and copy URLs for pages, services, and blogs.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <label className="btn-secondary cursor-pointer">
            {uploadingVideo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Video className="h-4 w-4" />}
            {uploadingVideo ? `Uploading ${progress}%...` : 'Upload Video'}
            <input type="file" accept="video/mp4,video/webm,video/quicktime,video/ogg" onChange={handleVideoUpload} className="hidden" disabled={uploadingVideo} />
          </label>
          <label className="btn-primary cursor-pointer">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? 'Uploading...' : 'Upload Image'}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" disabled={uploading} />
          </label>
        </div>
      </div>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</div>}

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-[#0086D9]" /></div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((m) => (
            <div key={m._id} className="overflow-hidden rounded-card border border-[#E2E8F0] bg-white">
              <div className="aspect-[4/3] bg-[#062450]">
                {isVideoItem(m) ? (
                  <video src={m.url} controls className="h-full w-full object-cover" />
                ) : (
                  <img src={m.url} alt={m.alt || m.filename} className="h-full w-full object-cover" />
                )}
              </div>
              <div className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-semibold text-[#062450]">{m.filename || m.url}</p>
                  {isVideoItem(m) && (
                    <span className="shrink-0 rounded bg-[#EBF5FC] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#0086D9]">
                      Video
                    </span>
                  )}
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy(m._id, m.url)}
                    className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] px-2 py-1 text-[11px] font-semibold text-[#0086D9] hover:bg-[#F4F7FB]"
                  >
                    {copiedId === m._id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedId === m._id ? 'Copied' : 'Copy URL'}
                  </button>
                  <button type="button" onClick={() => handleDelete(m._id)} className="rounded p-1 text-red-600 hover:bg-red-50">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
