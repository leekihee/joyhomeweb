import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Heart, Lock } from 'lucide-react';

export default function SitePlaceholder() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50 flex flex-col">
            <header className="px-6 md:px-12 py-5 flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold tracking-tight">
                        <span className="text-green-500">JOYHOME</span>
                        <span className="text-slate-700 ml-1">ENGLISH</span>
                    </span>
                    <span className="text-[10px] font-bold text-slate-400 tracking-[0.2em] hidden sm:inline">
                        CENTER
                    </span>
                </div>
                <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-slate-500 hover:text-purple-600 bg-white/80 hover:bg-white border border-slate-200 hover:border-purple-200 px-3 py-1.5 rounded-xl shadow-sm transition-all"
                >
                    <Lock size={14} /> Admin
                </Link>
            </header>

            <main className="flex-1 flex items-center justify-center px-6 py-12">
                <div className="max-w-2xl w-full text-center">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-pink-100 to-purple-100 mb-8 shadow-inner">
                        <Sparkles size={36} className="text-pink-500" />
                    </div>

                    <h1 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tight mb-4 leading-tight">
                        Chào mừng đến với{' '}
                        <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                            JOYHOME English
                        </span>
                    </h1>
                    <p className="text-base md:text-lg text-slate-500 font-medium mb-2">
                        Welcome to JOYHOME English Center
                    </p>

                    <p className="text-slate-500 leading-relaxed mt-8 max-w-lg mx-auto">
                        <span className="block mb-2">
                            Trang chủ chính thức đang được hoàn thiện. Hãy quay lại sớm!
                        </span>
                        <span className="block text-slate-400 text-sm">
                            Our official homepage is under construction. Please check back soon.
                        </span>
                    </p>

                    <div className="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-pink-600 bg-pink-50 border border-pink-100 px-4 py-2 rounded-full">
                        <Heart size={14} className="fill-pink-500 text-pink-500" />
                        Dạy bằng cả tấm lòng · Taught with heart
                    </div>
                </div>
            </main>

            <footer className="px-6 md:px-12 py-6 text-center text-xs text-slate-400 font-medium">
                © {new Date().getFullYear()} JOYHOME English Center · Vietnam
            </footer>
        </div>
    );
}
