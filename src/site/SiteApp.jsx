import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { SiteI18nProvider } from './i18n/SiteI18nContext';
import { SiteContentProvider } from './i18n/SiteContentContext';
import PublicLayout from './layout/PublicLayout';
import Home from './pages/Home';
import About from './pages/About';
import Curriculum from './pages/Curriculum';
import Gallery from './pages/Gallery';
import Notices from './pages/Notices';
import Homework from './pages/Homework';
import Contact from './pages/Contact';

export default function SiteApp() {
    return (
        <SiteI18nProvider>
            <SiteContentProvider>
                <Routes>
                    <Route element={<PublicLayout />}>
                        <Route index element={<Home />} />
                        <Route path="about" element={<About />} />
                        <Route path="curriculum" element={<Curriculum />} />
                        <Route path="gallery" element={<Gallery />} />
                        <Route path="notices" element={<Notices />} />
                        <Route path="homework" element={<Homework />} />
                        <Route path="contact" element={<Contact />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Route>
                </Routes>
            </SiteContentProvider>
        </SiteI18nProvider>
    );
}
