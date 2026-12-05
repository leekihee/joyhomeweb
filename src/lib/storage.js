import {
    getStorage, ref, uploadBytes, uploadBytesResumable,
    getDownloadURL, deleteObject
} from 'firebase/storage';
import { app, appId } from './firebase';

let storage = null;
try {
    if (app) storage = getStorage(app);
} catch (e) {
    console.error('Firebase Storage init error:', e);
}

export { storage };

const ROOT = `artifacts/${appId}/public/media`;

const sanitize = (name) =>
    String(name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);

export const buildMediaPath = (folder, file) => {
    const ts = Date.now();
    return `${ROOT}/${folder}/${ts}_${sanitize(file.name)}`;
};

export const uploadFile = async (folder, file) => {
    if (!storage) throw new Error('Storage not initialized');
    const fullPath = buildMediaPath(folder, file);
    const r = ref(storage, fullPath);
    const snap = await uploadBytes(r, file);
    const url = await getDownloadURL(snap.ref);
    return { url, path: snap.ref.fullPath, name: file.name, size: file.size, type: file.type };
};

export const uploadFileWithProgress = (folder, file, onProgress) => {
    if (!storage) return Promise.reject(new Error('Storage not initialized'));
    return new Promise((resolve, reject) => {
        const fullPath = buildMediaPath(folder, file);
        const task = uploadBytesResumable(ref(storage, fullPath), file);
        task.on(
            'state_changed',
            (snap) => {
                if (onProgress) {
                    const pct = snap.totalBytes ? (snap.bytesTransferred / snap.totalBytes) * 100 : 0;
                    onProgress(pct);
                }
            },
            (err) => reject(err),
            async () => {
                const url = await getDownloadURL(task.snapshot.ref);
                resolve({
                    url,
                    path: task.snapshot.ref.fullPath,
                    name: file.name,
                    size: file.size,
                    type: file.type
                });
            }
        );
    });
};

export const deleteFileByPath = async (path) => {
    if (!storage) throw new Error('Storage not initialized');
    if (!path) return;
    await deleteObject(ref(storage, path));
};
