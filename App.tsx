
import React, { useState, useRef, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import EmployeeManagement from './components/EmployeeManagement';
import SalesManagement from './components/SalesManagement';
import CustomerManagement from './components/CustomerManagement';
import SupplierManagement from './components/SupplierManagement';
import Settings from './components/Settings';
import Login from './components/Login';
import { Menu, X, Bell, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { DataProvider, useData } from './context/DataContext';

export type Page = 'dashboard' | 'employees' | 'sales' | 'customers' | 'suppliers' | 'settings';

// Separate component for the content to access useData context
const AppContent: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const { sales, withdrawals, orders } = useData();
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  
  // Notification State
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  // Derive Notifications dynamically
  const unpaidSalesCount = sales.filter(s => s.status === 'غير مدفوع').length;
  // Mock logic for low stock based on withdrawals history (simulated)
  const lowStockItems = withdrawals.length > 0 ? 1 : 0; 
  // Late orders
  const lateOrders = orders.filter(o => new Date(o.deliveryDate) < new Date() && o.status !== 'تم التسليم').length;

  const notifications = [
    ...(unpaidSalesCount > 0 ? [{
        id: 1,
        title: 'فواتير غير مدفوعة',
        message: `يوجد ${unpaidSalesCount} فواتير بيع لم يتم سدادها بعد.`,
        type: 'warning',
        time: 'الآن'
    }] : []),
    ...(lateOrders > 0 ? [{
        id: 4,
        title: 'طلبيات متأخرة',
        message: `يوجد ${lateOrders} طلبات تجاوزت موعد التسليم.`,
        type: 'alert',
        time: 'الآن'
    }] : []),
    ...(lowStockItems > 0 ? [{
        id: 2,
        title: 'تنبيه مخزون',
        message: 'مخزون "إسفنج ضغط عالي" وصل للحد الأدنى.',
        type: 'alert',
        time: 'منذ 2 ساعة'
    }] : []),
    {
        id: 3,
        title: 'نسخة احتياطية',
        message: 'تم أخذ نسخة احتياطية للنظام تلقائياً.',
        type: 'success',
        time: 'منذ 5 ساعات'
    }
  ];

  const unreadCount = notifications.length;

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  /**
   * Main router for application pages
   */
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'employees':
        return <EmployeeManagement />;
      case 'sales':
        return <SalesManagement />;
      case 'customers':
        return <CustomerManagement />;
      case 'suppliers':
        return <SupplierManagement />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };
  
  const pageTitles: { [key in Page]: string } = {
    dashboard: 'لوحة التحكم الرئيسية',
    employees: 'إدارة الموظفين',
    sales: 'المبيعات والطلبيات',
    customers: 'إدارة التجار والعملاء',
    suppliers: 'إدارة الموردين',
    settings: 'إعدادات النظام',
  };

  return (
        <div className="flex h-screen bg-stone-50 text-slate-800 font-sans overflow-hidden">
        <Sidebar 
            currentPage={currentPage} 
            setCurrentPage={setCurrentPage}
            isOpen={isSidebarOpen}
            setIsOpen={setSidebarOpen}
            onLogout={onLogout}
        />
        <div className={`flex-1 flex flex-col transition-all duration-300 h-full ${isSidebarOpen ? 'md:mr-72' : 'mr-0'}`}>
            <header className="bg-white border-b border-stone-200 h-16 flex justify-between items-center px-4 md:px-6 sticky top-0 z-20 shrink-0">
            <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="text-slate-500 hover:text-slate-700 focus:outline-none md:hidden transition-colors p-1">
                {isSidebarOpen ? <X /> : <Menu />}
                </button>
                <h1 className="text-lg md:text-xl font-bold text-slate-800 truncate">{pageTitles[currentPage]}</h1>
            </div>
            
            <div className="flex items-center space-x-4 space-x-reverse">
                {/* Notification Dropdown */}
                <div className="relative" ref={notificationRef}>
                    <button 
                        onClick={() => setShowNotifications(!showNotifications)}
                        className={`p-2 transition-colors relative rounded-full hover:bg-stone-100 ${showNotifications ? 'text-amber-600 bg-stone-50' : 'text-slate-400'}`}
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                        )}
                    </button>

                    {showNotifications && (
                        <div className="absolute left-0 mt-2 w-80 bg-white/90 backdrop-blur-xl rounded-xl shadow-2xl border border-white/50 overflow-hidden z-50 origin-top-left animate-fadeIn">
                            <div className="p-3 border-b border-stone-100/50 bg-slate-50/50 flex justify-between items-center">
                                <h3 className="font-bold text-sm text-slate-800">الإشعارات</h3>
                                <span className="text-xs text-slate-500 bg-white/50 px-2 py-0.5 rounded-full border border-stone-200/50">{unreadCount} جديد</span>
                            </div>
                            <div className="max-h-[300px] overflow-y-auto">
                                {notifications.length > 0 ? (
                                    notifications.map((notif) => (
                                        <div key={notif.id} className="p-3 border-b border-stone-100/30 hover:bg-white/40 transition-colors flex gap-3 items-start">
                                            <div className={`mt-1 p-1.5 rounded-full shrink-0 
                                                ${notif.type === 'alert' ? 'bg-red-100/80 text-red-600' : 
                                                  notif.type === 'warning' ? 'bg-amber-100/80 text-amber-600' : 
                                                  'bg-emerald-100/80 text-emerald-600'}`}>
                                                {notif.type === 'alert' ? <AlertCircle size={16} /> : 
                                                 notif.type === 'warning' ? <Info size={16} /> : 
                                                 <CheckCircle size={16} />}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-slate-800">{notif.title}</p>
                                                <p className="text-xs text-slate-500 mt-0.5">{notif.message}</p>
                                                <p className="text-[10px] text-slate-400 mt-1">{notif.time}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="p-8 text-center text-slate-400 text-sm">
                                        لا يوجد إشعارات جديدة
                                    </div>
                                )}
                            </div>
                            <div className="p-2 border-t border-stone-100/50 bg-slate-50/50 text-center">
                                <button className="text-xs font-medium text-amber-600 hover:text-amber-700">تحديد الكل كمقروء</button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-3 pr-4 border-r border-stone-200">
                    <div className="text-left hidden sm:block">
                        <p className="text-sm font-semibold text-slate-700">المسؤول</p>
                        <p className="text-xs text-slate-500">مدير النظام</p>
                    </div>
                    <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-slate-800 text-amber-500 flex items-center justify-center font-bold shadow-sm ring-2 ring-stone-100 text-sm md:text-base">
                        م
                    </div>
                </div>
            </div>
            </header>
            <main className="flex-1 p-4 md:p-8 overflow-y-auto overflow-x-hidden">
            {renderPage()}
            </main>
        </div>
        </div>
  );
};

const App: React.FC = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        // Check local storage for persistent login
        const loggedIn = localStorage.getItem('isLoggedIn') === 'true';
        if (loggedIn) setIsAuthenticated(true);
    }, []);

    const handleLogin = () => {
        localStorage.setItem('isLoggedIn', 'true');
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('isLoggedIn');
        setIsAuthenticated(false);
    };

    if (!isAuthenticated) {
        return <Login onLogin={handleLogin} />;
    }

    return (
        <DataProvider>
            <AppContent onLogout={handleLogout} />
        </DataProvider>
    );
}

export default App;
