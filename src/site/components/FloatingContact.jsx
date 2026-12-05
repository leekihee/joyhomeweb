import React from 'react';
import { Phone } from 'lucide-react';
import { useSiteContent } from '../i18n/SiteContentContext';
import { SITE_INFO } from '../i18n/siteTranslations';
import { safeLinkUrl } from '../../utils/url';

// Recognize placeholder values like "— (Cập nhật sau / TBD)" so we don't render dead buttons.
const isMeaningful = (v) => {
    if (!v) return false;
    const s = String(v).trim();
    if (!s) return false;
    if (s.includes('TBD') || s.startsWith('—')) return false;
    return true;
};

const sanitizeTel = (raw) => String(raw || '').replace(/[^0-9+]/g, '');

const ZaloMark = ({ size = 26 }) => (
    <svg
        viewBox="0 0 48 48"
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
    >
        <path
            d="M10 16c0-3.3 2.7-6 6-6h16c3.3 0 6 2.7 6 6v10c0 3.3-2.7 6-6 6h-9.5l-5.7 4.2c-.6.4-1.4 0-1.4-.7v-3.5H16c-3.3 0-6-2.7-6-6V16z"
            fill="white"
        />
        <text
            x="24"
            y="26"
            textAnchor="middle"
            fontFamily="system-ui, -apple-system, 'Segoe UI', sans-serif"
            fontSize="11"
            fontWeight="800"
            fill="#0068FF"
        >
            Zalo
        </text>
    </svg>
);

export default function FloatingContact() {
    const { content } = useSiteContent();
    const c = content.contact || {};

    const phone = c.phone || SITE_INFO.phone;
    const zaloUrl = safeLinkUrl(c.zaloUrl || SITE_INFO.zaloUrl);

    const hasPhone = isMeaningful(phone);
    const hasZalo = isMeaningful(zaloUrl);

    if (!hasPhone && !hasZalo) return null;

    const btnBase =
        'relative w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-xl ring-2 ring-white/70 hover:shadow-2xl hover:-translate-y-0.5 transition-all';

    return (
        <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-40 flex flex-col gap-3">
            {hasPhone && (
                <a
                    href={`tel:${sanitizeTel(phone)}`}
                    aria-label="Call us"
                    title={phone}
                    className={`${btnBase} bg-red-500 hover:bg-red-600 text-white`}
                >
                    <span className="absolute inset-0 rounded-full bg-red-400 opacity-50 animate-ping" />
                    <Phone size={22} className="relative" />
                </a>
            )}
            {hasZalo && (
                <a
                    href={zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat on Zalo"
                    title="Zalo"
                    className={`${btnBase} bg-[#0068FF] hover:bg-[#0050cc]`}
                >
                    <ZaloMark size={28} />
                </a>
            )}
        </div>
    );
}
