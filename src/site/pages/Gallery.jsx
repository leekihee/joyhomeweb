import React, { useMemo, useState } from 'react';
import { Image as ImageIcon, X } from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import { useSiteContent } from '../i18n/SiteContentContext';
import SectionHeading from '../components/SectionHeading';
import SEO from '../components/SEO';

export default function Gallery() {
    const { t } = useSiteI18n();
    const { gallery } = useSiteContent();
    const [tab, setTab] = useState('all');
    const [lightbox, setLightbox] = useState(null); // url

    const tabs = [
        { id: 'all', label: t.gallery.tabAll },
        { id: 'classroom', label: t.gallery.tabClassroom },
        { id: 'event', label: t.gallery.tabEvent },
        { id: 'facility', label: t.gallery.tabFacility },
    ];

    const items = useMemo(() => {
        const filtered = tab === 'all' ? gallery : gallery.filter((g) => g.category === tab);
        return [...filtered].sort((a, b) => (b.takenAt || '').localeCompare(a.takenAt || ''));
    }, [gallery, tab]);

    const firstImage = items[0]?.url;

    return (
        <>
            <SEO titleKey="galleryTitle" descKey="galleryDesc" image={firstImage} />
            <section className="max-w-6xl mx-auto px-4 md:px-8 pt-16 md:pt-24 pb-8">
                <SectionHeading
                    eyebrow="Gallery"
                    title={t.gallery.title}
                    subtitle={t.gallery.subtitle}
                />
            </section>

            <section className="max-w-6xl mx-auto px-4 md:px-8 pb-6">
                <div className="flex flex-wrap items-center gap-2 justify-center">
                    {tabs.map((tb) => (
                        <button
                            key={tb.id}
                            onClick={() => setTab(tb.id)}
                            className={`px-4 py-2 text-sm font-bold rounded-full border transition-all ${
                                tab === tb.id
                                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white border-transparent shadow'
                                    : 'bg-white text-slate-500 border-pink-100 hover:border-pink-300 hover:text-pink-600'
                            }`}
                        >
                            {tb.label}
                        </button>
                    ))}
                </div>
            </section>

            <section className="max-w-6xl mx-auto px-4 md:px-8 pb-20">
                {items.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-pink-100/70 p-12 md:p-16 text-center">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center mb-4">
                            <ImageIcon size={28} className="text-pink-400" />
                        </div>
                        <p className="text-slate-500 font-medium">{t.gallery.empty}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {items.map((g) => (
                            <button
                                key={g.id}
                                onClick={() => setLightbox(g.url)}
                                className="group aspect-square rounded-2xl overflow-hidden border border-pink-100 bg-pink-50 relative"
                            >
                                <img
                                    src={g.url}
                                    alt={g.caption || ''}
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    loading="lazy"
                                />
                                {g.caption && (
                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent text-white text-xs font-semibold p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {g.caption}
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </section>

            {lightbox && (
                <div
                    className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setLightbox(null)}
                >
                    <button
                        className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full"
                        onClick={() => setLightbox(null)}
                        aria-label="Close"
                    >
                        <X size={22} />
                    </button>
                    <img
                        src={lightbox}
                        alt=""
                        className="max-w-full max-h-full rounded-xl shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            )}
        </>
    );
}
