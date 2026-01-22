
import React from 'react';
import { Page } from '../App';
import { LayoutDashboard, Users, ShoppingCart, Truck, Building2, Armchair, LogOut, Settings, X, Package, ClipboardList } from 'lucide-react';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isOpen, setIsOpen, onLogout }) => {
  const navItems = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: <LayoutDashboard size={20} /> },
    // Orders merged into Sales
    { id: 'sales', label: 'المبيعات والطلبيات', icon: <ShoppingCart size={20} /> },
    { id: 'customers', label: 'العملاء', icon: <Building2 size={20} /> },
    { id: 'employees', label: 'الموظفين', icon: <Users size={20} /> },
    { id: 'suppliers', label: 'الموردين', icon: <Truck size={20} /> },
  ];

  const handleNavigation = (pageId: string) => {
    setCurrentPage(pageId as Page);
    // On mobile, close sidebar after navigation
    if (window.innerWidth < 768) {
        setIsOpen(false);
    }
  };

  const handleLogout = () => {
      // Execute logout immediately without confirmation
      onLogout();
  };

  const NavLink: React.FC<{ item: typeof navItems[0] }> = ({ item }) => {
    const isActive = currentPage === item.id;
    return (
        <li>
        <button
            onClick={() => handleNavigation(item.id)}
            className={`w-full flex items-center px-4 py-3 mx-3 my-1 rounded-md transition-all duration-200 group ${
            isActive
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:bg-slate-800 hover:text-amber-500'
            }`}
        >
            <span className={`${isActive ? 'text-white' : 'text-slate-500 group-hover:text-amber-500'} transition-colors`}>
                {item.icon}
            </span>
            <span className="mr-3 font-medium tracking-wide">{item.label}</span>
        </button>
        </li>
    );
  };

  return (
    <>
    <div className={`fixed inset-y-0 right-0 bg-slate-900 w-72 shadow-2xl transform ${isOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out z-30 md:translate-x-0`}>
        <div className="flex items-center justify-between h-20 px-6 border-b border-slate-800 bg-slate-950 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-600 rounded-lg">
                <Armchair className="text-white" size={24}/>
            </div>
            <div>
                <h2 className="text-xl font-bold text-white tracking-wider">أنتيكا</h2>
                <span className="text-xs text-slate-400 uppercase tracking-widest">للمفروشات</span>
            </div>
          </div>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        
        <nav className="py-6 flex flex-col h-[calc(100%-5rem)] overflow-y-auto scrollbar-hide">
          <p className="px-6 mb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider shrink-0">القائمة الرئيسية</p>
          <ul className="space-y-1 shrink-0">
            {navItems.map((item) => <NavLink key={item.id} item={item} />)}
          </ul>
          
           <div className="mt-auto border-t border-slate-800 pt-4 shrink-0 pb-6">
            <ul className="px-3">
                <li>
                    <button 
                        onClick={() => handleNavigation('settings')}
                        className={`w-full flex items-center px-4 py-3 rounded-md transition-colors ${currentPage === 'settings' ? 'bg-slate-800 text-amber-500' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
                    >
                        <Settings size={20} />
                        <span className="mr-3 font-medium">الإعدادات</span>
                    </button>
                </li>
                <li>
                    <button 
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-3 rounded-md text-red-400 hover:bg-red-900/20 hover:text-red-300 transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="mr-3 font-medium">تسجيل الخروج</span>
                    </button>
                </li>
            </ul>
        </div>
        </nav>
      </div>
       {isOpen && <div onClick={() => setIsOpen(false)} className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-20 md:hidden"></div>}
      </>
  );
};

export default Sidebar;
