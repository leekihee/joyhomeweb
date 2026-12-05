// src/components/common/Sidebar.jsx (Full Code)

import React from 'react';
import { 
    LayoutDashboard, Users, GraduationCap, BookOpen, CalendarCheck, CreditCard, 
    MessageCircle, X, LogOut, User, Menu, Settings as SettingsIcon 
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, isOpen, setIsOpen, t, onLogout, userRole }) => {
    const menuItems = [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
        { id: 'students', label: t.students, icon: Users },
        { id: 'teachers', label: t.teachers, icon: GraduationCap },
        { id: 'classes', label: t.classes, icon: BookOpen },
        { id: 'attendance', label: t.attendance, icon: CalendarCheck },
        { id: 'payments', label: t.payments, icon: CreditCard },
        { id: 'counseling', label: t.counseling, icon: MessageCircle },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-30 z-20 md:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}
            
            {/* Desktop Sidebar (MD 이상에서만 항상 보임) */}
            <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-purple-50 border-r border-purple-100 text-slate-700 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 shadow-lg md:shadow-none flex flex-col`}>
                <div className="flex items-center justify-between h-16 px-6 bg-purple-100/50 flex-shrink-0">
                    <div className="flex flex-col justify-center">
                        <span className="text-xl font-extrabold tracking-tight leading-none">
                            <span className="text-green-500">JOYHOME</span>
                        </span>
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
                            className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                                activeTab === item.id  
                                    ? 'bg-white text-purple-600 shadow-sm border border-purple-50'  
                                    : 'text-slate-500 hover:bg-purple-100/50 hover:text-purple-600'
                            }`}
                        >
                            <item.icon className={`w-5 h-5 mr-3 ${activeTab === item.id ? 'text-purple-500' : 'text-slate-400'}`} />
                            {item.label}
                        </button>
                    ))}
                </div>

                <div className="p-4 border-t border-purple-100 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-purple-200 flex items-center justify-center text-sm font-bold text-purple-600">
                            {userRole.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-700 truncate">{t.admin}</p>
                            <p className="text-xs text-slate-400 truncate">Role: {userRole}</p>
                        </div>
                        <button onClick={onLogout} className="text-slate-400 hover:text-red-400" title={t.logout}>
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Sidebar;