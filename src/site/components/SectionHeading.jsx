import React from 'react';

export default function SectionHeading({ eyebrow, title, subtitle, align = 'center', className = '' }) {
    const alignment = align === 'left' ? 'text-left items-start' : 'text-center items-center';
    return (
        <div className={`flex flex-col ${alignment} mb-10 md:mb-14 ${className}`}>
            {eyebrow && (
                <span className="inline-block text-[11px] font-extrabold uppercase tracking-[0.25em] text-pink-500 mb-3">
                    {eyebrow}
                </span>
            )}
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 tracking-tight leading-tight max-w-3xl">
                {title}
            </h2>
            {subtitle && (
                <p className="mt-3 text-slate-500 font-medium max-w-2xl leading-relaxed">
                    {subtitle}
                </p>
            )}
            <div className={`mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-pink-400 to-purple-500 ${align === 'left' ? '' : 'mx-auto'}`} />
        </div>
    );
}
