// src/utils/validation.js

/**
 * 학생 등록/수정 시 데이터 유효성을 검사합니다.
 * @param {object} data - 학생 데이터 객체
 * @param {object[]} existingStudents - 기존 학생 목록 (PIN 중복 체크용)
 * @param {boolean} isEditing - 수정 모드 여부
 * @returns {{isValid: boolean, errors: object}}
 */
export const validateStudent = (data, existingStudents, isEditing = false) => {
    const errors = {};
    
    // 필수 필드 검사
    if (!data.name?.trim()) {
        errors.name = '이름은 필수 입력 항목입니다.';
    }
    
    if (!data.phone?.trim()) {
        errors.phone = '학생 연락처는 필수입니다.';
    }
    
    // PIN 형식 및 중복 검사
    if (!data.pin || data.pin.length !== 4 || isNaN(Number(data.pin))) {
        errors.pin = 'PIN은 정확히 4자리 숫자여야 합니다.';
    } else {
        const pinExists = existingStudents.some(s => 
            s.pin === data.pin && (!isEditing || s.id !== data.id)
        );
        if (pinExists) {
            errors.pin = '이미 사용 중인 출결 PIN입니다. 다른 번호를 사용하세요.';
        }
    }
    
    // 전화번호 형식 (선택 사항: 원하시면 포맷 검사 추가 가능)
    // if (data.phone && !/^0\d{1,2}-\d{3,4}-\d{4}$/.test(data.phone)) {
    //     errors.phone = '연락처 형식을 확인해주세요 (예: 010-1234-5678)';
    // }
    
    return { 
        isValid: Object.keys(errors).length === 0, 
        errors 
    };
};