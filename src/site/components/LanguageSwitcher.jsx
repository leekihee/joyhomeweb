import React from 'react';
import { Globe } from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';

export default function LanguageSwitcher({ compact = false }) {
    const { lang, setLang, supported } = useSiteI18n();

    return (
        <div className={`inline-flex items-center bg-white/70 backdrop-blur border border-pink-100 rounded-full ${compact ? 'p-0.5' : 'p-1'} shadow-sm`}>
            {!compact && <Globe size={14} className="text-pink-400 ml-2 mr-1" />}
            {supported.map((l) => (
                <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`px-2.5 py-1 text-[11px] font-extrabold rounded-full transition-all uppercase tracking-wide ${
                        lang === l
                            ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow'
                            : 'text-slate-400 hover:text-pink-600'
                    }`}
                >
                    {l}
                </button>
            ))}
        </div>
    );
}
