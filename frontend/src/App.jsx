import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import POS from './pages/POS';
import KDS from './pages/KDS';
import Admin from './pages/Admin';
import { ChefHat, MonitorSmartphone, LayoutDashboard } from 'lucide-react';

const NavItem = ({ to, icon: Icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl transition-all duration-300 font-semibold ${
        isActive 
          ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/40 translate-y-[-2px]' 
          : 'text-gray-600 hover:bg-white hover:shadow-md hover:text-brand-600'
      }`}
    >
      <Icon size={20} className={isActive ? 'animate-pulse' : ''} />
      <span>{label}</span>
    </Link>
  );
};

const Navbar = () => (
  <nav className="glass sticky top-4 mx-4 md:mx-8 z-50 flex justify-between items-center px-6 py-4 mb-10 rounded-2xl">
    <div className="flex items-center space-x-3">
      <div className="w-12 h-12 bg-gradient-to-br from-brand-400 to-brand-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-xl shadow-brand-500/30 ring-4 ring-white/50">
        G
      </div>
      <div className="flex flex-col">
        <span className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 tracking-tight leading-none">
          GestioDemesas
        </span>
        <span className="text-xs font-bold text-brand-500 uppercase tracking-widest mt-1">Smart POS & KDS</span>
      </div>
    </div>
    <div className="flex space-x-3">
      <NavItem to="/" icon={MonitorSmartphone} label="POS Mesero" />
      <NavItem to="/kds" icon={ChefHat} label="Cocina KDS" />
      <NavItem to="/admin" icon={LayoutDashboard} label="Admin" />
    </div>
  </nav>
);

const App = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans selection:bg-brand-200">
        <Navbar />
        <main className="container mx-auto px-4 pb-12">
          <Routes>
            <Route path="/" element={<POS />} />
            <Route path="/kds" element={<KDS />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;
