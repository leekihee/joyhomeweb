import React, { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X, Lock } from 'lucide-react';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import Logo from '../components/Logo';

const navItems = (t) => [
    { to: '/', label: t.nav.home, end: true },
    { to: '/about', label: t.nav.about },
    { to: '/curriculum', label: t.nav.curriculum },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/notices', label: t.nav.notices },
    { to: '/homework', label: t.nav.homework },
    { to: '/contact', label: t.nav.contact },
];

export default function PublicHeader() {
    const { t } = useSiteI18n();
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const location = useLocation();

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => { setOpen(false); }, [location.pathname]);

    const items = navItems(t);

    const linkBase = 'px-3 py-2 text-sm font-bold rounded-lg transition-colors whitespace-nowrap';
    const linkClass = ({ isActive }) => `${linkBase} ${
        isActive
            ? 'text-purple-700 bg-pink-50'
            : 'text-slate-500 hover:text-pink-600 hover:bg-pink-50/60'
    }`;

    return (
        <header className={`sticky top-0 z-40 transition-all ${
            scrolled
                ? 'bg-white/85 backdrop-blur-md shadow-sm border-b border-pink-100'
                : 'bg-white/60 backdrop-blur border-b border-transparent'
        }`}>
            <div className="max-w-6xl mx-auto px-4 md:px-8">
                <div className="flex items-center justify-between h-20 md:h-24">
                    <Link to="/" className="flex items-center gap-2 group">
                        <Logo className="h-14 md:h-20 w-auto select-none" textSize="text-2xl" showCenterTag />
                    </Link>

                    <nav className="hidden xl:flex items-center gap-1">
                        {items.map((it) => (
                            <NavLink key={it.to} to={it.to} end={it.end} className={linkClass}>
                                {it.label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2">
                        <LanguageSwitcher />
                        <Link
                            to="/admin"
                            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-purple-600 bg-white border border-slate-200 hover:border-purple-200 px-3 py-1.5 rounded-xl shadow-sm transition-all whitespace-nowrap"
                            title={t.nav.admin}
                        >
                            <Lock size={13} /> {t.nav.admin}
                        </Link>
                        <button
                            onClick={() => setOpen((v) => !v)}
                            className="xl:hidden p-2 rounded-lg text-slate-500 hover:text-pink-600 hover:bg-pink-50"
                            aria-label="Toggle menu"
                        >
                            {open ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>
            </div>

            {open && (
                <div className="xl:hidden bg-white border-t border-pink-100 shadow-lg">
                    <nav className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
                        {items.map((it) => (
                            <NavLink
                                key={it.to}
                                to={it.to}
                                end={it.end}
                                className={({ isActive }) => `px-4 py-3 rounded-xl text-sm font-bold ${
                                    isActive
                                        ? 'text-purple-700 bg-pink-50'
                                        : 'text-slate-600 hover:bg-pink-50/60'
                                }`}
                            >
                                {it.label}
                            </NavLink>
                        ))}
                        <Link
                            to="/admin"
                            className="mt-2 px-4 py-3 rounded-xl text-sm font-bold text-slate-500 border border-slate-200 hover:border-purple-200 hover:text-purple-600 inline-flex items-center gap-2"
                        >
                            <Lock size={14} /> {t.nav.admin}
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    );
}
