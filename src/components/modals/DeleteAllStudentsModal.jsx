import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { Trash2, AlertTriangle, X, Lock, AlertCircle } from 'lucide-react';

const DeleteAllStudentsModal = ({ t, onClose, onDeleteAll }) => {
    const [step, setStep] = useState(1); // 1: Warning, 2: Auth
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleConfirmWarning = () => setStep(2);

    const handleAuthAndExecute = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // In a real app, you might check if the email matches the current user
            // or if the user has specific admin privileges.
            // Here we simply re-verify credentials by partial sign-in.
            if (auth) {
                await signInWithEmailAndPassword(auth, email, password);
            }
            // Execute deletion
            await onDeleteAll();
            alert("삭제가 완료되었습니다.");
            onClose();
        } catch (err) {
            console.error(err);
            setError("인증에 실패했습니다. 아이디와 비밀번호를 확인해주세요.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 border border-slate-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        {step === 1 ? <AlertTriangle className="text-red-500" /> : <Lock className="text-purple-500" />}
                        {step === 1 ? "전체 삭제 경고" : "관리자 인증"}
                    </h3>
                    <button onClick={onClose}><X className="text-slate-400 hover:text-slate-600" /></button>
                </div>

                {step === 1 && (
                    <div className="space-y-6">
                        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex gap-3 text-red-700">
                            <AlertCircle className="flex-shrink-0" />
                            <div className="text-sm font-medium leading-relaxed">
                                경고: 이 작업은 <strong>모든 학생 데이터</strong>를 영구적으로 삭제합니다.<br />
                                삭제된 데이터는 복구할 수 없습니다.<br />
                                계속하시겠습니까?
                            </div>
                        </div>
                        <div className="flex gap-3 justify-end">
                            <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-slate-500 font-bold hover:bg-slate-100 transition-colors">취소</button>
                            <button onClick={handleConfirmWarning} className="px-5 py-2.5 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 shadow-lg shadow-red-200 transition-all">
                                확인 (다음)
                            </button>
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <form onSubmit={handleAuthAndExecute} className="space-y-5">
                        <p className="text-sm text-slate-500">보안을 위해 관리자 계정 정보를 입력해주세요.</p>

                        {error && (
                            <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm font-bold flex items-center gap-2 border border-red-100">
                                <AlertTriangle size={16} /> {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase tracking-wide">Admin Email</label>
                            <input
                                type="email"
                                required
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-50 transition-all font-medium text-slate-700"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1 ml-1 uppercase tracking-wide">Password</label>
                            <input
                                type="password"
                                required
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-4 focus:ring-purple-50 transition-all font-medium text-slate-700"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                            />
                        </div>

                        <div className="flex gap-3 justify-end mt-6">
                            <button type="button" onClick={() => setStep(1)} className="px-5 py-2.5 rounded-xl text-slate-500 font-bold hover:bg-slate-100 transition-colors">뒤로</button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 shadow-lg shadow-red-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {loading ? '처리중...' : <><Trash2 size={16} /> 영구 삭제</>}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default DeleteAllStudentsModal;
