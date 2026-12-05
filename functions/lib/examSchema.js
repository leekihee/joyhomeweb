'use strict';

// 시험지 JSON 스키마 (범용). 내용·구성은 관리자가 넣는 프롬프트가 결정하고,
// 이 스키마는 "형태"만 강제한다. 나중에 7-Exercise 같은 고정 포맷이 필요하면
// 프리셋으로 스키마를 하나 더 추가하면 된다.
//
// ⚠️ Claude structured output(output_config.format) 제약:
//   - 모든 object 는 additionalProperties:false + 모든 키를 required 에 나열해야 함
//   - minLength/maxLength/minimum/maximum 같은 수치 제약은 미지원
// 위 제약을 지켜서 작성했으니 필드를 추가할 때도 required 갱신을 잊지 말 것.

const EXAM_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    title: { type: 'string', description: '시험지 제목' },
    meta: {
      type: 'object',
      additionalProperties: false,
      properties: {
        textbook: { type: 'string' },
        grade: { type: 'string' },
        unit: { type: 'string' },
        level: { type: 'string', description: '난이도 요약 (예: A2, 초급)' },
        notes: { type: 'string', description: '교사용 메모. 없으면 빈 문자열' },
      },
      required: ['textbook', 'grade', 'unit', 'level', 'notes'],
    },
    sections: {
      type: 'array',
      description: '문제 묶음(Exercise). 프롬프트가 지정한 개수/구성을 따른다.',
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          heading: { type: 'string', description: '예: Exercise 1' },
          instruction: { type: 'string', description: '지시문. 없으면 빈 문자열' },
          items: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                number: { type: 'integer' },
                question: { type: 'string' },
                options: {
                  type: 'array',
                  description: '객관식 보기. 주관식이면 빈 배열',
                  items: { type: 'string' },
                },
                answer: { type: 'string', description: '정답. 없으면 빈 문자열' },
                explanation: { type: 'string', description: '해설. 없으면 빈 문자열' },
              },
              required: ['number', 'question', 'options', 'answer', 'explanation'],
            },
          },
        },
        required: ['heading', 'instruction', 'items'],
      },
    },
  },
  required: ['title', 'meta', 'sections'],
};

module.exports = { EXAM_SCHEMA };
