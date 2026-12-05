import React from 'react';
import SectionHeading from './SectionHeading';
import { safeEmbedUrl, VIDEO_EMBED_HOSTS } from '../../utils/url';

const isYouTube = (url) => /youtube\.com|youtu\.be/.test(url || '');

// 정규식이 빗나갔을 때 원본 URL 을 그대로 iframe 에 넘기면 임의 오리진이 임베드된다.
// 반드시 YouTube 호스트로 좁힌 뒤 반환한다.
const toYouTubeEmbed = (url) => {
    if (!url) return '';
    const m = url.match(/(?:v=|youtu\.be\/|\/embed\/)([\w-]{11})/);
    return m ? `https://www.youtube.com/embed/${m[1]}` : '';
};

export default function VideoSection({ url, eyebrow, title, subtitle }) {
    const embedUrl = isYouTube(url)
        ? safeEmbedUrl(toYouTubeEmbed(url), VIDEO_EMBED_HOSTS)
        : safeEmbedUrl(url);

    if (!embedUrl) return null;

    return (
        <section className="max-w-5xl mx-auto px-4 md:px-8 py-16 md:py-20">
            <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
            <div className="relative rounded-3xl overflow-hidden border border-pink-100 shadow-xl bg-slate-900 aspect-video">
                {isYouTube(url) ? (
                    <iframe
                        src={embedUrl}
                        className="absolute inset-0 w-full h-full"
                        title="JOYHOME video"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <video
                        src={embedUrl}
                        controls
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                )}
            </div>
        </section>
    );
}
