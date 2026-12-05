// src/utils/url.js
//
// 관리자가 SiteContent 화면에서 입력한 값(facebookUrl / zaloUrl / mapEmbedUrl /
// hero videoUrl)과 업로드 결과 URL 이 Firestore 를 거쳐 그대로 href·src 로 들어간다.
// `javascript:` 같은 스킴이 섞이면 저장형 XSS 가 되므로 렌더 직전에 여기서 거른다.

const LINK_SCHEMES = ['http:', 'https:', 'mailto:', 'tel:'];

/**
 * 문자열을 URL 로 해석한다. 해석 불가면 null.
 * WHATWG URL 파서가 탭/개행을 먼저 제거하므로 `java\tscript:` 우회도 막힌다.
 */
const parseUrl = (raw) => {
    if (!raw) return null;
    const trimmed = String(raw).trim();
    if (!trimmed) return null;
    try {
        // base 를 주면 '/notices' 같은 상대 경로도 http(s) 로 해석된다.
        return new URL(trimmed, window.location.origin);
    } catch (e) {
        return null;
    }
};

/**
 * <a href> 용. 허용 스킴이 아니면 fallback(기본 빈 문자열)을 돌려준다.
 * @param {string} raw
 * @param {string} [fallback]
 * @returns {string}
 */
export const safeLinkUrl = (raw, fallback = '') => {
    const url = parseUrl(raw);
    if (!url) return fallback;
    return LINK_SCHEMES.includes(url.protocol) ? url.href : fallback;
};

/**
 * <iframe src> / <video src> 용. https 만 허용한다.
 * hosts 를 주면 해당 호스트(또는 서브도메인)로 한 번 더 좁힌다.
 * @param {string} raw
 * @param {string[]} [hosts] 예: ['google.com']
 * @returns {string}
 */
export const safeEmbedUrl = (raw, hosts) => {
    const url = parseUrl(raw);
    if (!url || url.protocol !== 'https:') return '';
    if (!hosts || hosts.length === 0) return url.href;

    const host = url.hostname.toLowerCase();
    const allowed = hosts.some((h) => host === h || host.endsWith(`.${h}`));
    return allowed ? url.href : '';
};

/** 지도 임베드로 허용할 호스트 */
export const MAP_EMBED_HOSTS = ['google.com', 'openstreetmap.org'];

/** 동영상 임베드로 허용할 호스트 */
export const VIDEO_EMBED_HOSTS = ['youtube.com', 'youtube-nocookie.com', 'youtu.be'];
