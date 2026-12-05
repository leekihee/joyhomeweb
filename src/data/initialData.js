export const INITIAL_STUDENTS = [
    { id: '1', name: 'Kim Minsu', school: 'Hanoi Intl', grade: '5', phone: '090-1234-5678', parentName: 'Kim Dad', parentPhone: '090-9876-5432', status: 'active', joinDate: '2024-05-01', birthDate: '2013-05-20', pin: '1234', gender: 'male', classIds: ['1'], note: 'Allergic to peanuts' },
    { id: '2', name: 'Lee Jieun', school: 'KGS', grade: '8', phone: '090-2345-6789', parentName: 'Lee Mom', parentPhone: '090-8765-4321', status: 'active', joinDate: '2023-05-15', birthDate: '2010-08-15', pin: '5678', gender: 'female', classIds: ['2'], note: '' },
    { id: '3', name: 'Park Junho', school: 'UNIS', grade: '10', phone: '090-3456-7890', parentName: 'Park Dad', parentPhone: '090-7654-3210', status: 'paused', joinDate: '2022-11-10', birthDate: '2008-01-30', pin: '9012', gender: 'male', classIds: [], note: 'Preparing for SAT' },
];

export const INITIAL_TEACHERS = [
    { id: '1', name: 'Teacher Sarah', subject: 'English', phone: '090-1111-2222', email: 'sarah@joyhome.com' },
    { id: '2', name: 'Teacher John', subject: 'TOEFL', phone: '090-3333-4444', email: 'john@joyhome.com' }
];

export const INITIAL_CLASSES = [
    { id: '1', name: 'Primary English A', type: 'period', teacherId: '1', days: ['Mon', 'Wed', 'Fri'], startTime: '16:00', endTime: '17:30', feePerSession: 250000, minParticipation: 80, status: 'active' },
    { id: '2', name: 'Toefl Prep', type: 'session', teacherId: '2', days: ['Tue', 'Thu'], startTime: '18:00', endTime: '20:00', feePerSession: 400000, minParticipation: 80, status: 'active' },
];

export const INITIAL_TODOS = [
    { id: '1', text: 'Prepare Monthly Test', classId: '1', done: false, date: '2024-05-20' },
    { id: '2', text: 'Call Junho Parent', classId: '', done: true, date: '2024-05-20' }
];

export const INITIAL_PAYMENTS = [
    { id: '1', studentId: '1', amount: 3000000, date: null, status: 'unpaid', month: 'May', className: 'Primary English A' },
];

export const INITIAL_ATTENDANCE = [
    { id: '1', studentId: '1', date: new Date().toISOString().slice(0, 10), status: 'present', time: '15:55' },
    { id: '2', studentId: '2', date: new Date().toISOString().slice(0, 10), status: 'late', time: '16:15' },
];

export const INITIAL_COUNSELING = [];
