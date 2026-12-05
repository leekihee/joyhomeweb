import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import { useSiteContent } from '../i18n/SiteContentContext';

const BRAND = 'JOYHOME English Center';

/**
 * Per-page SEO + Open Graph + Twitter card.
 *
 * Props:
 *   titleKey  — key in t.seo.*Title (e.g. "homeTitle"). Optional; brand only if missing.
 *   descKey   — key in t.seo.*Desc. Optional; falls back to t.seo.defaultDesc.
 *   image     — explicit og:image URL. Defaults to siteContent.hero.imageUrl.
 *   pathname  — explicit canonical path (defaults to current location).
 */
export default function SEO({ titleKey, descKey, image, pathname }) {
    const { t, lang } = useSiteI18n();
    const { content } = useSiteContent();
    const seo = t.seo || {};

    const pageTitle = titleKey ? seo[titleKey] : null;
    const title = pageTitle ? `${pageTitle} · ${BRAND}` : BRAND;
    const description = (descKey && seo[descKey]) || seo.defaultDesc || '';
    const ogImage = image || content.hero?.imageUrl || '';

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const path = pathname || (typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonical = origin ? `${origin}${path}` : undefined;

    return (
        <Helmet>
            <html lang={lang} />
            <title>{title}</title>
            <meta name="description" content={description} />
            {canonical && <link rel="canonical" href={canonical} />}

            <meta property="og:site_name" content={BRAND} />
            <meta property="og:type" content="website" />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:locale" content={lang === 'vi' ? 'vi_VN' : 'en_US'} />
            {canonical && <meta property="og:url" content={canonical} />}
            {ogImage && <meta property="og:image" content={ogImage} />}

            <meta name="twitter:card" content={ogImage ? 'summary_large_image' : 'summary'} />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            {ogImage && <meta name="twitter:image" content={ogImage} />}
        </Helmet>
    );
}
