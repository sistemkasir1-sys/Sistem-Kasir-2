
import React, { useState } from 'react';
import { AuthUser } from '../../types';
import {
  ChartBarIcon, CubeIcon, BeakerIcon, UserGroupIcon, CurrencyDollarIcon, Cog6ToothIcon, ArrowLeftOnRectangleIcon, TagIcon
} from '@heroicons/react/24/outline';
import AdminStats from './AdminStats';
import AdminProducts from './AdminProducts';
import AdminIngredients from './AdminIngredients';
import AdminEmployees from './AdminEmployees';
import AdminCosts from './AdminCosts';
import AdminCategories from './AdminCategories';

interface AdminDashboardProps {
  user: AuthUser;
  onLogout: () => void;
}

type AdminPage = 'stats' | 'products' | 'ingredients' | 'categories' | 'employees' | 'costs';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
  const [activePage, setActivePage] = useState<AdminPage>('stats');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const navigation = [
    { name: 'Dashboard', href: 'stats', icon: ChartBarIcon },
    { name: 'Products', href: 'products', icon: CubeIcon },
    { name: 'Ingredients', href: 'ingredients', icon: BeakerIcon },
    { name: 'Categories', href: 'categories', icon: TagIcon },
    { name: 'Operational', href: 'costs', icon: CurrencyDollarIcon },
    { name: 'Employees', href: 'employees', icon: UserGroupIcon },
  ];

  const renderPage = () => {
    switch (activePage) {
      case 'stats':
        return <AdminStats />;
      case 'products':
        return <AdminProducts />;
      case 'ingredients':
        return <AdminIngredients />;
      case 'categories':
        return <AdminCategories />;
      case 'employees':
        return <AdminEmployees />;
      case 'costs':
        return <AdminCosts />;
      default:
        return <AdminStats />;
    }
  };

  const NavItem: React.FC<{item: any, page: AdminPage, setPage: (page: AdminPage) => void}> = ({item, page, setPage}) => (
     <button
        onClick={() => setPage(item.href)}
        className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
          page === item.href ? 'bg-[#f1e0c6] text-[#6B4226]' : 'text-white hover:bg-[#80573d]'
        }`}
      >
        <item.icon className="h-6 w-6 mr-3" />
        {isSidebarOpen && <span>{item.name}</span>}
      </button>
  );

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className={`flex flex-col bg-[#6B4226] text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="flex items-center justify-between h-20 px-6 border-b border-gray-700">
            {isSidebarOpen && <span className="text-2xl font-bold">KopiLoka</span>}
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1 rounded-full text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white">
                <Cog6ToothIcon className="w-6 h-6"/>
            </button>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => <NavItem key={item.name} item={item} page={activePage} setPage={setActivePage as any} />)}
        </nav>
        <div className="px-4 py-6 border-t border-gray-700">
            <button
                onClick={onLogout}
                className="flex items-center w-full px-4 py-3 text-sm font-medium text-white rounded-lg hover:bg-[#80573d] transition-colors duration-200"
            >
                <ArrowLeftOnRectangleIcon className="w-6 h-6 mr-3" />
                {isSidebarOpen && <span>Logout</span>}
            </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between p-6 bg-white border-b">
          <h1 className="text-2xl font-semibold text-gray-800 capitalize">{activePage}</h1>
          <div className="text-right">
            <p className="font-semibold text-[#6B4226]">{user.name}</p>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6 custom-scrollbar">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
