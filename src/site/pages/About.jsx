import React from 'react';
import { Heart, Target, Camera } from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import { useSiteContent } from '../i18n/SiteContentContext';
import SectionHeading from '../components/SectionHeading';
import SEO from '../components/SEO';

export default function About() {
    const { t } = useSiteI18n();
    const { content } = useSiteContent();
    const facilityImages = (content.about?.facilityImages || []).filter(Boolean);
    const slots = facilityImages.length > 0
        ? facilityImages
        : [null, null, null, null, null, null];

    return (
        <>
            <SEO titleKey="aboutTitle" descKey="aboutDesc" />
            <section className="max-w-6xl mx-auto px-4 md:px-8 pt-16 md:pt-24 pb-12">
                <SectionHeading
                    eyebrow="About us"
                    title={t.about.title}
                    subtitle={t.about.subtitle}
                />
            </section>

            <section className="max-w-4xl mx-auto px-4 md:px-8 pb-16">
                <div className="bg-white rounded-3xl border border-pink-100/70 p-8 md:p-12 shadow-sm">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-100 to-pink-50 flex items-center justify-center">
                            <Heart size={22} className="text-pink-500" />
                        </div>
                        <h2 className="text-xl md:text-2xl font-extrabold text-slate-800">
                            {t.about.storyTitle}
                        </h2>
                    </div>
                    <p className="text-slate-600 leading-relaxed md:text-lg">
                        {t.about.storyBody}
                    </p>
                </div>
            </section>

            <section className="max-w-4xl mx-auto px-4 md:px-8 pb-16">
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-8 md:p-12 border border-purple-100/70">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                            <Target size={22} className="text-purple-500" />
                        </div>
                        <h2 className="text-xl md:text-2xl font-extrabold text-slate-800">
                            {t.about.missionTitle}
                        </h2>
                    </div>
                    <p className="text-slate-700 leading-relaxed md:text-lg">
                        {t.about.missionBody}
                    </p>
                </div>
            </section>

            <section className="max-w-6xl mx-auto px-4 md:px-8 pb-20">
                <SectionHeading
                    eyebrow="Facilities"
                    title={t.about.facilitiesTitle}
                    subtitle={t.about.facilitiesSub}
                />
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {slots.map((url, i) => (
                        <div
                            key={i}
                            className="aspect-[4/3] rounded-2xl border border-pink-100 overflow-hidden bg-gradient-to-br from-pink-100/70 to-purple-100/70 flex items-center justify-center text-pink-300"
                        >
                            {url ? (
                                <img src={url} alt={`Facility ${i + 1}`} className="w-full h-full object-cover" />
                            ) : (
                                <Camera size={32} />
                            )}
                        </div>
                    ))}
                </div>
                {facilityImages.length === 0 && (
                    <p className="text-center text-xs text-slate-400 mt-4 font-medium">
                        * Photos will be uploaded from the admin panel.
                    </p>
                )}
            </section>
        </>
    );
}
