import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, getCollection } from '../../lib/firebase';

const EMPTY_CONTENT = {
    hero: { imageUrl: '', videoUrl: '' },
    about: { facilityImages: [] },
    contact: {
        address: '',
        phone: '',
        email: '',
        facebookUrl: '',
        zaloUrl: '',
        mapEmbedUrl: '',
    },
};

const merge = (raw) => {
    if (!raw) return EMPTY_CONTENT;
    return {
        hero: { ...EMPTY_CONTENT.hero, ...(raw.hero || {}) },
        about: {
            ...EMPTY_CONTENT.about,
            ...(raw.about || {}),
            facilityImages: Array.isArray(raw.about?.facilityImages) ? raw.about.facilityImages : [],
        },
        contact: { ...EMPTY_CONTENT.contact, ...(raw.contact || {}) },
    };
};

const EMPTY_SCHEDULE = {
    regular: [],
    summer: [],
    summerPeriod: null,   // { start: 'YYYY-MM-DD', end: 'YYYY-MM-DD' }
    summerPublished: false,
};

const mergeSchedule = (raw) => {
    if (!raw) return EMPTY_SCHEDULE;
    return {
        regular: Array.isArray(raw.regular) ? raw.regular : [],
        summer: Array.isArray(raw.summer) ? raw.summer : [],
        summerPeriod: raw.summerPeriod || null,
        summerPublished: !!raw.summerPublished,
    };
};

const SiteContentContext = createContext({
    content: EMPTY_CONTENT,
    notices: [],
    homework: [],
    gallery: [],
    schedule: EMPTY_SCHEDULE,
    loading: false,
});

export const SiteContentProvider = ({ children }) => {
    const [content, setContent] = useState(EMPTY_CONTENT);
    const [notices, setNotices] = useState([]);
    const [homework, setHomework] = useState([]);
    const [gallery, setGallery] = useState([]);
    const [schedule, setSchedule] = useState(EMPTY_SCHEDULE);
    const [loading, setLoading] = useState(!!db);

    useEffect(() => {
        if (!db) {
            setLoading(false);
            return;
        }

        const mapDocs = (snap) => snap.docs.map((d) => ({ ...d.data(), id: d.id }));
        const unsubs = [];

        try {
            const contentRef = doc(getCollection('siteContent'), 'main');
            unsubs.push(onSnapshot(
                contentRef,
                (snap) => setContent(merge(snap.exists() ? snap.data() : null)),
                (err) => console.warn('siteContent read failed (rules?):', err.message)
            ));

            unsubs.push(onSnapshot(
                getCollection('notices'),
                (snap) => setNotices(mapDocs(snap)),
                (err) => console.warn('notices read failed:', err.message)
            ));

            unsubs.push(onSnapshot(
                getCollection('homework'),
                (snap) => setHomework(mapDocs(snap)),
                (err) => console.warn('homework read failed:', err.message)
            ));

            unsubs.push(onSnapshot(
                getCollection('gallery'),
                (snap) => setGallery(mapDocs(snap)),
                (err) => console.warn('gallery read failed:', err.message)
            ));

            const scheduleRef = doc(getCollection('publicSchedule'), 'main');
            unsubs.push(onSnapshot(
                scheduleRef,
                (snap) => setSchedule(mergeSchedule(snap.exists() ? snap.data() : null)),
                (err) => console.warn('publicSchedule read failed (rules?):', err.message)
            ));
        } catch (e) {
            console.warn('siteContent context init failed:', e);
        } finally {
            setLoading(false);
        }

        return () => unsubs.forEach((u) => { try { u(); } catch (e) { /* ignore */ } });
    }, []);

    return (
        <SiteContentContext.Provider value={{ content, notices, homework, gallery, schedule, loading }}>
            {children}
        </SiteContentContext.Provider>
    );
};

export const useSiteContent = () => useContext(SiteContentContext);
