import React, { useMemo } from 'react';
import { FileText, Download, BookOpen } from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import { useSiteContent } from '../i18n/SiteContentContext';
import SectionHeading from '../components/SectionHeading';
import SEO from '../components/SEO';
import { safeLinkUrl } from '../../utils/url';

export default function Homework() {
    const { t } = useSiteI18n();
    const { homework } = useSiteContent();

    const groups = useMemo(() => {
        const map = new Map();
        homework.forEach((h) => {
            const key = h.className || '— (Unassigned)';
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(h);
        });
        for (const arr of map.values()) {
            arr.sort((a, b) => (b.postedAt || '').localeCompare(a.postedAt || ''));
        }
        return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    }, [homework]);

    return (
        <>
            <SEO titleKey="homeworkTitle" descKey="homeworkDesc" />
            <section className="max-w-6xl mx-auto px-4 md:px-8 pt-16 md:pt-24 pb-8">
                <SectionHeading
                    eyebrow="Assignments"
                    title={t.homework.title}
                    subtitle={t.homework.subtitle}
                />
            </section>

            <section className="max-w-4xl mx-auto px-4 md:px-8 pb-20">
                {homework.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-pink-100/70 p-12 md:p-16 text-center">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center mb-4">
                            <FileText size={28} className="text-pink-400" />
                        </div>
                        <p className="text-slate-500 font-medium">{t.homework.empty}</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {groups.map(([className, items]) => (
                            <div key={className}>
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center">
                                        <BookOpen size={16} className="text-purple-500" />
                                    </div>
                                    <h3 className="text-lg font-extrabold text-slate-800">
                                        {className}
                                    </h3>
                                </div>
                                <ul className="space-y-2">
                                    {items.map((it) => (
                                        <li
                                            key={it.id}
                                            className="bg-white rounded-2xl border border-pink-100/70 p-4 md:p-5 flex items-center justify-between gap-4 hover:border-pink-300 hover:shadow-sm transition-all"
                                        >
                                            <div className="min-w-0">
                                                <h4 className="text-sm md:text-base font-bold text-slate-700 truncate">
                                                    {it.title}
                                                </h4>
                                                <p className="text-xs text-slate-400 font-medium mt-1">
                                                    {t.homework.postedOn}: {it.postedAt || '-'}
                                                    {it.dueAt && ` · ${t.homework.dueOn}: ${it.dueAt}`}
                                                </p>
                                            </div>
                                            {safeLinkUrl(it.fileUrl) ? (
                                                <a
                                                    href={safeLinkUrl(it.fileUrl)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    download={it.fileName || true}
                                                    className="inline-flex items-center gap-1.5 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-sm hover:shadow flex-shrink-0"
                                                >
                                                    <Download size={14} /> {t.homework.download}
                                                </a>
                                            ) : (
                                                <span className="text-xs text-slate-300 font-bold flex-shrink-0">No file</span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}
