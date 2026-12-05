import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PublicHeader from './PublicHeader';
import PublicFooter from './PublicFooter';
import FloatingContact from '../components/FloatingContact';

export default function PublicLayout() {
    const { pathname } = useLocation();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    }, [pathname]);

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-br from-pink-100/60 via-rose-50/40 to-purple-100/60 text-slate-700 font-sans selection:bg-pink-100 selection:text-pink-700">
            <PublicHeader />
            <main className="flex-1">
                <Outlet />
            </main>
            <PublicFooter />
            <FloatingContact />
        </div>
    );
}
