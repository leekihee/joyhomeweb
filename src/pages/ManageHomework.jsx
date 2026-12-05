import React, { useState } from 'react';
import { Plus, Edit2, Trash2, FileText, Download } from 'lucide-react';
import { deleteFileByPath } from '../lib/storage';
import FileUploadInput from '../components/FileUploadInput';
import { safeLinkUrl } from '../utils/url';
import { Modal, ModalFooter, FieldInput, FieldSelect } from '../components/AdminFormParts';

const emptyForm = () => ({
    title: '',
    classId: '',
    className: '',
    fileUrl: '',
    filePath: '',
    fileName: '',
    postedAt: new Date().toISOString().slice(0, 10),
    dueAt: '',
});

export default function ManageHomework({ homework = [], classes = [], onAdd, onUpdate, onDelete }) {
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm());
    const [saving, setSaving] = useState(false);

    const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

    const startNew = () => { setForm(emptyForm()); setEditing({}); };
    const startEdit = (h) => { setForm({ ...emptyForm(), ...h }); setEditing(h); };
    const close = () => { setEditing(null); setForm(emptyForm()); };

    const handleSave = async () => {
        if (!form.title.trim()) { alert('Please enter a title.'); return; }
        setSaving(true);
        try {
            const data = { ...form };
            if (form.classId) {
                const cls = classes.find((c) => c.id === form.classId);
                data.className = cls?.name || '';
            } else {
                data.className = '';
            }
            if (editing?.id) await onUpdate({ ...data, id: editing.id });
            else await onAdd(data);
            close();
        } catch (e) {
            alert(e.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (h) => {
        if (!window.confirm('Delete this homework?')) return;
        try {
            if (h.filePath) await deleteFileByPath(h.filePath).catch(() => {});
            await onDelete(h.id);
        } catch (e) {
            alert(e.message);
        }
    };

    // group by className for display
    const groups = {};
    homework.forEach((h) => {
        const key = h.className || '— (Unassigned)';
        if (!groups[key]) groups[key] = [];
        groups[key].push(h);
    });
    Object.keys(groups).forEach((k) => {
        groups[k].sort((a, b) => (b.postedAt || '').localeCompare(a.postedAt || ''));
    });
    const groupEntries = Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]));

    const classOptions = [
        { value: '', label: '— (Unassigned)' },
        ...classes.map((c) => ({ value: c.id, label: c.name })),
    ];

    return (
        <div className="space-y-6">
            <header className="flex justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Homework</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        Files students can download from the public Homework page.
                    </p>
                </div>
                <button
                    onClick={startNew}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold px-4 py-2.5 rounded-xl shadow-md hover:-translate-y-0.5 transition-all"
                >
                    <Plus size={18} /> New Homework
                </button>
            </header>

            {homework.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center text-slate-500 font-medium">
                    No homework yet.
                </div>
            ) : (
                <div className="space-y-8">
                    {groupEntries.map(([className, items]) => (
                        <div key={className}>
                            <h2 className="text-xs font-extrabold text-slate-500 mb-3 uppercase tracking-widest">
                                {className}
                            </h2>
                            <ul className="space-y-2">
                                {items.map((h) => (
                                    <li
                                        key={h.id}
                                        className="bg-white rounded-2xl border border-slate-100 p-4 flex items-center gap-4"
                                    >
                                        <div className="w-10 h-10 rounded-xl bg-pink-50 flex items-center justify-center flex-shrink-0">
                                            <FileText size={18} className="text-pink-500" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-bold text-slate-800 truncate">{h.title}</h3>
                                            <p className="text-xs text-slate-400 mt-0.5">
                                                Posted: {h.postedAt}{h.dueAt && ` · Due: ${h.dueAt}`}
                                                {h.fileName && ` · ${h.fileName}`}
                                            </p>
                                        </div>
                                        <div className="flex gap-1 flex-shrink-0">
                                            {safeLinkUrl(h.fileUrl) && (
                                                <a
                                                    href={safeLinkUrl(h.fileUrl)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg"
                                                    title="Download"
                                                >
                                                    <Download size={16} />
                                                </a>
                                            )}
                                            <button onClick={() => startEdit(h)} className="p-2 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg">
                                                <Edit2 size={16} />
                                            </button>
                                            <button onClick={() => handleDelete(h)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            )}

            {editing && (
                <Modal title={editing.id ? 'Edit Homework' : 'New Homework'} onClose={close}>
                    <div className="space-y-4">
                        <FieldInput
                            label="Title"
                            value={form.title}
                            onChange={(v) => set('title', v)}
                            placeholder="e.g. Unit 3 Vocabulary Worksheet"
                        />
                        <FieldSelect
                            label="Class"
                            value={form.classId}
                            onChange={(v) => set('classId', v)}
                            options={classOptions}
                        />
                        <div className="grid grid-cols-2 gap-3">
                            <FieldInput label="Posted On" type="date" value={form.postedAt} onChange={(v) => set('postedAt', v)} />
                            <FieldInput label="Due On (optional)" type="date" value={form.dueAt} onChange={(v) => set('dueAt', v)} />
                        </div>
                        <div>
                            <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
                                File
                            </label>
                            <FileUploadInput
                                folder="homework"
                                accept=".pdf,.doc,.docx,.zip,.ppt,.pptx,.xls,.xlsx,image/*"
                                currentUrl={form.fileUrl}
                                currentName={form.fileName}
                                onUploaded={(r) => {
                                    set('fileUrl', r.url);
                                    set('filePath', r.path);
                                    set('fileName', r.name);
                                }}
                                onClear={() => {
                                    set('fileUrl', '');
                                    set('filePath', '');
                                    set('fileName', '');
                                }}
                                buttonLabel="Upload file"
                            />
                        </div>
                    </div>
                    <ModalFooter onCancel={close} onSave={handleSave} saving={saving} />
                </Modal>
            )}
        </div>
    );
}
