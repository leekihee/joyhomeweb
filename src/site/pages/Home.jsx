import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
    Heart, BadgePercent, MessageCircle, ArrowRight,
    Sparkles, BookOpen, Calendar
} from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import { useSiteContent } from '../i18n/SiteContentContext';
import SectionHeading from '../components/SectionHeading';
import FeatureCard from '../components/FeatureCard';
import VideoSection from '../components/VideoSection';
import ScheduleSection from '../components/ScheduleSection';
import SEO from '../components/SEO';
import Logo from '../components/Logo';

export default function Home() {
    const { t, lang } = useSiteI18n();
    const { content, notices } = useSiteContent();
    const heroImg = content.hero?.imageUrl;
    const heroVideo = content.hero?.videoUrl;

    const latestNotices = useMemo(() => {
        return [...notices]
            .sort((a, b) => {
                if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;
                return (b.publishedAt || '').localeCompare(a.publishedAt || '');
            })
            .slice(0, 3);
    }, [notices]);

    const pickTitle = (n) => {
        if (lang === 'vi') return n.titleVi || n.titleEn || '(Untitled)';
        return n.titleEn || n.titleVi || '(Untitled)';
    };

    const features = [
        { icon: BadgePercent, title: t.home.f1Title, desc: t.home.f1Desc, accent: 'pink' },
        { icon: Heart, title: t.home.f2Title, desc: t.home.f2Desc, accent: 'rose' },
        { icon: BookOpen, title: t.home.f3Title, desc: t.home.f3Desc, accent: 'purple' },
        { icon: MessageCircle, title: t.home.f4Title, desc: t.home.f4Desc, accent: 'green' },
    ];

    return (
        <>
            <SEO titleKey="homeTitle" descKey="homeDesc" />

            {/* HERO */}
            <section className="relative overflow-hidden">
                {heroImg && (
                    <div className="absolute inset-0 -z-20">
                        <img src={heroImg} alt="" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-br from-white/90 via-white/75 to-pink-50/85" />
                    </div>
                )}
                <div className="absolute inset-0 -z-10">
                    <div className="absolute top-0 -left-20 w-72 h-72 bg-pink-300/50 rounded-full blur-3xl" />
                    <div className="absolute top-20 right-0 w-96 h-96 bg-purple-300/45 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[36rem] h-72 bg-rose-200/40 rounded-full blur-3xl" />
                </div>
                <div className="max-w-6xl mx-auto px-4 md:px-8 pt-12 md:pt-16 pb-20 md:pb-28">
                    <div className="max-w-3xl mx-auto text-center">
                        <Logo
                            className="h-28 md:h-40 w-auto mx-auto mb-6 select-none drop-shadow-sm"
                            textSize="text-3xl"
                        />
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.25em] text-pink-600 bg-pink-100/70 px-3 py-1.5 rounded-full mb-6">
                            <Sparkles size={12} /> {t.home.heroEyebrow}
                        </span>
                        <h1 className="text-4xl md:text-6xl font-extrabold text-slate-800 tracking-tight leading-[1.1]">
                            {t.home.heroTitleA}{' '}
                            <span className="bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 bg-clip-text text-transparent">
                                {t.home.heroTitleB}
                            </span>
                        </h1>
                        <p className="mt-6 text-lg md:text-xl text-slate-500 font-medium leading-relaxed max-w-2xl mx-auto">
                            {t.home.heroSub}
                        </p>
                        <div className="mt-10 flex flex-wrap gap-3 justify-center">
                            <Link
                                to="/about"
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-pink-200 hover:shadow-xl hover:-translate-y-0.5 transition-all"
                            >
                                {t.home.ctaPrimary} <ArrowRight size={18} />
                            </Link>
                            <Link
                                to="/contact"
                                className="inline-flex items-center gap-2 bg-white text-slate-700 border border-pink-100 font-bold px-6 py-3.5 rounded-2xl shadow-sm hover:border-pink-200 hover:text-pink-600 transition-all"
                            >
                                {t.home.ctaSecondary}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* WHY */}
            <section className="max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-20">
                <SectionHeading
                    eyebrow="Why us"
                    title={t.home.whyTitle}
                    subtitle={t.home.whySub}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {features.map((f, i) => (
                        <FeatureCard key={i} icon={f.icon} title={f.title} description={f.desc} accent={f.accent} />
                    ))}
                </div>
            </section>

            {/* VIDEO (optional — only when Site Content has videoUrl) */}
            <VideoSection
                url={heroVideo}
                eyebrow={t.home.videoEyebrow}
                title={t.home.videoTitle}
                subtitle={t.home.videoSub}
            />

            {/* CURRICULUM TEASER */}
            <section className="max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-20">
                <SectionHeading
                    eyebrow="Curriculum"
                    title={t.home.curriculumTitle}
                    subtitle={t.home.curriculumSub}
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {t.curriculum.levels.map((lv, i) => (
                        <div key={i} className="bg-white rounded-3xl border border-pink-100/70 p-6 shadow-sm hover:shadow-lg transition-shadow">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center mb-4">
                                <BookOpen size={18} className="text-purple-500" />
                            </div>
                            <h3 className="text-lg font-extrabold text-slate-800 mb-1">{lv.name}</h3>
                            <p className="text-xs font-bold text-pink-500 uppercase tracking-wider mb-3">{lv.age}</p>
                            <p className="text-sm text-slate-500 leading-relaxed">{lv.focus}</p>
                        </div>
                    ))}
                </div>
                <div className="text-center mt-8">
                    <Link to="/curriculum" className="inline-flex items-center gap-1 text-sm font-bold text-purple-600 hover:text-pink-600 transition-colors">
                        {t.home.ctaPrimary} <ArrowRight size={14} />
                    </Link>
                </div>
            </section>

            {/* CLASS SCHEDULE (공개 수업이 있을 때만 렌더) */}
            <ScheduleSection />

            {/* LATEST NOTICES */}
            {latestNotices.length > 0 && (
                <section className="max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-20">
                    <div className="flex items-end justify-between flex-wrap gap-4 mb-10">
                        <div>
                            <span className="inline-block text-[11px] font-extrabold uppercase tracking-[0.25em] text-pink-500 mb-2">
                                Updates
                            </span>
                            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">
                                {t.home.noticesTitle}
                            </h2>
                        </div>
                        <Link to="/notices" className="inline-flex items-center gap-1 text-sm font-bold text-purple-600 hover:text-pink-600">
                            {t.home.noticesSee} <ArrowRight size={14} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {latestNotices.map((n) => (
                            <Link
                                key={n.id}
                                to="/notices"
                                className="bg-white rounded-2xl border border-pink-100/70 p-5 hover:border-pink-300 hover:shadow-md transition-all group"
                            >
                                <div className="flex items-center gap-1.5 text-xs font-bold text-pink-500 mb-3">
                                    <Calendar size={12} /> {n.publishedAt || ''}
                                </div>
                                <h3 className="text-sm font-bold text-slate-700 group-hover:text-purple-700 transition-colors line-clamp-2">
                                    {pickTitle(n)}
                                </h3>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* CTA BLOCK */}
            <section className="max-w-6xl mx-auto px-4 md:px-8 pb-20">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 p-10 md:p-14 text-center shadow-2xl shadow-pink-200">
                    <div className="absolute inset-0 -z-0 opacity-20">
                        <div className="absolute -top-10 -left-10 w-60 h-60 bg-white rounded-full blur-3xl" />
                        <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-white rounded-full blur-3xl" />
                    </div>
                    <div className="relative z-10">
                        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mb-3">
                            {t.home.ctaBlockTitle}
                        </h2>
                        <p className="text-white/90 font-medium mb-7 max-w-xl mx-auto">
                            {t.home.ctaBlockSub}
                        </p>
                        <Link
                            to="/contact"
                            className="inline-flex items-center gap-2 bg-white text-purple-700 font-extrabold px-6 py-3.5 rounded-2xl shadow-lg hover:-translate-y-0.5 transition-all"
                        >
                            {t.home.ctaSecondary} <ArrowRight size={18} />
                        </Link>
                    </div>
                </div>
            </section>
        </>
    );
}
