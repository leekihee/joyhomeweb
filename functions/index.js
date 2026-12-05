'use strict';

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');

const { assertAdmin } = require('./lib/auth');
const { slicePdfToBase64 } = require('./lib/pdf');
const { generateExamFromPdf, patchExam } = require('./lib/anthropic');
const { renderExamToDocxBase64 } = require('./lib/renderDocx');

admin.initializeApp();

// 프런트(getFunctions) 와 반드시 같은 리전.
setGlobalOptions({ region: 'asia-southeast1' });

const ANTHROPIC_API_KEY = defineSecret('ANTHROPIC_API_KEY');

// 콜러블 공통 옵션: 시크릿 바인딩 + 넉넉한 타임아웃/메모리.
const callableOpts = {
  secrets: [ANTHROPIC_API_KEY],
  timeoutSeconds: 300,
  memory: '1GiB',
};

// PDF(Storage 경로) + 프롬프트 → 시험지 JSON 생성.
exports.generateExam = onCall(callableOpts, async (request) => {
  assertAdmin(request);

  const { pdfPath, pageRange, prompt, meta } = request.data || {};
  if (!prompt || !String(prompt).trim()) {
    throw new HttpsError('invalid-argument', '출제 프롬프트가 비어 있습니다.');
  }
  if (!pdfPath) {
    throw new HttpsError('invalid-argument', 'PDF 파일 경로가 없습니다.');
  }

  // Storage 에서 업로드된 PDF 를 읽는다.
  let buffer;
  try {
    const [data] = await admin.storage().bucket().file(pdfPath).download();
    buffer = data;
  } catch (e) {
    throw new HttpsError('not-found', `PDF 를 불러오지 못했습니다: ${e.message}`);
  }

  const { base64, pageCount, totalPages } = await slicePdfToBase64(buffer, pageRange);
  const exam = await generateExamFromPdf({ pdfBase64: base64, prompt, meta: meta || {} });

  // 이력 저장 (admin SDK 라 규칙을 우회한다). MVP 에서는 최소 기록만.
  try {
    await admin.firestore().collection('examGenerations').add({
      meta: meta || {},
      pageRange: pageRange || '',
      pagesUsed: pageCount,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      createdBy: request.auth.uid,
    });
  } catch (e) {
    // 이력 저장 실패는 생성 자체를 막지 않는다.
    console.error('[examGenerations] write failed:', e.message);
  }

  return { exam, pageCount, totalPages };
});

// 기존 시험지 JSON 의 일부만 채팅으로 수정.
exports.patchExam = onCall(callableOpts, async (request) => {
  assertAdmin(request);

  const { exam, instruction } = request.data || {};
  if (!exam || !Array.isArray(exam.sections)) {
    throw new HttpsError('invalid-argument', '수정할 시험지 데이터가 올바르지 않습니다.');
  }
  if (!instruction || !String(instruction).trim()) {
    throw new HttpsError('invalid-argument', '수정 지시가 비어 있습니다.');
  }

  const updated = await patchExam({ exam, instruction });
  return { exam: updated };
});

// 시험지 JSON → .docx(base64). Claude 호출 없음 → 시크릿 불필요.
exports.renderDocx = onCall({ timeoutSeconds: 120, memory: '512MiB' }, async (request) => {
  assertAdmin(request);

  const { exam } = request.data || {};
  if (!exam || !Array.isArray(exam.sections)) {
    throw new HttpsError('invalid-argument', '변환할 시험지 데이터가 올바르지 않습니다.');
  }

  const base64 = await renderExamToDocxBase64(exam);
  const safeName = (exam.title || 'exam').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  return { base64, filename: `${safeName}.docx` };
});
