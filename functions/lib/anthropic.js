'use strict';

const Anthropic = require('@anthropic-ai/sdk');
const { HttpsError } = require('firebase-functions/v2/https');
const { EXAM_SCHEMA } = require('./examSchema');

// 생성 모델. 사용자가 "생성은 Sonnet으로 충분"이라 하여 Sonnet 5 를 기본으로 둔다.
// PDF 분석처럼 한 번만 하는 무거운 작업에 상위 모델을 쓰고 싶으면 EXAM_MODEL 로 교체.
const MODEL = process.env.EXAM_MODEL || 'claude-sonnet-5';

// SDK 는 ANTHROPIC_API_KEY 환경변수를 자동으로 읽는다.
// 키는 반드시 Firebase Secret 으로 주입한다:
//   firebase functions:secrets:set ANTHROPIC_API_KEY
const buildClient = () => {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new HttpsError('failed-precondition', 'ANTHROPIC_API_KEY 시크릿이 설정되지 않았습니다.');
  }
  return new Anthropic();
};

const SYSTEM_PROMPT = [
  'You generate English exam papers for JOYHOME English Center, a language academy in Vietnam.',
  'The administrator provides the exact question format and rules in the user message — follow them precisely.',
  'Output must strictly match the provided JSON schema. Do not add commentary outside the structured output.',
  'For multiple-choice items put the choices in "options"; for open-ended items leave "options" as an empty array.',
  'Fill "answer"/"explanation"/"notes" with an empty string when not applicable — never omit a field.',
].join(' ');

// 스트리밍으로 최종 메시지를 받아 structured output(JSON) 을 파싱한다.
// 문항이 많으면 출력이 커지므로 스트리밍이 안전하다(HTTP 타임아웃 회피).
const runStructured = async (client, userContent) => {
  const stream = client.messages.stream({
    model: MODEL,
    max_tokens: 32000,
    system: SYSTEM_PROMPT,
    thinking: { type: 'adaptive' },
    output_config: {
      effort: 'medium',
      format: { type: 'json_schema', schema: EXAM_SCHEMA },
    },
    messages: [{ role: 'user', content: userContent }],
  });

  const message = await stream.finalMessage();

  if (message.stop_reason === 'refusal') {
    throw new HttpsError('failed-precondition', '모델이 요청을 거부했습니다. 프롬프트를 확인하세요.');
  }
  if (message.stop_reason === 'max_tokens') {
    throw new HttpsError('resource-exhausted', '출력이 너무 깁니다. 문항 수를 줄이거나 단원을 나누세요.');
  }

  const textBlock = message.content.find((b) => b.type === 'text');
  if (!textBlock) {
    throw new HttpsError('internal', '모델 응답에서 문제 데이터를 찾지 못했습니다.');
  }
  try {
    return JSON.parse(textBlock.text);
  } catch (e) {
    throw new HttpsError('internal', `문제 JSON 파싱 실패: ${e.message}`);
  }
};

// PDF(base64) + 관리자 프롬프트로 시험지를 생성한다.
const generateExamFromPdf = async ({ pdfBase64, prompt, meta }) => {
  const client = buildClient();
  const content = [
    {
      type: 'document',
      source: { type: 'base64', media_type: 'application/pdf', data: pdfBase64 },
    },
    {
      type: 'text',
      text:
        `Textbook: ${meta.textbook || '(unspecified)'} / Grade: ${meta.grade || '-'} / Unit: ${meta.unit || '-'}\n\n` +
        `Create an exam paper from the attached textbook pages, following these instructions exactly:\n\n${prompt}`,
    },
  ];
  return runStructured(client, content);
};

// 기존 시험지 JSON 의 일부만 수정한다 (채팅 수정: "De2 Ex3 더 쉽게" 등).
// 전체 재생성보다 빠르고 저렴하다.
const patchExam = async ({ exam, instruction }) => {
  const client = buildClient();
  const content = [
    {
      type: 'text',
      text:
        'Here is an existing exam as JSON:\n\n' +
        '```json\n' + JSON.stringify(exam) + '\n```\n\n' +
        `Apply this change and return the COMPLETE updated exam in the same schema:\n\n${instruction}`,
    },
  ];
  return runStructured(client, content);
};

module.exports = { generateExamFromPdf, patchExam, MODEL };
