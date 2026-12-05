import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import SiteApp from './site/SiteApp';

// 관리자 앱(페이지 14개 + 모달 8개 + firebase/auth + firebase/storage)은
// 학부모가 여는 공개 페이지에서는 전혀 필요 없다. 별도 청크로 떼어 낸다.
const AdminApp = lazy(() => import('./admin/AdminApp'));

const AdminFallback = () => (
  <div className="flex h-screen w-full items-center justify-center bg-slate-50">
    <div className="w-10 h-10 rounded-full border-4 border-purple-100 border-t-purple-500 animate-spin" />
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* /admin and anything under it → existing admin application (internal tab routing) */}
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<AdminFallback />}>
              <AdminApp />
            </Suspense>
          }
        />

        {/* Everything else → public-facing site (Home/About/Curriculum/Gallery/Notices/Homework/Contact) */}
        <Route path="/*" element={<SiteApp />} />
      </Routes>
    </BrowserRouter>
  );
}
