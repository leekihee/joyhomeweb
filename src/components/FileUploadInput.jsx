import React, { useRef, useState } from 'react';
import { Upload, X, Loader2, ExternalLink } from 'lucide-react';
import { uploadFileWithProgress } from '../lib/storage';
import { safeLinkUrl } from '../utils/url';

// storage.rules 의 허용 목록과 맞춰 둔다. 여기서 먼저 걸러야 업로드가
// 서버 규칙에서 튕길 때 나오는 알 수 없는 오류 대신 이유를 보여줄 수 있다.
const ALLOWED_IMAGE = /^image\/(jpeg|png|gif|webp)$/;
const ALLOWED_DOC = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/zip',
    'application/x-zip-compressed',
];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_DOC_BYTES = 25 * 1024 * 1024;

const checkFile = (file) => {
    const isImage = ALLOWED_IMAGE.test(file.type);
    const isDoc = ALLOWED_DOC.includes(file.type);
    if (!isImage && !isDoc) return `허용되지 않는 파일 형식입니다 (${file.type || 'unknown'})`;

    const limit = isImage ? MAX_IMAGE_BYTES : MAX_DOC_BYTES;
    if (file.size <= 0) return '빈 파일은 업로드할 수 없습니다.';
    if (file.size > limit) return `파일이 너무 큽니다. 최대 ${Math.round(limit / 1024 / 1024)}MB`;
    return null;
};

export default function FileUploadInput({
    folder,
    accept = '*/*',
    currentUrl,
    currentName,
    onUploaded,
    onClear,
    buttonLabel = 'Upload',
}) {
    const inputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState('');

    const handleChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const rejection = checkFile(file);
        if (rejection) {
            setError(rejection);
            if (inputRef.current) inputRef.current.value = '';
            return;
        }

        setError('');
        setUploading(true);
        setProgress(0);
        try {
            const result = await uploadFileWithProgress(folder, file, setProgress);
            onUploaded?.(result);
        } catch (err) {
            setError(err.message || 'Upload failed');
        } finally {
            setUploading(false);
            if (inputRef.current) inputRef.current.value = '';
        }
    };

    return (
        <div className="space-y-2">
            <input
                ref={inputRef}
                type="file"
                accept={accept}
                onChange={handleChange}
                className="hidden"
            />
            <div className="flex items-center gap-2 flex-wrap">
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={uploading}
                    className="inline-flex items-center gap-2 px-3 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-bold rounded-lg border border-purple-100 transition-colors disabled:opacity-60"
                >
                    {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                    {uploading ? `${Math.round(progress)}%` : buttonLabel}
                </button>
                {safeLinkUrl(currentUrl) && !uploading && (
                    <>
                        <a
                            href={safeLinkUrl(currentUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-purple-600 underline truncate max-w-[16rem]"
                        >
                            <ExternalLink size={11} />
                            {currentName || 'View file'}
                        </a>
                        {onClear && (
                            <button
                                type="button"
                                onClick={onClear}
                                className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded"
                                title="Clear"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </>
                )}
            </div>
            {uploading && (
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-gradient-to-r from-pink-500 to-purple-600 transition-all"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            )}
            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
        </div>
    );
}
