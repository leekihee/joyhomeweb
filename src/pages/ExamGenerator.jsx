import React, { useState } from 'react';
import { Sparkles, Download, Send, Loader2, FileText, AlertCircle } from 'lucide-react';
import FileUploadInput from '../components/FileUploadInput';
import { generateExam, patchExam, renderDocx } from '../lib/functions';

// base64 → 브라우저 다운로드
const downloadBase64 = (base64, filename, mime) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
};

const DOCX_MIME =
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export default function ExamGenerator() {
    const [meta, setMeta] = useState({ textbook: '', grade: '', unit: '' });
    const [pdf, setPdf] = useState(null); // { path, name }
    const [pageRange, setPageRange] = useState('');
    const [prompt, setPrompt] = useState('');

    const [exam, setExam] = useState(null);
    const [status, setStatus] = useState(''); // '', 'generating', 'patching', 'rendering'
    const [error, setError] = useState('');
    const [chatInput, setChatInput] = useState('');

    const busy = status !== '';

    const updateMeta = (key, value) => setMeta((prev) => ({ ...prev, [key]: value }));

    const handleGenerate = async () => {
        setError('');
        if (!pdf?.path) return setError('먼저 PDF 교재를 업로드하세요.');
        if (!prompt.trim()) return setError('출제 방식(프롬프트)을 입력하세요.');

        setStatus('generating');
        try {
            const { exam: result } = await generateExam({
                pdfPath: pdf.path,
                pageRange,
                prompt,
                meta,
            });
            setExam(result);
        } catch (e) {
            setError(e.message || '생성 중 오류가 발생했습니다.');
        } finally {
            setStatus('');
        }
    };

    const handlePatch = async () => {
        setError('');
        if (!exam) return;
        if (!chatInput.trim()) return;

        setStatus('patching');
        try {
            const { exam: result } = await patchExam({ exam, instruction: chatInput });
            setExam(result);
            setChatInput('');
        } catch (e) {
            setError(e.message || '수정 중 오류가 발생했습니다.');
        } finally {
            setStatus('');
        }
    };

    const handleDownload = async () => {
        setError('');
        if (!exam) return;

        setStatus('rendering');
        try {
            const { base64, filename } = await renderDocx({ exam });
            downloadBase64(base64, filename, DOCX_MIME);
        } catch (e) {
            setError(e.message || '문서 변환 중 오류가 발생했습니다.');
        } finally {
            setStatus('');
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 입력 패널 */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                    <Sparkles size={20} className="text-purple-500" /> 시험지 생성
                </h2>

                <div className="grid grid-cols-3 gap-3">
                    {[
                        ['textbook', '교재'],
                        ['grade', '학년'],
                        ['unit', '단원'],
                    ].map(([key, label]) => (
                        <div key={key}>
                            <label className="block text-xs font-bold text-slate-500 mb-1">{label}</label>
                            <input
                                value={meta[key]}
                                onChange={(e) => updateMeta(key, e.target.value)}
                                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-200 outline-none"
                            />
                        </div>
                    ))}
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">교재 PDF</label>
                    <FileUploadInput
                        folder="exam-pdfs"
                        accept="application/pdf"
                        currentUrl={pdf?.url}
                        currentName={pdf?.name}
                        onUploaded={(f) => setPdf({ path: f.path, name: f.name, url: f.url })}
                        onClear={() => setPdf(null)}
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                        스캔 교재도 인식합니다. 업로드 한도 25MB.
                    </p>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">페이지 범위</label>
                    <input
                        value={pageRange}
                        onChange={(e) => setPageRange(e.target.value)}
                        placeholder="예: 4-15,20  (비우면 전체)"
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-200 outline-none"
                    />
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">출제 방식 (프롬프트)</label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        rows={8}
                        placeholder="예) 7개 Exercise, 총 50문항. Ex1은 어휘 객관식 10개, Ex5는 여분 단어 1개 포함 빈칸..."
                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-200 outline-none resize-y"
                    />
                </div>

                <button
                    onClick={handleGenerate}
                    disabled={busy}
                    className="w-full bg-purple-600 text-white py-3 rounded-xl font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
                >
                    {status === 'generating' ? (
                        <><Loader2 size={18} className="animate-spin" /> 생성 중… (최대 몇 분)</>
                    ) : (
                        <><Sparkles size={18} /> 시험지 생성</>
                    )}
                </button>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
                        <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
            </div>

            {/* 미리보기 패널 */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                        <FileText size={20} className="text-green-500" /> 미리보기
                    </h2>
                    {exam && (
                        <button
                            onClick={handleDownload}
                            disabled={busy}
                            className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-600 disabled:opacity-50 flex items-center gap-2"
                        >
                            {status === 'rendering' ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <Download size={16} />
                            )}
                            docx
                        </button>
                    )}
                </div>

                {!exam ? (
                    <div className="flex-1 flex items-center justify-center text-slate-300 text-sm min-h-[300px]">
                        생성하면 여기에 시험지가 표시됩니다.
                    </div>
                ) : (
                    <>
                        <div className="flex-1 overflow-auto pr-2 space-y-4">
                            <div>
                                <h3 className="text-xl font-extrabold text-slate-800">{exam.title}</h3>
                                <p className="text-xs text-slate-400">
                                    {[exam.meta?.textbook, exam.meta?.grade, exam.meta?.unit, exam.meta?.level]
                                        .filter(Boolean)
                                        .join('  ·  ')}
                                </p>
                            </div>

                            {(exam.sections || []).map((section, si) => (
                                <div key={si} className="border-t border-slate-100 pt-3">
                                    <h4 className="font-bold text-purple-700">{section.heading}</h4>
                                    {section.instruction && (
                                        <p className="text-sm italic text-slate-500 mb-2">{section.instruction}</p>
                                    )}
                                    <ol className="space-y-2">
                                        {(section.items || []).map((item, ii) => (
                                            <li key={ii} className="text-sm text-slate-700">
                                                <span className="font-semibold">{item.number}. </span>
                                                {item.question}
                                                {item.options?.length > 0 && (
                                                    <ul className="ml-5 mt-1 space-y-0.5 text-slate-600">
                                                        {item.options.map((opt, oi) => (
                                                            <li key={oi}>
                                                                {String.fromCharCode(65 + oi)}. {opt}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                                {item.answer && (
                                                    <span className="ml-2 text-[11px] text-green-600 font-mono">
                                                        [정답: {item.answer}]
                                                    </span>
                                                )}
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            ))}
                        </div>

                        {/* 채팅 수정 */}
                        <div className="mt-4 pt-4 border-t border-slate-100 flex gap-2">
                            <input
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && !busy && handlePatch()}
                                placeholder='수정 요청: "Exercise 3을 더 쉽게"'
                                className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-200 outline-none"
                            />
                            <button
                                onClick={handlePatch}
                                disabled={busy}
                                className="bg-slate-700 text-white px-4 rounded-lg hover:bg-slate-800 disabled:opacity-50 flex items-center"
                            >
                                {status === 'patching' ? (
                                    <Loader2 size={16} className="animate-spin" />
                                ) : (
                                    <Send size={16} />
                                )}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
