import React from 'react';
import { X, Save, Loader2 } from 'lucide-react';

export function Modal({ title, onClose, children, maxWidth = 'max-w-2xl' }) {
    return (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-start md:items-center justify-center p-4 overflow-y-auto">
            <div className={`bg-white rounded-3xl shadow-2xl w-full ${maxWidth} my-8`}>
                <header className="flex items-center justify-between p-5 border-b border-slate-100">
                    <h2 className="text-lg font-extrabold text-slate-800">{title}</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </header>
                <div className="p-5">{children}</div>
            </div>
        </div>
    );
}

export function ModalFooter({ onCancel, onSave, saving, saveLabel = 'Save' }) {
    return (
        <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
            <button
                onClick={onCancel}
                className="px-4 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-50 rounded-xl"
            >
                Cancel
            </button>
            <button
                onClick={onSave}
                disabled={saving}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold px-5 py-2.5 rounded-xl shadow-md disabled:opacity-60"
            >
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                {saving ? 'Saving…' : saveLabel}
            </button>
        </div>
    );
}

export function FieldInput({ label, value, onChange, type = 'text', placeholder }) {
    return (
        <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
                {label}
            </label>
            <input
                type={type}
                value={value ?? ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50 text-sm font-medium text-slate-700"
            />
        </div>
    );
}

export function FieldTextarea({ label, value, onChange, placeholder, rows = 4 }) {
    return (
        <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
                {label}
            </label>
            <textarea
                rows={rows}
                value={value ?? ''}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50 text-sm font-medium text-slate-700 resize-y"
            />
        </div>
    );
}

export function FieldSelect({ label, value, onChange, options }) {
    return (
        <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
                {label}
            </label>
            <select
                value={value ?? ''}
                onChange={(e) => onChange(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50 text-sm font-medium text-slate-700"
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>
        </div>
    );
}
