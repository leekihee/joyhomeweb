import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Save, Trash2, PlayCircle, FileDown, X } from 'lucide-react';

const SettingsModal = ({ onClose, t, onStartDemo, onResetData }) => {
    const [configStr, setConfigStr] = useState('');

    useEffect(() => {
        const savedConfig = localStorage.getItem('joyhome_firebase_config');
        if (savedConfig) {
            setConfigStr(savedConfig);
        } else if (typeof __firebase_config !== 'undefined') {
            setConfigStr(__firebase_config);
        }
    }, []);

    const handleSave = () => {
        try {
            JSON.parse(configStr);
            localStorage.setItem('joyhome_firebase_config', configStr);
            alert(t.msgConfigSaved);
            window.location.reload();
        } catch (e) {
            alert("Invalid JSON Format");
        }
    };

    const handleClear = () => {
        if (window.confirm('Are you sure?')) {
            localStorage.removeItem('joyhome_firebase_config');
            window.location.reload();
        }
    };

    const handleDemoSwitch = () => {
        if (onStartDemo) {
            onStartDemo();
            onClose();
        }
    };

    const handleReset = async () => {
        if (window.confirm("경고: 모든 데이터를 영구적으로 삭제하고 초기 데모 데이터로 복원하시겠습니까?")) {
            // 데이터 초기화 핸들러 호출
            if (onResetData) {
                await onResetData();
                alert("데이터 초기화 및 복원이 완료되었습니다.");
                onClose();
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 border border-slate-200">
                <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <SettingsIcon size={20} className="text-slate-500" /> {t.settingsTitle}
                    </h3>
                    <button onClick={onClose}><X className="text-slate-400 hover:text-slate-600" /></button>
                </div>

                <div className="space-y-6">
                    <div>
                        <h4 className="text-sm font-bold text-slate-700 mb-2">{t.secDbConfig}</h4>
                        <p className="text-xs text-slate-500 mb-3 leading-relaxed">{t.descDbConfig}</p>
                        <textarea
                            className="w-full h-40 p-4 bg-slate-50 border border-slate-300 rounded-xl font-mono text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-purple-300 resize-none transition-all"
                            placeholder={t.placeholderConfig}
                            value={configStr}
                            onChange={(e) => setConfigStr(e.target.value)}
                        />
                        <div className="flex gap-2 mt-3">
                            <button
                                onClick={handleSave}
                                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                            >
                                <Save size={16} /> {t.btnSaveConfig}
                            </button>
                            <button
                                onClick={handleClear}
                                className="px-4 bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 py-2.5 rounded-xl text-sm font-bold transition-colors"
                            >
                                {t.btnClearConfig}
                            </button>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-slate-100">
                        <h4 className="text-sm font-bold text-slate-700 mb-3">{t.secData}</h4>
                        <div className="flex flex-col gap-3">
                            {/* 🚩 데이터 초기화 및 데모 복원 버튼 */}
                            <button
                                onClick={handleReset}
                                className="w-full border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                            >
                                <Trash2 size={16} /> {t.btnResetData}
                            </button>
                            {/* 🚩 데모 모드 전환 버튼 */}
                            <button
                                onClick={handleDemoSwitch}
                                className="w-full bg-green-500 hover:bg-green-600 text-white py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors"
                            >
                                <PlayCircle size={16} /> {t.btnSwitchDemo}
                            </button>
                            {/* 🚩 CSV 백업 버튼 */}
                            <button
                                onClick={() => alert("CSV/Excel 백업 기능은 Student Management 탭에서 제공됩니다.")}
                                className="w-full border border-slate-300 bg-white hover:bg-slate-50 text-slate-600 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors"
                            >
                                <FileDown size={16} /> 전체 데이터 CSV 백업
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsModal;
