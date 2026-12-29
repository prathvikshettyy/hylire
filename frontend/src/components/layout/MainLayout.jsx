import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

const MainLayout = ({ children }) => {
  return (
    <div className="app-container">
      {/* Dynamic Ambient Background orbs */}
      <div className="bg-glow-container">
        <div className="bg-orb orb-1" />
        <div className="bg-orb orb-2" />
      </div>

      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="app-content">
        <Header />
        {children}
      </div>
    </div>
  );
};

export default MainLayout;
