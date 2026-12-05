import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Users, AlertCircle } from 'lucide-react';
import { TRANSLATIONS } from '../data/translations';

// 계정 존재 여부가 드러나지 않도록, 자격증명 관련 코드는 전부 하나의 메시지로 모은다.
const ERROR_KEY_BY_CODE = {
    'auth/invalid-email': 'errInvalidEmail',
    'auth/user-not-found': 'errInvalidCredential',
    'auth/wrong-password': 'errInvalidCredential',
    'auth/invalid-credential': 'errInvalidCredential',
    'auth/invalid-login-credentials': 'errInvalidCredential',
    'auth/too-many-requests': 'errTooManyRequests',
    'auth/permission-denied': 'errPermissionDenied',
};

const Login = ({ t }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Use En/Vi for static labels as requested
    const en = TRANSLATIONS.en;
    const vi = TRANSLATIONS.vi;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err) {
            // Firebase 원문(err.message)은 내부 정보를 담고 있어 화면에 노출하지 않는다.
            const key = ERROR_KEY_BY_CODE[err.code] || 'errInvalidCredential';
            setError(en[key] + ' / ' + vi[key]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-slate-50 p-4 w-full">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 border border-slate-200">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-purple-600 shadow-sm transform transition-transform hover:scale-110">
                        <Users size={32} />
                    </div>
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                        JOYHOME <span className="text-green-500">ENGLISH</span>
                    </h1>
                    <p className="text-slate-400 mt-2 font-medium">
                        {en.loginSubtitle}<br />{vi.loginSubtitle}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                        <div className="bg-red-50 text-red-500 p-3 rounded-xl text-sm font-bold flex items-center gap-2 border border-red-100">
                            <AlertCircle size={16} /> {error}
                        </div>
                    )}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase tracking-wide">
                            {en.labelEmail} / {vi.labelEmail}
                        </label>
                        <input
                            type="email"
                            required
                            className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-50 transition-all font-medium text-slate-700 placeholder:text-slate-300"
                            value={email}
                            placeholder="admin@joyhome.com"
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase tracking-wide">
                            {en.labelPassword} / {vi.labelPassword}
                        </label>
                        <input
                            type="password"
                            required
                            className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-50 transition-all font-medium text-slate-700 placeholder:text-slate-300"
                            value={password}
                            placeholder="••••••••"
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-purple-200 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Processing...' : `${en.btnLogin} / ${vi.btnLogin}`}
                    </button>
                </form>

                {/* 관리자 계정은 Firebase 콘솔에서만 발급한다. 자가 회원가입 경로 없음. */}
                <p className="mt-8 text-center text-xs font-bold text-slate-300">
                    Admin access only / Chỉ dành cho quản trị viên
                </p>
            </div>
        </div>
    );
};

export default Login;
