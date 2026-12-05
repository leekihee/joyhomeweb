import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from './firebase';

// Cloud Functions 는 functions/index.js 의 setGlobalOptions 와 같은 리전이어야 한다.
const REGION = 'asia-southeast1';

let functions = null;
try {
    if (app) functions = getFunctions(app, REGION);
} catch (e) {
    console.error('Firebase Functions init error:', e);
}

const call = (name) => (payload) => {
    if (!functions) throw new Error('Functions not initialized');
    return httpsCallable(functions, name)(payload).then((res) => res.data);
};

// PDF(Storage 경로) + 프롬프트 → { exam, pageCount, totalPages }
export const generateExam = call('generateExam');

// { exam, instruction } → { exam }
export const patchExam = call('patchExam');

// { exam } → { base64, filename }
export const renderDocx = call('renderDocx');
