import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Mail, Phone, MapPin, Heart } from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import { useSiteContent } from '../i18n/SiteContentContext';
import { SITE_INFO } from '../i18n/siteTranslations';
import { safeLinkUrl } from '../../utils/url';

export default function PublicFooter() {
    const { t } = useSiteI18n();
    const { content } = useSiteContent();
    const c = content.contact || {};

    const address = c.address || SITE_INFO.address;
    const phone = c.phone || SITE_INFO.phone;
    const email = c.email || SITE_INFO.email;
    const facebookUrl = safeLinkUrl(c.facebookUrl || SITE_INFO.facebookUrl);

    const year = new Date().getFullYear();

    const quick = [
        { to: '/about', label: t.nav.about },
        { to: '/curriculum', label: t.nav.curriculum },
        { to: '/gallery', label: t.nav.gallery },
        { to: '/notices', label: t.nav.notices },
        { to: '/contact', label: t.nav.contact },
    ];

    return (
        <footer className="bg-gradient-to-br from-pink-50 via-white to-purple-50 border-t border-pink-100 mt-20">
            <div className="max-w-6xl mx-auto px-4 md:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
                    <div className="md:col-span-2 flex items-center gap-5">
                        <img
                            src="/logo-badge.png"
                            alt="JOYHOME English Center — Trung tâm Anh ngữ Việt Nam"
                            className="w-36 h-36 md:w-44 md:h-44 flex-shrink-0 select-none drop-shadow"
                            draggable={false}
                        />
                        <div>
                            <p className="text-sm text-slate-500 leading-relaxed mb-4 max-w-md">
                                {t.footer.tagline}
                            </p>
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-600 bg-white border border-pink-100 px-3 py-1.5 rounded-full">
                                <Heart size={12} className="fill-pink-500 text-pink-500" />
                                {t.brand.tagline}
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4">
                            {t.footer.quickLinks}
                        </h4>
                        <ul className="space-y-2">
                            {quick.map((q) => (
                                <li key={q.to}>
                                    <Link
                                        to={q.to}
                                        className="text-sm font-semibold text-slate-600 hover:text-pink-600 transition-colors"
                                    >
                                        {q.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-4">
                            {t.footer.contactUs}
                        </h4>
                        <ul className="space-y-2 text-sm text-slate-600 font-medium">
                            <li className="flex items-start gap-2">
                                <MapPin size={14} className="text-pink-400 mt-0.5 flex-shrink-0" />
                                <span>{address}</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone size={14} className="text-pink-400 flex-shrink-0" />
                                <span>{phone}</span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Mail size={14} className="text-pink-400 flex-shrink-0" />
                                <a href={`mailto:${email}`} className="hover:text-pink-600 transition-colors">
                                    {email}
                                </a>
                            </li>
                        </ul>

                        <h4 className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mt-6 mb-3">
                            {t.footer.followUs}
                        </h4>
                        <a
                            href={facebookUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm font-bold text-purple-600 bg-white border border-purple-100 hover:border-purple-300 hover:bg-purple-50 px-3 py-2 rounded-xl transition-all"
                        >
                            <Facebook size={16} /> Facebook
                        </a>
                    </div>
                </div>

                <div className="mt-12 pt-6 border-t border-pink-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-400 font-medium">
                    <span>© {year} JOYHOME English Center. {t.footer.rights}</span>
                    <Link to="/admin" className="hover:text-purple-600 transition-colors">
                        {t.nav.admin}
                    </Link>
                </div>
            </div>
        </footer>
    );
}
