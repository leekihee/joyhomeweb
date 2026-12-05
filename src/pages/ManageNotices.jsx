import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Pin } from 'lucide-react';
import { deleteFileByPath } from '../lib/storage';
import FileUploadInput from '../components/FileUploadInput';
import { Modal, ModalFooter, FieldInput, FieldTextarea } from '../components/AdminFormParts';

const emptyForm = () => ({
    titleVi: '', titleEn: '',
    bodyVi: '', bodyEn: '',
    imageUrl: '', imagePath: '',
    pinned: false,
    publishedAt: new Date().toISOString().slice(0, 10),
});

export default function ManageNotices({ notices = [], onAdd, onUpdate, onDelete }) {
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm());
    const [saving, setSaving] = useState(false);

    const sorted = [...notices].sort((a, b) => {
        if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
        return (b.publishedAt || '').localeCompare(a.publishedAt || '');
    });

    const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

    const startNew = () => { setForm(emptyForm()); setEditing({}); };
    const startEdit = (n) => { setForm({ ...emptyForm(), ...n }); setEditing(n); };
    const close = () => { setEditing(null); setForm(emptyForm()); };

    const handleSave = async () => {
        if (!form.titleVi.trim() && !form.titleEn.trim()) {
            alert('Please enter a title (VI or EN).');
            return;
        }
        setSaving(true);
        try {
            if (editing?.id) await onUpdate({ ...form, id: editing.id });
            else await onAdd(form);
            close();
        } catch (e) {
            alert(e.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (n) => {
        if (!window.confirm('Delete this notice?')) return;
        try {
            if (n.imagePath) await deleteFileByPath(n.imagePath).catch(() => {});
            await onDelete(n.id);
        } catch (e) {
            alert(e.message);
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Notices</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        Announcements shown to all parents on the public site.
                    </p>
                </div>
                <button
                    onClick={startNew}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold px-4 py-2.5 rounded-xl shadow-md hover:-translate-y-0.5 transition-all"
                >
                    <Plus size={18} /> New Notice
                </button>
            </header>

            {sorted.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center text-slate-500 font-medium">
                    No notices yet. Click "New Notice" to create one.
                </div>
            ) : (
                <ul className="space-y-3">
                    {sorted.map((n) => (
                        <li key={n.id} className="bg-white rounded-2xl border border-slate-100 p-5 flex items-start gap-4">
                            {n.imageUrl && (
                                <img
                                    src={n.imageUrl}
                                    alt=""
                                    className="w-20 h-20 rounded-xl object-cover border border-slate-100 flex-shrink-0"
                                />
                            )}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    {n.pinned && (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-widest text-pink-600 bg-pink-100 px-2 py-0.5 rounded-md">
                                            <Pin size={10} /> Pinned
                                        </span>
                                    )}
                                    <span className="text-xs text-slate-400 font-bold">{n.publishedAt}</span>
                                </div>
                                <h3 className="text-base font-bold text-slate-800 truncate">
                                    {n.titleVi || n.titleEn || '(Untitled)'}
                                </h3>
                                {n.titleVi && n.titleEn && (
                                    <p className="text-xs text-slate-500 italic truncate">{n.titleEn}</p>
                                )}
                            </div>
                            <div className="flex gap-1 flex-shrink-0">
                                <button onClick={() => startEdit(n)} className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg">
                                    <Edit2 size={16} />
                                </button>
                                <button onClick={() => handleDelete(n)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {editing && (
                <Modal title={editing.id ? 'Edit Notice' : 'New Notice'} onClose={close}>
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FieldInput label="Title (VI)" value={form.titleVi} onChange={(v) => set('titleVi', v)} placeholder="Tiêu đề..." />
                            <FieldInput label="Title (EN)" value={form.titleEn} onChange={(v) => set('titleEn', v)} placeholder="Title..." />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FieldTextarea label="Body (VI)" value={form.bodyVi} onChange={(v) => set('bodyVi', v)} placeholder="Nội dung..." />
                            <FieldTextarea label="Body (EN)" value={form.bodyEn} onChange={(v) => set('bodyEn', v)} placeholder="Body..." />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FieldInput label="Published On" type="date" value={form.publishedAt} onChange={(v) => set('publishedAt', v)} />
                            <label className="flex items-center gap-2 mt-7 select-none">
                                <input
                                    type="checkbox"
                                    checked={!!form.pinned}
                                    onChange={(e) => set('pinned', e.target.checked)}
                                    className="w-4 h-4 accent-purple-500"
                                />
                                <span className="text-sm font-bold text-slate-700">Pin to top</span>
                            </label>
                        </div>
                        <div>
                            <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
                                Image (optional)
                            </label>
                            <FileUploadInput
                                folder="notices"
                                accept="image/*"
                                currentUrl={form.imageUrl}
                                currentName={form.imageUrl ? 'View image' : ''}
                                onUploaded={(r) => { set('imageUrl', r.url); set('imagePath', r.path); }}
                                onClear={() => { set('imageUrl', ''); set('imagePath', ''); }}
                                buttonLabel="Upload image"
                            />
                            <input
                                type="text"
                                value={form.imageUrl}
                                onChange={(e) => set('imageUrl', e.target.value)}
                                placeholder="Or paste image URL"
                                className="mt-2 w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50"
                            />
                        </div>
                    </div>
                    <ModalFooter onCancel={close} onSave={handleSave} saving={saving} />
                </Modal>
            )}
        </div>
    );
}
