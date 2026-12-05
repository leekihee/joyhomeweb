import React, { useState } from 'react';

/**
 * Site logo with graceful fallback.
 * If /logo.png is missing or fails to load, falls back to the original
 * "JOYHOME ENGLISH" text logo so the layout never breaks.
 *
 * Place your logo file at:  public/logo.png   (recommended ~1200px wide, transparent background)
 */
export default function Logo({
    className = 'h-10 md:h-12 w-auto select-none',
    textSize = 'text-xl',
    showCenterTag = false,
}) {
    const [imgOk, setImgOk] = useState(true);

    if (imgOk) {
        return (
            <img
                src="/logo.png"
                alt="JOYHOME English Center"
                className={className}
                onError={() => setImgOk(false)}
                draggable={false}
            />
        );
    }

    // Text fallback (matches the old header style)
    return (
        <span className={`inline-flex items-baseline gap-2 ${textSize} font-extrabold tracking-tight`}>
            <span>
                <span className="text-green-500">JOYHOME</span>
                <span className="text-slate-700 ml-1">ENGLISH</span>
            </span>
            {showCenterTag && (
                <span className="hidden sm:inline text-[9px] font-bold text-pink-400 tracking-[0.25em] uppercase">
                    English Center
                </span>
            )}
        </span>
    );
}
