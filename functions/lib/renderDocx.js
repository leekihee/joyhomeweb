'use strict';

const { Document, Packer, Paragraph, TextRun, HeadingLevel } = require('docx');

// 시험지 JSON → .docx(base64). 범용 렌더러다.
// 기존 gen.js(고유명사 줄바꿈 방지·keepNext 등)를 찾으면 이 함수만 교체하면 된다.
const renderExamToDocxBase64 = async (exam) => {
  const children = [];

  children.push(
    new Paragraph({ text: exam.title || 'Exam', heading: HeadingLevel.TITLE })
  );

  const meta = exam.meta || {};
  const metaLine = [meta.textbook, meta.grade, meta.unit, meta.level]
    .filter(Boolean)
    .join('  ·  ');
  if (metaLine) {
    children.push(new Paragraph({ children: [new TextRun({ text: metaLine, italics: true })] }));
  }
  children.push(new Paragraph({ text: '' }));

  for (const section of exam.sections || []) {
    children.push(
      new Paragraph({ text: section.heading || '', heading: HeadingLevel.HEADING_2, keepNext: true })
    );
    if (section.instruction) {
      children.push(
        new Paragraph({ children: [new TextRun({ text: section.instruction, italics: true })], keepNext: true })
      );
    }

    for (const item of section.items || []) {
      const prefix = item.number != null ? `${item.number}. ` : '';
      children.push(new Paragraph({ text: `${prefix}${item.question || ''}` }));

      const options = item.options || [];
      options.forEach((opt, i) => {
        const label = String.fromCharCode(65 + i); // A, B, C...
        children.push(new Paragraph({ text: `${label}. ${opt}`, indent: { left: 480 } }));
      });
      children.push(new Paragraph({ text: '' }));
    }
  }

  const doc = new Document({ sections: [{ children }] });
  const buffer = await Packer.toBuffer(doc);
  return buffer.toString('base64');
};

module.exports = { renderExamToDocxBase64 };
