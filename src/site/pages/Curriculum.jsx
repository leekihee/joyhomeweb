import React from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import SectionHeading from '../components/SectionHeading';
import SEO from '../components/SEO';

export default function Curriculum() {
    const { t } = useSiteI18n();

    return (
        <>
            <SEO titleKey="curriculumTitle" descKey="curriculumDesc" />
            <section className="max-w-6xl mx-auto px-4 md:px-8 pt-16 md:pt-24 pb-12">
                <SectionHeading
                    eyebrow="Programs"
                    title={t.curriculum.title}
                    subtitle={t.curriculum.subtitle}
                />
            </section>

            <section className="max-w-6xl mx-auto px-4 md:px-8 pb-16">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {t.curriculum.levels.map((lv, i) => (
                        <div
                            key={i}
                            className="relative bg-white rounded-3xl border border-pink-100/70 p-7 shadow-sm hover:shadow-xl transition-shadow overflow-hidden"
                        >
                            <div className="absolute -top-12 -right-12 w-32 h-32 bg-gradient-to-br from-pink-100/60 to-purple-100/60 rounded-full" />
                            <div className="relative">
                                <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.2em] text-pink-500 bg-pink-50 px-2 py-1 rounded-md mb-4">
                                    Level {i + 1}
                                </span>
                                <h3 className="text-xl font-extrabold text-slate-800 mb-1">{lv.name}</h3>
                                <p className="text-xs font-bold text-purple-600 mb-5">{lv.age}</p>
                                <div className="space-y-3">
                                    <div className="text-sm font-bold text-slate-700">
                                        {lv.focus}
                                    </div>
                                    <p className="text-sm text-slate-500 leading-relaxed">
                                        {lv.desc}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="max-w-4xl mx-auto px-4 md:px-8 pb-20">
                <div className="bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 rounded-3xl p-8 md:p-10 text-white shadow-2xl shadow-pink-200">
                    <div className="flex items-center gap-2 text-white/90 text-xs font-extrabold uppercase tracking-[0.25em] mb-4">
                        <Sparkles size={14} /> {t.curriculum.featuresTitle}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {t.curriculum.features.map((f, i) => (
                            <div key={i} className="flex items-start gap-3">
                                <CheckCircle2 size={20} className="text-white flex-shrink-0 mt-0.5" />
                                <span className="font-semibold leading-snug">{f}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
