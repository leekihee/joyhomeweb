import React, { useMemo, useState } from 'react';
import {
    Inbox, Trash2, ChevronDown, ChevronUp,
    User, Phone, Baby, Clock, CheckCircle2, Reply
} from 'lucide-react';

const STATUS_META = {
    new: { label: 'New', cls: 'bg-pink-100 text-pink-700 border-pink-200' },
    read: { label: 'Read', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
    replied: { label: 'Replied', cls: 'bg-green-100 text-green-700 border-green-200' },
};

const fmtDate = (ts) => {
    if (!ts) return '';
    const d = new Date(typeof ts === 'number' ? ts : ts);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString();
};

export default function ManageMessages({ messages = [], onUpdate, onDelete }) {
    const [expanded, setExpanded] = useState(null);
    const [filter, setFilter] = useState('all');

    const counts = useMemo(() => {
        const c = { all: messages.length, new: 0, read: 0, replied: 0 };
        messages.forEach((m) => {
            const s = m.status || 'new';
            if (c[s] !== undefined) c[s] += 1;
        });
        return c;
    }, [messages]);

    const visible = useMemo(() => {
        const filtered = filter === 'all'
            ? messages
            : messages.filter((m) => (m.status || 'new') === filter);
        return [...filtered].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }, [messages, filter]);

    const setStatus = (m, status) => onUpdate({ ...m, status });

    const handleDelete = async (m) => {
        if (!window.confirm('Delete this message?')) return;
        try { await onDelete(m.id); } catch (e) { alert(e.message); }
    };

    const toggleExpand = (m) => {
        const opening = expanded !== m.id;
        setExpanded(opening ? m.id : null);
        if (opening && (m.status || 'new') === 'new') {
            setStatus(m, 'read');
        }
    };

    const tabs = [
        { id: 'all', label: 'All' },
        { id: 'new', label: 'New' },
        { id: 'read', label: 'Read' },
        { id: 'replied', label: 'Replied' },
    ];

    return (
        <div className="space-y-6">
            <header className="flex justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Messages</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        Inquiries submitted through the public Contact page.
                    </p>
                </div>
            </header>

            <div className="flex gap-2 flex-wrap">
                {tabs.map((t) => (
                    <button
                        key={t.id}
                        onClick={() => setFilter(t.id)}
                        className={`px-4 py-2 text-sm font-bold rounded-full border transition-all inline-flex items-center gap-2 ${
                            filter === t.id
                                ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-transparent shadow'
                                : 'bg-white text-slate-500 border-slate-200 hover:border-pink-200 hover:text-pink-600'
                        }`}
                    >
                        {t.label}
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                            filter === t.id ? 'bg-white/25' : 'bg-slate-100 text-slate-500'
                        }`}>
                            {counts[t.id] ?? 0}
                        </span>
                    </button>
                ))}
            </div>

            {visible.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center mb-4">
                        <Inbox size={28} className="text-pink-400" />
                    </div>
                    <p className="text-slate-500 font-medium">No messages in this view.</p>
                </div>
            ) : (
                <ul className="space-y-3">
                    {visible.map((m) => {
                        const status = m.status || 'new';
                        const meta = STATUS_META[status] || STATUS_META.new;
                        const isOpen = expanded === m.id;
                        return (
                            <li
                                key={m.id}
                                className={`bg-white rounded-2xl border shadow-sm transition-all ${
                                    status === 'new' ? 'border-pink-200' : 'border-slate-100'
                                }`}
                            >
                                <button
                                    onClick={() => toggleExpand(m)}
                                    className="w-full text-left p-5 flex items-start gap-4"
                                >
                                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                                        status === 'new'
                                            ? 'bg-gradient-to-br from-pink-100 to-purple-100 text-pink-600'
                                            : 'bg-slate-50 text-slate-400'
                                    }`}>
                                        <User size={20} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <h3 className="text-base font-extrabold text-slate-800 truncate">
                                                {m.name || '(No name)'}
                                            </h3>
                                            <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-md border ${meta.cls}`}>
                                                {meta.label}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-3 text-xs text-slate-400 font-medium flex-wrap">
                                            {m.phone && <span className="inline-flex items-center gap-1"><Phone size={11} /> {m.phone}</span>}
                                            {m.child && <span className="inline-flex items-center gap-1"><Baby size={11} /> {m.child}</span>}
                                            <span className="inline-flex items-center gap-1"><Clock size={11} /> {fmtDate(m.createdAt)}</span>
                                        </div>
                                        {!isOpen && m.message && (
                                            <p className="text-sm text-slate-500 mt-2 line-clamp-1">
                                                {m.message}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex-shrink-0 text-slate-300">
                                        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                    </div>
                                </button>

                                {isOpen && (
                                    <div className="px-5 pb-5 pt-1 ml-15">
                                        <div className="bg-slate-50 rounded-xl p-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                                            {m.message || '(No message body)'}
                                        </div>
                                        <div className="mt-4 flex items-center gap-2 flex-wrap">
                                            {m.phone && (
                                                <a
                                                    href={`tel:${m.phone}`}
                                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-purple-300 hover:text-purple-600 px-3 py-2 rounded-lg"
                                                >
                                                    <Phone size={12} /> Call
                                                </a>
                                            )}
                                            {status !== 'replied' && (
                                                <button
                                                    onClick={() => setStatus(m, 'replied')}
                                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-green-700 bg-green-50 hover:bg-green-100 border border-green-200 px-3 py-2 rounded-lg"
                                                >
                                                    <CheckCircle2 size={12} /> Mark replied
                                                </button>
                                            )}
                                            {status === 'replied' && (
                                                <button
                                                    onClick={() => setStatus(m, 'read')}
                                                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-white hover:bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg"
                                                >
                                                    <Reply size={12} /> Mark as read
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(m)}
                                                className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold text-red-600 bg-white border border-red-100 hover:bg-red-50 px-3 py-2 rounded-lg"
                                            >
                                                <Trash2 size={12} /> Delete
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
