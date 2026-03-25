
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isPublicPage = location.pathname === '/' || location.pathname === '/login' || location.pathname === '/register';

  if (isPublicPage) {
    return <div className="min-h-screen flex flex-col">{children}</div>;
  }

  const menuItems = [
    { name: 'Dashboard', icon: 'fa-chart-pie', path: '/dashboard' },
    { name: 'Shipments', icon: 'fa-box', path: '/shipments' },
    ...(user?.role === UserRole.ADMIN ? [
      { name: 'Users', icon: 'fa-users', path: '/admin/users' },
      { name: 'System', icon: 'fa-database', path: '/admin/system' }
    ] : []),
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col hidden md:flex">
        <div className="p-6 flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <i className="fas fa-shipping-fast text-xl"></i>
          </div>
          <span className="text-xl font-bold tracking-tight">Flexship</span>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <i className={`fas ${item.icon} w-5`}></i>
              <span className="font-medium">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center space-x-3 px-4 py-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-xs">
              {user?.name.charAt(0)}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-[10px] text-slate-500 truncate uppercase tracking-tighter">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full mt-2 flex items-center space-x-3 px-4 py-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
          >
            <i className="fas fa-sign-out-alt w-5"></i>
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b flex items-center justify-between px-8">
          <h2 className="text-lg font-semibold text-gray-800">
            {menuItems.find(i => i.path === location.pathname)?.name || 'Flexship Tracker'}
          </h2>
          <div className="flex items-center space-x-4">
             <button className="text-gray-400 hover:text-gray-600">
               <i className="far fa-bell text-xl"></i>
             </button>
             <div className="h-8 w-[1px] bg-gray-200"></div>
             <span className="text-sm text-gray-500 hidden sm:inline">System Live</span>
             <div className="w-2 h-2 rounded-full bg-green-500"></div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
