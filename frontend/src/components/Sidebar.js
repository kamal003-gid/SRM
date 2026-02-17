import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Upload, BarChart3, Brain, LineChart, Lightbulb } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/upload', icon: Upload, label: 'Upload Dataset' },
    { path: '/eda', icon: BarChart3, label: 'EDA' },
    { path: '/train', icon: Brain, label: 'Model Training' },
    { path: '/predict', icon: LineChart, label: 'Predictions' },
    { path: '/insights', icon: Lightbulb, label: 'Insights' },
  ];

  return (
    <div className="w-64 border-r border-slate-200 bg-white h-screen fixed left-0 top-0 flex flex-col" data-testid="sidebar">
      <div className="p-6 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-indigo-600" style={{ fontFamily: 'Manrope, sans-serif' }}>ML Analytics</h1>
        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider">Marketing Hub</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-md font-medium transition-all ${
                isActive
                  ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-slate-200">
        <div className="bg-slate-50 rounded-lg p-4">
          <p className="text-xs font-semibold text-slate-900 mb-1">Need Help?</p>
          <p className="text-xs text-slate-500">Check our documentation</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
