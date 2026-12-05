import React from 'react';

export default function FeatureCard({ icon: Icon, title, description, accent = 'pink' }) {
    const palettes = {
        pink: 'from-pink-100 to-pink-50 text-pink-500',
        purple: 'from-purple-100 to-purple-50 text-purple-500',
        green: 'from-green-100 to-green-50 text-green-500',
        rose: 'from-rose-100 to-rose-50 text-rose-500',
    };
    const palette = palettes[accent] || palettes.pink;

    return (
        <div className="group bg-white border border-pink-100/70 rounded-3xl p-6 md:p-7 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${palette} flex items-center justify-center mb-5 shadow-inner`}>
                {Icon && <Icon size={22} />}
            </div>
            <h3 className="text-lg font-extrabold text-slate-800 mb-2 group-hover:text-purple-600 transition-colors">
                {title}
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed">
                {description}
            </p>
        </div>
    );
}
