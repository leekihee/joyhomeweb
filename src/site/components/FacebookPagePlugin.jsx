import React from 'react';
import { Facebook } from 'lucide-react';

const buildEmbedUrl = (pageUrl) => {
    if (!pageUrl) return '';
    const encoded = encodeURIComponent(pageUrl);
    return `https://www.facebook.com/plugins/page.php?href=${encoded}&tabs=timeline&width=340&height=500&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`;
};

export default function FacebookPagePlugin({ pageUrl, label = 'Facebook' }) {
    if (!pageUrl) return null;

    return (
        <div className="bg-white rounded-3xl border border-pink-100/70 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Facebook size={18} className="text-blue-600" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-800">{label}</h3>
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-100">
                <iframe
                    src={buildEmbedUrl(pageUrl)}
                    width="100%"
                    height="500"
                    style={{ border: 'none', overflow: 'hidden', display: 'block' }}
                    scrolling="no"
                    frameBorder="0"
                    allowFullScreen
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                    title="Facebook page"
                />
            </div>
        </div>
    );
}
