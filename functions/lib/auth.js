'use strict';

const { HttpsError } = require('firebase-functions/v2/https');

// firestore.rules 의 adminUids() 와 동일하게 유지할 것.
// 커스텀 클레임 { admin: true } 또는 아래 목록에 있는 UID 만 통과.
const ADMIN_UIDS = ['kjgSl8L00LVtMxpkvrv6WFCnvEs1'];

// onCall(v2) 요청의 인증을 검증한다. 관리자가 아니면 즉시 거부한다.
// 프런트에서 이미 로그인 상태를 확인하지만, 서버에서 다시 막아야 안전하다.
const assertAdmin = (request) => {
  const auth = request.auth;
  if (!auth) {
    throw new HttpsError('unauthenticated', '로그인이 필요합니다.');
  }
  const isAdmin = auth.token?.admin === true || ADMIN_UIDS.includes(auth.uid);
  if (!isAdmin) {
    throw new HttpsError('permission-denied', '관리자 권한이 필요합니다.');
  }
  return auth;
};

module.exports = { assertAdmin };
