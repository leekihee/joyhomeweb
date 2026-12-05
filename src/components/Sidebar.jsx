import React from 'react';
import {
    LayoutDashboard,
    Users,
    GraduationCap,
    BookOpen,
    CalendarCheck,
    CreditCard,
    MessageCircle,
    Image as ImageIcon,
    Megaphone,
    FileText,
    ImagePlus,
    Inbox,
    Sun,
    Sparkles,
    FolderOpen,
    X,
    LogOut
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen, t, onLogout }) => {
    const menuItems = [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
        { id: 'today_classes', label: t.todayClasses, icon: CalendarCheck }, // Changed id
        { id: 'students', label: t.students, icon: Users },
        { id: 'teachers', label: t.teachers, icon: GraduationCap },
        { id: 'classes', label: t.classes, icon: BookOpen },
        { id: 'summer', label: t.summerAdmin, icon: Sun },
        { id: 'attendance', label: t.attendance, icon: CalendarCheck },
        { id: 'payments', label: t.payments, icon: CreditCard },
        { id: 'documents', label: t.docsAdmin || 'Hồ sơ chuyên môn', icon: FolderOpen },
        { id: 'counseling', label: t.counseling, icon: MessageCircle },
        { id: 'site_content', label: t.siteContent, icon: ImageIcon },
        { id: 'manage_notices', label: t.noticesAdmin, icon: Megaphone },
        { id: 'manage_homework', label: t.homeworkAdmin, icon: FileText },
        { id: 'manage_gallery', label: t.galleryAdmin, icon: ImagePlus },
        { id: 'manage_messages', label: t.messagesAdmin, icon: Inbox },
        { id: 'exam_generator', label: t.examGenerator || '시험지 생성', icon: Sparkles },
    ];

    return (
        <>
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-30 z-20 md:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-purple-50 border-r border-purple-200 text-slate-700 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 shadow-lg md:shadow-none flex flex-col`}>
                <div className="flex items-center justify-between h-16 px-6 bg-purple-100/50 flex-shrink-0 border-b border-purple-100">
                    <div className="flex flex-col justify-center">
                        <div className="flex items-baseline gap-2">
                            <span className="text-xl font-extrabold tracking-tight leading-none">
                                <span className="text-green-600">JOYHOME</span>
                            </span>
                            <span className="text-[9px] font-medium text-slate-400 font-mono">
                                v1.2.7 · 260228
                            </span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-500 tracking-[0.15em] leading-tight mt-1">
                            ENGLISH CENTER
                        </span>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-400 hover:text-slate-600">
                        <X size={24} />
                    </button>
                </div>

                <div className="px-4 py-6 space-y-1 overflow-y-auto flex-1">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => {
                                setActiveTab(item.id);
                                setIsOpen(false);
                            }}
                            className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all ${activeTab === item.id
                                ? 'bg-white text-purple-700 shadow-md border border-purple-100'
                                : 'text-slate-600 hover:bg-purple-100/60 hover:text-purple-700'
                                }`}
                        >
                            <item.icon className={`w-5 h-5 mr-3 ${activeTab === item.id ? 'text-purple-600' : 'text-slate-400'}`} />
                            {item.label}
                        </button>
                    ))}
                </div>

                <div className="p-4 border-t border-purple-200 flex-shrink-0 bg-purple-50/50">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-purple-200 flex items-center justify-center text-sm font-bold text-purple-700 border border-purple-300">
                            A
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">{t.admin}</p>
                            <p className="text-xs text-slate-500 truncate">admin@joyhome.com</p>
                        </div>
                        <button onClick={onLogout} className="text-slate-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-full transition-colors" title={t.logout}>
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
