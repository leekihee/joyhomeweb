import React, { useState } from 'react';
import { Trash2, Loader2, Upload } from 'lucide-react';
import { uploadFileWithProgress, deleteFileByPath } from '../lib/storage';

export const GALLERY_CATEGORIES = ['classroom', 'event', 'facility'];

export default function ManageGallery({ gallery = [], onAdd, onUpdate, onDelete }) {
    const [tab, setTab] = useState('all');
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState({ done: 0, total: 0, pct: 0 });
    const [error, setError] = useState('');

    const filtered = tab === 'all' ? gallery : gallery.filter((g) => g.category === tab);
    const sorted = [...filtered].sort((a, b) => (b.takenAt || '').localeCompare(a.takenAt || ''));

    const handleMultiUpload = async (e) => {
        const files = Array.from(e.target.files || []);
        e.target.value = '';
        if (files.length === 0) return;

        setError('');
        setUploading(true);
        setProgress({ done: 0, total: files.length, pct: 0 });

        try {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const result = await uploadFileWithProgress('gallery', file, (pct) => {
                    setProgress((p) => ({ ...p, pct }));
                });
                await onAdd({
                    url: result.url,
                    path: result.path,
                    fileName: result.name,
                    caption: '',
                    category: tab !== 'all' ? tab : 'event',
                    takenAt: new Date().toISOString().slice(0, 10),
                });
                setProgress({ done: i + 1, total: files.length, pct: 0 });
            }
        } catch (err) {
            setError(err.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (g) => {
        if (!window.confirm('Delete this image?')) return;
        try {
            if (g.path) await deleteFileByPath(g.path).catch(() => {});
            await onDelete(g.id);
        } catch (e) {
            alert(e.message);
        }
    };

    const handleField = (g, field, value) => {
        onUpdate({ ...g, [field]: value });
    };

    return (
        <div className="space-y-6">
            <header className="flex justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Gallery</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        Photos displayed on the public Gallery page.
                    </p>
                </div>
                <label className={`inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold px-4 py-2.5 rounded-xl shadow-md cursor-pointer transition-all ${uploading ? 'opacity-60 cursor-wait' : 'hover:-translate-y-0.5'}`}>
                    {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
                    {uploading ? `Uploading ${progress.done}/${progress.total}…` : 'Upload images'}
                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleMultiUpload}
                        disabled={uploading}
                        className="hidden"
                    />
                </label>
            </header>

            {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-bold border border-red-100">
                    {error}
                </div>
            )}

            {uploading && progress.total > 0 && (
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-pink-500 to-purple-600 transition-all"
                        style={{ width: `${((progress.done + progress.pct / 100) / progress.total) * 100}%` }}
                    />
                </div>
            )}

            <div className="flex gap-2 flex-wrap">
                {['all', ...GALLERY_CATEGORIES].map((c) => (
                    <button
                        key={c}
                        onClick={() => setTab(c)}
                        className={`px-4 py-2 text-sm font-bold rounded-full border transition-all capitalize ${
                            tab === c
                                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-transparent shadow'
                                : 'bg-white text-slate-500 border-slate-200 hover:border-pink-200 hover:text-pink-600'
                        }`}
                    >
                        {c}
                    </button>
                ))}
            </div>

            {sorted.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center text-slate-500 font-medium">
                    No images in this category yet.
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {sorted.map((g) => (
                        <div key={g.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                            <div className="aspect-square bg-slate-50 relative group">
                                <img
                                    src={g.url}
                                    alt={g.caption || ''}
                                    className="w-full h-full object-cover"
                                    onError={(e) => { e.currentTarget.style.opacity = 0.3; }}
                                />
                                <button
                                    onClick={() => handleDelete(g)}
                                    className="absolute top-2 right-2 p-1.5 bg-white/90 text-slate-500 hover:text-red-500 hover:bg-white rounded-lg shadow opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Delete"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                            <div className="p-3 space-y-2">
                                <select
                                    value={g.category || 'event'}
                                    onChange={(e) => handleField(g, 'category', e.target.value)}
                                    className="w-full p-1.5 text-xs font-bold bg-slate-50 border border-slate-200 rounded-lg capitalize outline-none focus:border-purple-400"
                                >
                                    {GALLERY_CATEGORIES.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    value={g.caption || ''}
                                    onChange={(e) => handleField(g, 'caption', e.target.value)}
                                    placeholder="Caption (optional)"
                                    className="w-full p-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-none focus:border-purple-400"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
