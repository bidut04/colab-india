import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const Layout = () => {
  const isLoggedIn = true; // Replace with real auth check

  return (
    <div className="flex">
      <Sidebar isLoggedIn={isLoggedIn} />
      <div className="flex-1">
        <Topbar />
        <main className="ml-64 mt-16 p-6 text-black bg-white min-h-screen">
          <Outlet /> {/* This renders your nested route components like <Home /> */}
        </main>
      </div>
    </div>
  );
};

export default Layout;
