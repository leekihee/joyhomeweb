'use strict';

const { PDFDocument } = require('pdf-lib');
const { HttpsError } = require('firebase-functions/v2/https');

// "4-15,20,22-23" 같은 문자열을 0-based 페이지 인덱스 배열로 바꾼다.
// 사용자는 1-based(책 페이지 번호)로 입력한다.
const parsePageRange = (range, totalPages) => {
  if (!range || !String(range).trim()) {
    // 범위 미지정 → 전체 페이지
    return Array.from({ length: totalPages }, (_, i) => i);
  }

  const indices = [];
  const seen = new Set();
  for (const part of String(range).split(',')) {
    const token = part.trim();
    if (!token) continue;

    const dash = token.split('-');
    const start = parseInt(dash[0], 10);
    const end = dash.length > 1 ? parseInt(dash[1], 10) : start;
    if (Number.isNaN(start) || Number.isNaN(end)) {
      throw new HttpsError('invalid-argument', `페이지 범위 형식 오류: "${token}"`);
    }

    for (let p = Math.min(start, end); p <= Math.max(start, end); p += 1) {
      const idx = p - 1; // 1-based → 0-based
      if (idx >= 0 && idx < totalPages && !seen.has(idx)) {
        seen.add(idx);
        indices.push(idx);
      }
    }
  }

  if (indices.length === 0) {
    throw new HttpsError('invalid-argument', '유효한 페이지가 없습니다. 범위를 확인하세요.');
  }
  return indices;
};

// PDF 버퍼에서 지정 페이지만 잘라 새 PDF 를 만들고 base64 로 반환한다.
// (워크북 전체를 매번 Claude 에 보내면 비용이 크므로 필요한 단원만 보낸다)
const slicePdfToBase64 = async (buffer, range) => {
  let src;
  try {
    src = await PDFDocument.load(buffer, { ignoreEncryption: true });
  } catch (e) {
    throw new HttpsError('invalid-argument', `PDF 를 읽을 수 없습니다: ${e.message}`);
  }

  const total = src.getPageCount();
  const indices = parsePageRange(range, total);

  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  copied.forEach((page) => out.addPage(page));

  const bytes = await out.save();
  return {
    base64: Buffer.from(bytes).toString('base64'),
    pageCount: indices.length,
    totalPages: total,
  };
};

module.exports = { parsePageRange, slicePdfToBase64 };
