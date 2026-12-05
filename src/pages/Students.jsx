import React, { useState } from 'react';
import { Search, Plus, Filter, FileUp, FileDown, MoreHorizontal, AlertCircle, User, Edit, Trash2, ArrowUpDown } from 'lucide-react';
import StudentDetailModal from '../components/modals/StudentDetailModal';
import StudentFormModal from '../components/modals/StudentFormModal';
import DeleteAllStudentsModal from '../components/modals/DeleteAllStudentsModal';

const Students = ({ students, classes, attendance, payments, counseling, t, onAdd, onUpdate, onDelete, onDeleteAll }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [showModal, setShowModal] = useState(false);
    const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);
    const [editingStudent, setEditingStudent] = useState(null);
    const [viewingStudent, setViewingStudent] = useState(null);
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });

    // Helper to get class names string for sorting
    const getStudentClassNames = (student) => {
        if (!student.classIds || student.classIds.length === 0) return '';
        return student.classIds.map(id => classes.find(c => c.id === id)?.name || '').join(', ');
    };

    const sortedStudents = [...students].sort((a, b) => {
        let aValue, bValue;

        switch (sortConfig.key) {
            case 'name':
                aValue = a.name; bValue = b.name;
                break;
            case 'grade':
                // Extract number for better sorting if possible, else string sort
                aValue = a.grade; bValue = b.grade;
                break;
            case 'class':
                aValue = getStudentClassNames(a);
                bValue = getStudentClassNames(b);
                break;
            default:
                aValue = a.name; bValue = b.name;
        }

        if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
    });

    const filteredStudents = sortedStudents.filter(s => {
        const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            s.school.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || s.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const handleSort = (key) => {
        setSortConfig(prev => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
        }));
    };

    const handleEditClick = (student, e) => {
        e.stopPropagation();
        setEditingStudent(student);
        setShowModal(true);
    };

    const handleDeleteClick = (id, e) => {
        e.stopPropagation();
        if (window.confirm(t.msgDeleteConfirm)) {
            onDelete(id);
        }
    };

    const handleSave = (studentData) => {
        if (editingStudent) {
            onUpdate(studentData);
        } else {
            onAdd(studentData);
        }
    };

    const handleExportCSV = () => {
        const headers = ['Name', 'School', 'Grade', 'Phone', 'Parent Name', 'Parent Phone', 'Status', 'Join Date', 'Birth Date', 'Gender', 'PIN', 'Class IDs', 'Note'];
        const rows = students.map(s => [
            s.name, s.school, s.grade, s.phone, s.parentName, s.parentPhone, s.status, s.joinDate, s.birthDate, s.gender, s.pin, (s.classIds || []).join(', '), s.note
        ]);

        const csvContent = [
            '\uFEFF' + headers.join(','),
            ...rows.map(row => row.map(cell => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `students_${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        let headers = [];
        let dataRows = [];

        try {
            if (file.name.match(/\.(xlsx|xls)$/)) {
                // 엑셀 파서는 실제로 엑셀을 올릴 때만 내려받는다 (초기 번들에서 제외).
                const XLSX = await import('xlsx');
                const data = await file.arrayBuffer();
                const workbook = XLSX.read(data);
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
                if (rows.length < 2) return;
                headers = rows[0].map(h => String(h).trim().toLowerCase());
                dataRows = rows.slice(1);
            } else {
                const readFile = (f, enc) => new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = e => resolve(e.target.result);
                    reader.onerror = reject;
                    reader.readAsText(f, enc);
                });

                let text = await readFile(file, 'UTF-8');
                if (text.includes('\uFFFD')) {
                    try {
                        const altText = await readFile(file, 'windows-1258');
                        if (!altText.includes('\uFFFD')) text = altText;
                    } catch (e) {
                        console.warn(e);
                    }
                }

                const lines = text.split('\n');
                if (lines.length < 2) return;
                headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));

                dataRows = lines.slice(1).map(line => {
                    if (!line.trim()) return null;
                    const values = [];
                    let current = '';
                    let inQuote = false;
                    for (let i = 0; i < line.length; i++) {
                        const char = line[i];
                        if (char === '"') {
                            inQuote = !inQuote;
                        } else if (char === ',' && !inQuote) {
                            values.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
                            current = '';
                        } else {
                            current += char;
                        }
                    }
                    values.push(current.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
                    return values;
                }).filter(r => r !== null);
            }

            const getInd = (keys) => headers.findIndex(h => keys.includes(h));

            const idx = {
                name: getInd(['name', '이름']),
                school: getInd(['school', '학교']),
                grade: getInd(['grade', '학년']),
                phone: getInd(['phone', '연락처', 'mobile']),
                parentName: getInd(['parentname', '부모님성함']),
                parentPhone: getInd(['parentphone', '부모님연락처']),
                status: getInd(['status', '상태']),
                joinDate: getInd(['joindate', '입학일']),
                birthDate: getInd(['birthdate', '생년월일']),
                pin: getInd(['pin']),
                gender: getInd(['gender', '성별']),
                classIds: getInd(['class ids', 'classids', 'classes']),
                note: getInd(['note', '비고']),
            };

            const useFixedIndices = idx.name === -1;
            let questionMarkWarning = false;

            dataRows.forEach(values => {
                const getValue = (key, fixedIndex) => {
                    if (useFixedIndices) return values[fixedIndex];
                    const i = idx[key];
                    return i !== -1 && values[i] !== undefined ? values[i] : undefined;
                };

                const name = getValue('name', 1) || 'Unknown';
                if (String(name).includes('?') && !questionMarkWarning) {
                    questionMarkWarning = true;
                }

                // Parse Class IDs: split by comma if string, or take as is
                const rawClassIds = getValue('classIds');
                let parsedClassIds = [];
                if (rawClassIds) {
                    const rawList = String(rawClassIds).split(',').map(s => s.trim()).filter(s => s);
                    parsedClassIds = rawList.map(raw => {
                        // Check if it's already an ID
                        const directMatch = classes.find(c => c.id === raw);
                        if (directMatch) return raw;

                        // Check if it's a Name (case-insensitive)
                        const nameMatch = classes.find(c => c.name.toLowerCase() === raw.toLowerCase());
                        if (nameMatch) return nameMatch.id;

                        return null;
                    }).filter(id => id !== null);
                }

                const newStudent = {
                    name: name,
                    school: getValue('school', 2) || '',
                    grade: getValue('grade', 3) || '',
                    phone: getValue('phone', 4) || '',
                    parentName: getValue('parentName', 5) || '',
                    parentPhone: getValue('parentPhone', 6) || '',
                    status: (getValue('status', 7) || 'active').toLowerCase(),
                    joinDate: getValue('joinDate', 8) || new Date().toISOString().slice(0, 10),
                    birthDate: getValue('birthDate', 9) || '',
                    pin: getValue('pin', 10) || Math.floor(1000 + Math.random() * 9000).toString(),
                    gender: (getValue('gender', 11) || 'male').toLowerCase(),
                    note: getValue('note', 12) || '',
                    classIds: parsedClassIds
                };

                if (newStudent.name && newStudent.name !== 'Unknown') {
                    onAdd(newStudent);
                }
            });

            if (questionMarkWarning && !file.name.match(/\.(xlsx|xls)$/)) {
                alert("경고: 가져온 데이터의 이름에 '?'가 포함되어 있습니다. CSV 파일이 UTF-8 형식이 아닌 손상된 인코딩으로 저장되었을 가능성이 높습니다. 엑셀에서 'CSV UTF-8' 형식으로 다시 저장해주세요.\\n\\nWarning: Imported names contain '?'. Please save your CSV as 'CSV UTF-8' in Excel to preserve Vietnamese characters.");
            } else {
                alert(t.msgImportSuccess);
            }
        } catch (err) {
            console.error(err);
            alert(t.msgImportError);
        }
    };

    // Helper to get status colors
    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-700 border-green-200';
            case 'paused': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
            case 'out': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-slate-100 text-slate-500 border-slate-200';
        }
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{t.students} <span className="text-slate-400 text-lg font-medium ml-2">{students.length}</span></h2>
                <div className="flex gap-2 w-full md:w-auto">
                    <button
                        onClick={() => { setEditingStudent(null); setShowModal(true); }}
                        className="flex-1 md:flex-none bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-slate-300 flex items-center justify-center gap-2 transition-all"
                    >
                        <Plus size={18} /> {t.newStudentBtn}
                    </button>
                </div>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-300 flex flex-col md:flex-row gap-4 justify-between items-center">
                <div className="relative w-full md:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100 transition-all font-medium text-slate-700"
                        placeholder={t.searchPlaceholder}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                    <div className="flex bg-slate-100 p-1 rounded-xl">
                        {['all', 'active', 'paused', 'out'].map(status => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all whitespace-nowrap ${filterStatus === status ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                {status === 'all' ? 'All' : t[`status${status.charAt(0).toUpperCase() + status.slice(1)}`]}
                            </button>
                        ))}
                    </div>

                    <div className="h-6 w-px bg-slate-200 mx-2 hidden md:block"></div>

                    {/* Sorting Controls */}
                    <div className="flex bg-slate-100 p-1 rounded-xl items-center">
                        <span className="text-xs font-bold text-slate-400 px-2 uppercase">Sort By:</span>
                        <button onClick={() => handleSort('name')} className={`p-1.5 rounded-lg transition-colors ${sortConfig.key === 'name' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} title="Sort by Name">
                            Name {sortConfig.key === 'name' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </button>
                        <button onClick={() => handleSort('grade')} className={`p-1.5 rounded-lg transition-colors ${sortConfig.key === 'grade' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} title="Sort by Grade">
                            Grade {sortConfig.key === 'grade' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </button>
                        <button onClick={() => handleSort('class')} className={`p-1.5 rounded-lg transition-colors ${sortConfig.key === 'class' ? 'bg-white text-purple-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`} title="Sort by Class">
                            Class {sortConfig.key === 'class' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                        </button>
                    </div>

                    <div className="h-6 w-px bg-slate-200 mx-1 hidden md:block"></div>

                    <label className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg cursor-pointer transition-colors" title={t.btnImport}>
                        <FileUp size={20} />
                        <input type="file" className="hidden" accept=".csv, .xlsx, .xls" onChange={handleImport} />
                    </label>
                    <button onClick={handleExportCSV} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title={t.btnExport}>
                        <FileDown size={20} />
                    </button>
                    <button onClick={() => setShowDeleteAllModal(true)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete All Students">
                        <Trash2 size={20} />
                    </button>
                </div>
            </div>

            <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-300 overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider pl-6 cursor-pointer hover:text-purple-600" onClick={() => handleSort('name')}>
                                    {t.labelName} {sortConfig.key === 'name' && <ArrowUpDown size={12} className="inline ml-1" />}
                                </th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-purple-600" onClick={() => handleSort('grade')}>
                                    {t.labelSchool} / Grade {sortConfig.key === 'grade' && <ArrowUpDown size={12} className="inline ml-1" />}
                                </th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.labelPhone}</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{t.labelStatus}</th>
                                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right pr-6">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredStudents.map(student => {
                                const classNames = getStudentClassNames(student);
                                return (
                                    <tr
                                        key={student.id}
                                        onClick={() => setViewingStudent(student)}
                                        className="hover:bg-purple-50/50 transition-colors cursor-pointer group"
                                    >
                                        <td className="p-4 pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold overflow-hidden border border-slate-200 group-hover:border-purple-200 transition-colors">
                                                    {student.photo ? (
                                                        <img src={student.photo} alt={student.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <User size={20} />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800 text-sm group-hover:text-purple-700 transition-colors">{student.name}</p>
                                                    <p className="text-xs text-slate-400">{student.birthDate} ({student.gender === 'male' ? 'M' : 'F'})</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm font-medium text-slate-700">{student.school}</p>
                                            <div className="flex flex-wrap gap-1 mt-0.5">
                                                {student.grade && <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold border border-slate-200">{student.grade}</span>}
                                                {classNames && <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded border border-indigo-100 truncate max-w-[150px]">{classNames}</span>}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-sm font-medium text-slate-600">{student.phone}</p>
                                            <p className="text-xs text-slate-400">{student.parentName}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getStatusColor(student.status)}`}>
                                                {t[`status${student.status.charAt(0).toUpperCase() + student.status.slice(1)}`]}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right pr-6">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={(e) => handleEditClick(student, e)}
                                                    className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-purple-600 hover:border-purple-200 shadow-sm transition-all"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={(e) => handleDeleteClick(student.id, e)}
                                                    className="p-2 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-red-600 hover:border-red-200 shadow-sm transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                            {filteredStudents.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center py-12 text-slate-400">
                                        <AlertCircle size={32} className="mx-auto mb-2 opacity-20" />
                                        <p className="font-medium">{t.noResults}</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modals */}
            {showModal && (
                <StudentFormModal
                    t={t}
                    selectedStudent={editingStudent}
                    classes={classes}
                    existingStudents={students}
                    onClose={() => setShowModal(false)}
                    onSave={handleSave}
                />
            )}

            {showDeleteAllModal && (
                <DeleteAllStudentsModal
                    t={t}
                    onClose={() => setShowDeleteAllModal(false)}
                    onDeleteAll={onDeleteAll}
                />
            )}

            {viewingStudent && (
                <StudentDetailModal
                    student={viewingStudent}
                    classes={classes}
                    attendance={attendance}
                    payments={payments}
                    counseling={counseling}
                    t={t}
                    onClose={() => setViewingStudent(null)}
                />
            )}
        </div>
    );
};

export default Students;