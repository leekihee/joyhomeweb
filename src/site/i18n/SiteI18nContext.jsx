import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { SITE_T } from './siteTranslations';

const STORAGE_KEY = 'joyhome_site_lang';
const SUPPORTED = ['vi', 'en'];
const DEFAULT_LANG = 'vi';

const SiteI18nContext = createContext({
    lang: DEFAULT_LANG,
    setLang: () => {},
    t: SITE_T[DEFAULT_LANG],
});

const readInitialLang = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored && SUPPORTED.includes(stored)) return stored;
    } catch (e) { /* ignore */ }
    return DEFAULT_LANG;
};

export const SiteI18nProvider = ({ children }) => {
    const [lang, setLangState] = useState(readInitialLang);

    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }
        if (typeof document !== 'undefined') {
            document.documentElement.lang = lang;
        }
    }, [lang]);

    const setLang = (next) => {
        if (SUPPORTED.includes(next)) setLangState(next);
    };

    const value = useMemo(() => ({
        lang,
        setLang,
        t: SITE_T[lang] || SITE_T[DEFAULT_LANG],
        supported: SUPPORTED,
    }), [lang]);

    return (
        <SiteI18nContext.Provider value={value}>
            {children}
        </SiteI18nContext.Provider>
    );
};

export const useSiteI18n = () => useContext(SiteI18nContext);
