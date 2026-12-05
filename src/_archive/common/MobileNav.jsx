// src/components/common/MobileNav.jsx (신규 파일)

import React from 'react';
import { 
    LayoutDashboard, Users, BookOpen, CalendarCheck, CreditCard, 
    MessageCircle, Menu, Settings as SettingsIcon 
} from 'lucide-react';

const MobileNav = ({ activeTab, setActiveTab, t, setSettingsOpen }) => {
    // 모바일에서 가장 자주 사용하는 5개 메뉴만 선택
    const menuItems = [
        { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
        { id: 'students', label: t.students, icon: Users },
        { id: 'classes', label: t.classes, icon: BookOpen },
        { id: 'attendance', label: t.attendance, icon: CalendarCheck },
        { id: 'payments', label: t.payments, icon: CreditCard },
        // settings는 메뉴바 우측에 별도로 배치
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 shadow-xl md:hidden z-20">
            <div className="flex justify-around items-center h-full">
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`flex flex-col items-center justify-center h-full w-1/5 text-xs font-medium transition-colors ${
                            activeTab === item.id 
                                ? 'text-purple-600 border-t-2 border-purple-500 -mt-0.5 pt-0.5' 
                                : 'text-slate-500 hover:text-purple-400'
                        }`}
                    >
                        <item.icon size={20} className="mb-0.5" />
                        {item.label}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default MobileNav;