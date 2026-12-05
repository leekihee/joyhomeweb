// =================================================================
// JOYHOME ACADEMY V2 - Firebase Cloud Functions
// File: index.js
// Description: Scheduled functions for automatic data checks.
// =================================================================

const functions = require('firebase-functions');
const admin = require('firebase-admin');

// 🚨 1. ADMIN SDK 초기화
// 이 코드는 functions/index.js의 가장 상단에 위치하며, 
// Firebase 서비스에 접근하는 인증 역할을 합니다.
admin.initializeApp();
const db = admin.firestore();

// 환경 변수에서 App ID를 가져옵니다. 배포 시 설정 필요 (예: firebase functions:config:set app_id="your-app-id")
const APP_ID = process.env.APP_ID || 'default-app-id';

/**
 * Firestore 컬렉션 경로를 생성하는 헬퍼 함수
 * @param {string} name - 컬렉션 이름 (예: 'payments', 'students')
 */
const getCollectionPath = (name) => {
    return `artifacts/${APP_ID}/public/data/${name}`;
};

// =================================================================
// 2. Scheduled Function: 미납 수강료 체크 및 알림 준비
// =================================================================

/**
 * Cloud Scheduler를 통해 매일 오전 9시에 실행되어 미납자를 체크합니다.
 * 조건: status가 'unpaid'이고, dueDate가 현재 시간보다 늦지 않은(작거나 같은) 모든 결제 건 조회
 */
exports.checkUnpaidFeesDaily = functions.pubsub
  .schedule('0 9 * * *') // 매일 오전 9시 0분에 실행 (크론 표현식)
  .timeZone('Asia/Seoul') // 학원의 운영 시간대에 맞게 설정 (베트남은 Asia/Ho_Chi_Minh)
  .onRun(async (context) => {
    
    console.log(`[Scheduler] 미납 수강료 체크 시작: ${new Date().toISOString()}`);

    const today = new Date();
    // Firestore Timestamp 객체로 변환하여 쿼리에 사용합니다.
    const todayTimestamp = admin.firestore.Timestamp.fromDate(today);

    try {
      // 🚨 payments 컬렉션에서 미납 건 조회
      const paymentsCollection = db.collection(getCollectionPath('payments'));
      
      const unpaidQuerySnapshot = await paymentsCollection
        .where('status', '==', 'unpaid')
        .where('dueDate', '<=', todayTimestamp)
        .get();

      if (unpaidQuerySnapshot.empty) {
        console.log('✅ 오늘 마감된 미납 건 없음.');
        return null;
      }
      
      const unpaidCount = unpaidQuerySnapshot.size;
      const unpaidList = [];
      const studentIds = [];

      unpaidQuerySnapshot.forEach(doc => {
        const payment = doc.data();
        unpaidList.push({
          id: doc.id,
          studentId: payment.studentId,
          amount: payment.amount,
          className: payment.className,
          dueDate: payment.dueDate ? payment.dueDate.toDate().toISOString().slice(0, 10) : 'N/A'
        });
        if (payment.studentId && !studentIds.includes(payment.studentId)) {
            studentIds.push(payment.studentId);
        }
      });
      
      // 🚨 미납 학생 정보 (이름, 학부모 연락처)를 별도로 조회
      const studentPromises = studentIds.map(id => 
          db.doc(getCollectionPath('students') + '/' + id).get()
      );
      const studentSnapshots = await Promise.all(studentPromises);
      
      const studentMap = {};
      studentSnapshots.forEach(snap => {
          if (snap.exists) {
              const student = snap.data();
              studentMap[snap.id] = {
                  name: student.name,
                  parentPhone: student.parentPhone // 학부모 연락처
              };
          }
      });
      
      // 최종 알림 리스트 생성 및 로깅
      const finalAlerts = unpaidList.map(p => ({
          ...p,
          studentName: studentMap[p.studentId]?.name || 'Unknown',
          parentPhone: studentMap[p.studentId]?.parentPhone || 'N/A'
      }));

      console.log(`❌ 오늘 마감된 미납자 ${unpaidCount}건 발견. 알림 준비:`, finalAlerts);

      // --- TODO: 외부 알림 API 호출 (Twilio/SendGrid) ---
      // finalAlerts.forEach(alert => {
      //     // sendSms(alert.parentPhone, `${alert.studentName} 학생 수강료 미납 (${alert.amount.toLocaleString()} VND) 마감일: ${alert.dueDate}`);
      // });
      
      // 3. 기록 컬렉션에 로그 남기기 (선택 사항)
      await db.collection(getCollectionPath('system_logs')).add({
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
          type: 'UNPAID_FEE_ALERT',
          count: unpaidCount,
          alerts: finalAlerts,
          processedBy: 'checkUnpaidFeesDaily'
      });

      return `미납자 ${unpaidCount}명에게 알림 준비 완료.`;
      
    } catch (error) {
      console.error('🔥 미납자 체크 중 오류 발생:', error);
      // 오류 보고 시스템(Sentry/Stackdriver)에 보고 가능
      return null;
    }
  });

// =================================================================
// 3. 기타 Cloud Functions (향후 추가될 기능)
// =================================================================

// exports.handleNewStudent = functions.firestore
//     .document(getCollectionPath('students') + '/{studentId}')
//     .onCreate((snap, context) => {
//         // TODO: 신규 학생 등록 시 환영 SMS/이메일 자동 발송
//     });

// exports.syncTeacherAssignment = functions.firestore
//     .document(getCollectionPath('classes') + '/{classId}')
//     .onUpdate((change, context) => {
//         // TODO: 수업 담당 강사가 바뀌면, 해당 강사의 assignedClasses 필드 업데이트
//     });