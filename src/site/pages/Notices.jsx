import React, { useMemo } from 'react';
import { Megaphone, Calendar, Pin } from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import { useSiteContent } from '../i18n/SiteContentContext';
import SectionHeading from '../components/SectionHeading';
import SEO from '../components/SEO';

const pickLang = (n, lang, field) => {
    const vi = n[`${field}Vi`];
    const en = n[`${field}En`];
    if (lang === 'vi') return vi || en || '';
    return en || vi || '';
};

export default function Notices() {
    const { t, lang } = useSiteI18n();
    const { notices } = useSiteContent();

    const sorted = useMemo(() => {
        return [...notices].sort((a, b) => {
            if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
            return (b.publishedAt || '').localeCompare(a.publishedAt || '');
        });
    }, [notices]);

    return (
        <>
            <SEO titleKey="noticesTitle" descKey="noticesDesc" />
            <section className="max-w-6xl mx-auto px-4 md:px-8 pt-16 md:pt-24 pb-8">
                <SectionHeading
                    eyebrow="Updates"
                    title={t.notices.title}
                    subtitle={t.notices.subtitle}
                />
            </section>

            <section className="max-w-4xl mx-auto px-4 md:px-8 pb-20">
                {sorted.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-pink-100/70 p-12 md:p-16 text-center">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center mb-4">
                            <Megaphone size={28} className="text-pink-400" />
                        </div>
                        <p className="text-slate-500 font-medium">{t.notices.empty}</p>
                    </div>
                ) : (
                    <ul className="space-y-3">
                        {sorted.map((n) => {
                            const title = pickLang(n, lang, 'title');
                            const body = pickLang(n, lang, 'body');
                            return (
                                <li
                                    key={n.id}
                                    className="bg-white rounded-2xl border border-pink-100/70 p-5 md:p-6 hover:border-pink-300 hover:shadow-md transition-all"
                                >
                                    <div className="flex items-start gap-4">
                                        {n.imageUrl && (
                                            <img
                                                src={n.imageUrl}
                                                alt=""
                                                className="w-24 h-24 md:w-28 md:h-28 rounded-xl object-cover border border-pink-100 flex-shrink-0"
                                            />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                {n.pinned && (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-widest text-pink-600 bg-pink-100 px-2 py-1 rounded-md">
                                                        <Pin size={10} /> {t.notices.pinned}
                                                    </span>
                                                )}
                                                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-500">
                                                    <Calendar size={12} /> {n.publishedAt || ''}
                                                </div>
                                            </div>
                                            <h3 className="text-base md:text-lg font-extrabold text-slate-800 mb-1">
                                                {title || '(Untitled)'}
                                            </h3>
                                            {body && (
                                                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                                                    {body}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </>
    );
}
