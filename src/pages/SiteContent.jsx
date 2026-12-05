import React, { useEffect, useState } from 'react';
import {
    Image as ImageIcon, Video, MapPin, Phone, Mail, Facebook,
    Save, ExternalLink, Building2, Home as HomeIcon, Check, Loader2, MessageCircle
} from 'lucide-react';

const FACILITY_SLOTS = 6;

const emptyContent = () => ({
    hero: { imageUrl: '', videoUrl: '' },
    about: { facilityImages: Array(FACILITY_SLOTS).fill('') },
    contact: {
        address: '',
        phone: '',
        email: '',
        facebookUrl: '',
        zaloUrl: '',
        mapEmbedUrl: '',
    },
});

const normalize = (raw) => {
    const base = emptyContent();
    if (!raw) return base;
    const facilities = Array.isArray(raw.about?.facilityImages) ? raw.about.facilityImages : [];
    return {
        hero: {
            imageUrl: raw.hero?.imageUrl ?? '',
            videoUrl: raw.hero?.videoUrl ?? '',
        },
        about: {
            facilityImages: Array.from({ length: FACILITY_SLOTS }, (_, i) => facilities[i] ?? ''),
        },
        contact: {
            address: raw.contact?.address ?? '',
            phone: raw.contact?.phone ?? '',
            email: raw.contact?.email ?? '',
            facebookUrl: raw.contact?.facebookUrl ?? '',
            zaloUrl: raw.contact?.zaloUrl ?? '',
            mapEmbedUrl: raw.contact?.mapEmbedUrl ?? '',
        },
    };
};

const SectionCard = ({ icon: Icon, title, description, children }) => (
    <section className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8">
        <header className="flex items-start gap-4 mb-6">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                <Icon size={20} className="text-purple-500" />
            </div>
            <div>
                <h2 className="text-lg font-extrabold text-slate-800">{title}</h2>
                {description && (
                    <p className="text-xs text-slate-400 font-medium mt-0.5">{description}</p>
                )}
            </div>
        </header>
        <div className="space-y-4">{children}</div>
    </section>
);

const LabeledInput = ({ label, hint, value, onChange, placeholder, type = 'text', textarea = false }) => (
    <div>
        <label className="block text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-1 ml-1">
            {label}
        </label>
        {textarea ? (
            <textarea
                rows={3}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-50 transition-all font-medium text-slate-700 text-sm resize-y"
            />
        ) : (
            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-50 transition-all font-medium text-slate-700 text-sm"
            />
        )}
        {hint && <p className="text-[11px] text-slate-400 mt-1 ml-1">{hint}</p>}
    </div>
);

const ImagePreview = ({ url }) => {
    if (!url) {
        return (
            <div className="w-full aspect-video rounded-xl bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-slate-300">
                <ImageIcon size={28} />
            </div>
        );
    }
    return (
        <div className="w-full aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
            <img src={url} alt="preview" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        </div>
    );
};

export default function SiteContent({ siteContent, onSave }) {
    const [form, setForm] = useState(emptyContent);
    const [saving, setSaving] = useState(false);
    const [savedAt, setSavedAt] = useState(0);
    const [dirty, setDirty] = useState(false);

    useEffect(() => {
        setForm(normalize(siteContent));
        setDirty(false);
    }, [siteContent]);

    const update = (path, value) => {
        setForm((prev) => {
            const next = { ...prev, hero: { ...prev.hero }, about: { ...prev.about, facilityImages: [...prev.about.facilityImages] }, contact: { ...prev.contact } };
            const segments = path.split('.');
            let cursor = next;
            for (let i = 0; i < segments.length - 1; i++) cursor = cursor[segments[i]];
            cursor[segments[segments.length - 1]] = value;
            return next;
        });
        setDirty(true);
    };

    const updateFacility = (index, value) => {
        setForm((prev) => {
            const facilityImages = [...prev.about.facilityImages];
            facilityImages[index] = value;
            return { ...prev, about: { ...prev.about, facilityImages } };
        });
        setDirty(true);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            await onSave(form);
            setSavedAt(Date.now());
            setDirty(false);
        } catch (e) {
            alert(`Save failed: ${e.message}`);
        } finally {
            setSaving(false);
        }
    };

    const recentlySaved = savedAt > 0 && Date.now() - savedAt < 3000;

    return (
        <div className="space-y-6">
            <header className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 tracking-tight">Site Content</h1>
                    <p className="text-sm text-slate-500 font-medium mt-1">
                        Manage images, videos and contact information shown on the public website.
                    </p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving || !dirty}
                    className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold shadow-lg transition-all ${
                        dirty && !saving
                            ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-pink-200 hover:-translate-y-0.5'
                            : 'bg-slate-100 text-slate-400 shadow-none cursor-not-allowed'
                    }`}
                >
                    {saving ? <Loader2 size={18} className="animate-spin" /> : recentlySaved ? <Check size={18} /> : <Save size={18} />}
                    {saving ? 'Saving…' : recentlySaved ? 'Saved' : 'Save All'}
                </button>
            </header>

            {/* HERO */}
            <SectionCard
                icon={HomeIcon}
                title="Home — Hero Section"
                description="Background image or video shown at the top of the homepage."
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <LabeledInput
                            label="Hero Image URL"
                            value={form.hero.imageUrl}
                            onChange={(v) => update('hero.imageUrl', v)}
                            placeholder="https://… (jpg/png/webp)"
                            hint="Recommended: 1920×1080 or larger. Leave empty to keep the default gradient."
                        />
                        <div className="mt-3"><ImagePreview url={form.hero.imageUrl} /></div>
                    </div>
                    <div>
                        <LabeledInput
                            label="Hero Video URL"
                            value={form.hero.videoUrl}
                            onChange={(v) => update('hero.videoUrl', v)}
                            placeholder="https://www.youtube.com/embed/…  or  https://…/video.mp4"
                            hint="Optional. YouTube embed URLs are supported. Plays muted on autoplay."
                        />
                        <div className="mt-3 w-full aspect-video rounded-xl bg-slate-50 border border-dashed border-slate-200 flex items-center justify-center text-slate-300">
                            <Video size={28} />
                        </div>
                    </div>
                </div>
            </SectionCard>

            {/* FACILITIES */}
            <SectionCard
                icon={Building2}
                title="About — Facility Photos"
                description={`Up to ${FACILITY_SLOTS} images displayed in the “Our space” grid on the About page.`}
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {form.about.facilityImages.map((url, i) => (
                        <div key={i} className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                            <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-2 ml-1">Slot {i + 1}</p>
                            <ImagePreview url={url} />
                            <input
                                type="text"
                                value={url}
                                onChange={(e) => updateFacility(i, e.target.value)}
                                placeholder="https://…"
                                className="mt-2 w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-50"
                            />
                        </div>
                    ))}
                </div>
            </SectionCard>

            {/* CONTACT */}
            <SectionCard
                icon={MapPin}
                title="Contact Information"
                description="Used in the footer, the Contact page, and structured data."
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <LabeledInput
                        label={<span className="inline-flex items-center gap-1"><MapPin size={11} /> Address</span>}
                        value={form.contact.address}
                        onChange={(v) => update('contact.address', v)}
                        placeholder="123 ABC Street, District XYZ, Hanoi, Vietnam"
                        textarea
                    />
                    <div className="grid grid-cols-1 gap-4">
                        <LabeledInput
                            label={<span className="inline-flex items-center gap-1"><Phone size={11} /> Phone</span>}
                            value={form.contact.phone}
                            onChange={(v) => update('contact.phone', v)}
                            placeholder="+84 ..."
                        />
                        <LabeledInput
                            label={<span className="inline-flex items-center gap-1"><Mail size={11} /> Email</span>}
                            value={form.contact.email}
                            onChange={(v) => update('contact.email', v)}
                            placeholder="joyhome@example.com"
                            type="email"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <LabeledInput
                        label={<span className="inline-flex items-center gap-1"><Facebook size={11} /> Facebook Page URL</span>}
                        value={form.contact.facebookUrl}
                        onChange={(v) => update('contact.facebookUrl', v)}
                        placeholder="https://www.facebook.com/vpenglishtown/"
                    />
                    <LabeledInput
                        label={<span className="inline-flex items-center gap-1"><MessageCircle size={11} /> Zalo URL</span>}
                        value={form.contact.zaloUrl}
                        onChange={(v) => update('contact.zaloUrl', v)}
                        placeholder="https://zalo.me/0123456789  or  https://zalo.me/{oa_id}"
                        hint="Personal number (zalo.me/<phone>) or Official Account (zalo.me/<oa_id>)."
                    />
                </div>

                <div className="grid grid-cols-1 gap-4">
                    <LabeledInput
                        label={<span className="inline-flex items-center gap-1"><ExternalLink size={11} /> Google Maps Embed URL</span>}
                        value={form.contact.mapEmbedUrl}
                        onChange={(v) => update('contact.mapEmbedUrl', v)}
                        placeholder="https://www.google.com/maps/embed?pb=…"
                        hint='In Google Maps → Share → "Embed a map" → copy the src URL inside the iframe.'
                    />
                </div>
            </SectionCard>

            {/* Bottom save bar (sticky for long pages) */}
            <div className="sticky bottom-4 flex justify-end">
                <button
                    onClick={handleSave}
                    disabled={saving || !dirty}
                    className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold shadow-2xl transition-all ${
                        dirty && !saving
                            ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-pink-300 hover:-translate-y-0.5'
                            : 'bg-white text-slate-300 border border-slate-100 shadow-none cursor-not-allowed'
                    }`}
                >
                    {saving ? <Loader2 size={18} className="animate-spin" /> : recentlySaved ? <Check size={18} /> : <Save size={18} />}
                    {saving ? 'Saving…' : recentlySaved ? 'Saved' : dirty ? 'Save All' : 'No changes'}
                </button>
            </div>
        </div>
    );
}
