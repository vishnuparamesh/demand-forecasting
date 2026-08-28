import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppLayout({ title, sub }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        {title && <Topbar title={title} sub={sub} />}
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
