import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Facebook, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { addDoc } from 'firebase/firestore';
import { db, getCollection } from '../../lib/firebase';
import { useSiteI18n } from '../i18n/SiteI18nContext';
import { useSiteContent } from '../i18n/SiteContentContext';
import { SITE_INFO } from '../i18n/siteTranslations';
import { safeLinkUrl, safeEmbedUrl, MAP_EMBED_HOSTS } from '../../utils/url';
import SectionHeading from '../components/SectionHeading';
import SEO from '../components/SEO';
import FacebookPagePlugin from '../components/FacebookPagePlugin';

// firestore.rules 의 isValidContactRequest() 와 동일한 상한.
// 여기서 먼저 막아야 규칙에 튕겼을 때 나오는 permission-denied 대신 이유를 보여줄 수 있다.
const LIMITS = { name: 80, phone: 40, child: 80, message: 2000 };

// 서버 측 레이트리밋은 App Check / Cloud Functions 몫이다.
// 이 쿨다운은 연타·실수 재전송과 단순 스팸만 막는다.
const COOLDOWN_MS = 3 * 60 * 1000;
const COOLDOWN_KEY = 'joyhome_contact_last_submit';

const readLastSubmit = () => {
    try {
        return Number(localStorage.getItem(COOLDOWN_KEY)) || 0;
    } catch (e) {
        return 0;
    }
};

const markSubmitted = () => {
    try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
    } catch (e) {
        /* 프라이빗 모드 등에서 실패해도 전송 자체는 막지 않는다 */
    }
};

export default function Contact() {
    const { t } = useSiteI18n();
    const { content } = useSiteContent();
    const c = content.contact || {};

    const address = c.address || SITE_INFO.address;
    const phone = c.phone || SITE_INFO.phone;
    const email = c.email || SITE_INFO.email;
    const facebookUrl = safeLinkUrl(c.facebookUrl || SITE_INFO.facebookUrl);
    const mapEmbedUrl = safeEmbedUrl(c.mapEmbedUrl || SITE_INFO.mapEmbedUrl, MAP_EMBED_HOSTS);

    const [form, setForm] = useState({ name: '', phone: '', child: '', message: '' });
    const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
    const [errorMsg, setErrorMsg] = useState('');

    // 입력 단계에서 상한을 넘기지 못하게 자른다.
    const setField = (key) => (e) =>
        setForm((prev) => ({ ...prev, [key]: e.target.value.slice(0, LIMITS[key]) }));

    const onSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            name: form.name.trim(),
            phone: form.phone.trim(),
            child: form.child.trim(),
            message: form.message.trim(),
        };

        if (!payload.name || !payload.message) {
            setStatus('error');
            setErrorMsg(t.contact.formMissingFields);
            return;
        }
        if (Object.entries(LIMITS).some(([key, max]) => payload[key].length > max)) {
            setStatus('error');
            setErrorMsg(t.contact.formTooLong);
            return;
        }
        if (Date.now() - readLastSubmit() < COOLDOWN_MS) {
            setStatus('error');
            setErrorMsg(t.contact.formCooldown);
            return;
        }
        if (!db) {
            setStatus('error');
            setErrorMsg(t.contact.formOfflineNote);
            return;
        }

        setStatus('submitting');
        setErrorMsg('');
        try {
            await addDoc(getCollection('contactRequests'), {
                ...payload,
                status: 'new',
                createdAt: Date.now(),
            });
            markSubmitted();
            setStatus('success');
            setForm({ name: '', phone: '', child: '', message: '' });
        } catch (err) {
            // Firestore 원문에는 경로·규칙 정보가 섞여 있어 방문자에게 노출하지 않는다.
            console.error('Contact form submit failed:', err);
            setStatus('error');
            setErrorMsg(t.contact.formError);
        }
    };

    const info = [
        { icon: MapPin, label: t.contact.addressLabel, value: address },
        { icon: Phone, label: t.contact.phoneLabel, value: phone },
        { icon: Mail, label: t.contact.emailLabel, value: email },
        { icon: Clock, label: t.contact.hoursLabel, value: t.contact.hoursValue },
    ];

    return (
        <>
            <SEO titleKey="contactTitle" descKey="contactDesc" />
            <section className="max-w-6xl mx-auto px-4 md:px-8 pt-16 md:pt-24 pb-8">
                <SectionHeading
                    eyebrow="Contact"
                    title={t.contact.title}
                    subtitle={t.contact.subtitle}
                />
            </section>

            <section className="max-w-6xl mx-auto px-4 md:px-8 pb-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Info card */}
                    <div className="bg-white rounded-3xl border border-pink-100/70 p-7 md:p-9 shadow-sm">
                        <ul className="space-y-5">
                            {info.map((it, i) => (
                                <li key={i} className="flex items-start gap-4">
                                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                                        <it.icon size={18} className="text-pink-500" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">
                                            {it.label}
                                        </p>
                                        <p className="text-sm md:text-base font-bold text-slate-700 break-words">
                                            {it.value}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>

                        <div className="mt-8 pt-6 border-t border-pink-100">
                            <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-3">
                                {t.contact.socialLabel}
                            </p>
                            <a
                                href={facebookUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-sm font-bold text-purple-600 bg-purple-50 hover:bg-purple-100 border border-purple-100 px-4 py-2.5 rounded-xl transition-all"
                            >
                                <Facebook size={16} /> Facebook
                            </a>
                        </div>
                    </div>

                    {/* Form card */}
                    <div className="bg-gradient-to-br from-pink-50 to-purple-50 rounded-3xl border border-pink-100/70 p-7 md:p-9">
                        <h3 className="text-lg font-extrabold text-slate-800 mb-1">
                            {t.contact.formTitle}
                        </h3>
                        <p className="text-xs text-slate-500 mb-6 font-medium">
                            {db ? t.contact.formNote : t.contact.formOfflineNote}
                        </p>

                        {status === 'success' && (
                            <div className="mb-4 bg-green-50 border border-green-200 text-green-700 p-3 rounded-xl text-sm font-bold flex items-start gap-2">
                                <CheckCircle2 size={16} className="mt-0.5 flex-shrink-0" />
                                <span>{t.contact.formSuccess}</span>
                            </div>
                        )}
                        {status === 'error' && (
                            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-sm font-bold flex items-start gap-2">
                                <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                                <span>{errorMsg || t.contact.formError}</span>
                            </div>
                        )}

                        <form onSubmit={onSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
                                    {t.contact.formName}
                                </label>
                                <input
                                    type="text"
                                    maxLength={LIMITS.name}
                                    value={form.name}
                                    onChange={setField('name')}
                                    disabled={status === 'submitting'}
                                    className="w-full p-3 bg-white border border-pink-100 rounded-xl outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100 transition-all font-medium text-slate-700 disabled:opacity-60"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
                                        {t.contact.formPhone}
                                    </label>
                                    <input
                                        type="tel"
                                        maxLength={LIMITS.phone}
                                        value={form.phone}
                                        onChange={setField('phone')}
                                        disabled={status === 'submitting'}
                                        className="w-full p-3 bg-white border border-pink-100 rounded-xl outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100 transition-all font-medium text-slate-700 disabled:opacity-60"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
                                        {t.contact.formChild}
                                    </label>
                                    <input
                                        type="text"
                                        maxLength={LIMITS.child}
                                        value={form.child}
                                        onChange={setField('child')}
                                        disabled={status === 'submitting'}
                                        className="w-full p-3 bg-white border border-pink-100 rounded-xl outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100 transition-all font-medium text-slate-700 disabled:opacity-60"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
                                    {t.contact.formMessage}
                                </label>
                                <textarea
                                    rows={4}
                                    maxLength={LIMITS.message}
                                    value={form.message}
                                    onChange={setField('message')}
                                    disabled={status === 'submitting'}
                                    className="w-full p-3 bg-white border border-pink-100 rounded-xl outline-none focus:border-pink-400 focus:ring-4 focus:ring-pink-100 transition-all font-medium text-slate-700 resize-none disabled:opacity-60"
                                />
                                <p className="mt-1 text-right text-[11px] font-bold text-slate-300">
                                    {form.message.length} / {LIMITS.message}
                                </p>
                            </div>
                            <button
                                type="submit"
                                disabled={status === 'submitting'}
                                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-pink-100 hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {status === 'submitting'
                                    ? <><Loader2 size={16} className="animate-spin" /> {t.contact.formSending}</>
                                    : <><Send size={16} /> {t.contact.formSubmit}</>}
                            </button>
                        </form>
                    </div>
                </div>

                {(mapEmbedUrl || facebookUrl) && (
                    <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {mapEmbedUrl && (
                            <div className="rounded-3xl overflow-hidden border border-pink-100 shadow-sm bg-white">
                                <iframe
                                    src={mapEmbedUrl}
                                    title="Map"
                                    className="w-full h-80 lg:h-[34rem]"
                                    style={{ border: 0 }}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    allowFullScreen
                                />
                            </div>
                        )}
                        {facebookUrl && (
                            <FacebookPagePlugin pageUrl={facebookUrl} label={t.contact.socialLabel} />
                        )}
                    </div>
                )}
            </section>
        </>
    );
}
