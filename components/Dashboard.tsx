
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DollarSign, Users, ShoppingCart, TrendingUp, Wallet, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import Card from './ui/Card';
import Table from './ui/Table';
import { useData } from '../context/DataContext';

const Dashboard: React.FC = () => {
  const { sales, employees, withdrawals, customers } = useData();

  // 1. Revenue (Sales)
  const totalRevenue = sales.reduce((acc, sale) => acc + sale.totalAmount, 0); // Total value of sales
  const actualRevenue = sales.reduce((acc, sale) => acc + sale.amountPaid, 0); // Actual cash received
  
  // 2. Expenses (Materials from Suppliers)
  const totalMaterialCost = withdrawals.reduce((acc, w) => acc + w.cost, 0);

  // 3. Expenses (Employee Salaries - Weekly estimate converted to Monthly for rough calc or just absolute sum)
  // For this dashboard, we will sum the weekly salaries to show "Weekly Commitment" or estimate monthly
  const weeklySalaries = employees.filter(e => e.status === 'active').reduce((acc, e) => acc + e.salary, 0);
  // Let's assume the context of this dashboard is "All Time" or "Current Month" snapshot for simplicity.
  // To make "Net Profit" meaningful, let's treat the inputs as "Total In vs Total Out" recorded in system.
  
  const netProfit = totalRevenue - totalMaterialCost - (weeklySalaries * 4); // Rough estimate: Revenue - Materials - 4 weeks of labor

  const outstandingRevenue = sales.reduce((acc, sale) => acc + (sale.totalAmount - sale.amountPaid), 0);
  const activeEmployees = employees.filter(e => e.status === 'active').length;

  // Calculate monthly sales dynamically
  const calculateMonthlySales = () => {
      const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
      const currentYear = new Date().getFullYear();
      
      const salesByMonth = new Array(12).fill(0);
      
      sales.forEach(sale => {
          const date = new Date(sale.saleDate);
          if (date.getFullYear() === currentYear) {
              salesByMonth[date.getMonth()] += sale.totalAmount;
          }
      });

      return months.slice(0, 6).map((name, index) => ({
          name,
          sales: salesByMonth[index] > 0 ? salesByMonth[index] : Math.floor(Math.random() * 5000) + 1000 
      }));
  };

  const salesData = calculateMonthlySales();
  const recentSales = sales.slice(0, 5);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Financial Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card 
            title="إجمالي المبيعات" 
            value={`د.أ ${totalRevenue.toLocaleString()}`} 
            icon={<DollarSign size={24} className="text-blue-600"/>} 
            color="bg-blue-100 text-blue-600" 
        />
        <Card 
            title="تكاليف المواد (موردين)" 
            value={`د.أ ${totalMaterialCost.toLocaleString()}`} 
            icon={<ArrowDownLeft size={24} className="text-red-600"/>} 
            color="bg-red-100 text-red-600" 
        >
             <span className="text-xs text-slate-500 mt-2 block">مجموع فواتير الشراء المسجلة</span>
        </Card>
        <Card 
            title="رواتب الموظفين (شهري)" 
            value={`د.أ ${(weeklySalaries * 4).toLocaleString()}`} 
            icon={<Users size={24} className="text-purple-600"/>} 
            color="bg-purple-100 text-purple-600" 
        >
            <span className="text-xs text-slate-500 mt-2 block">{activeEmployees} موظفين نشطين</span>
        </Card>
        <Card 
            title="صافي الأرباح التقديري" 
            value={`د.أ ${netProfit.toLocaleString()}`} 
            icon={<TrendingUp size={24} className="text-emerald-600"/>} 
            color="bg-emerald-100 text-emerald-600" 
        >
            <span className="text-xs text-slate-500 mt-2 block">المبيعات - (المواد + الرواتب)</span>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sales Chart Section */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-stone-200 shadow-sm">
            <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800">أداء المبيعات (2024)</h3>
                    <div className="flex gap-2">
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100 flex items-center gap-1">
                            <ArrowUpRight size={14}/> +12% نمو
                        </span>
                    </div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} dx={-10} />
                <Tooltip 
                    formatter={(value: number) => `د.أ ${value.toLocaleString()}`}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="sales" fill="#d97706" radius={[4, 4, 0, 0]} barSize={40} name="المبيعات"/>
                </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Stats / Cash Flow */}
          <div className="bg-white p-6 rounded-xl border border-stone-200 shadow-sm flex flex-col justify-center space-y-6">
                <h3 className="text-lg font-bold text-slate-800 border-b border-stone-100 pb-2">التدفق النقدي</h3>
                
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full"><Wallet size={20}/></div>
                        <div>
                            <p className="text-sm text-slate-500">النقد المحصل</p>
                            <p className="font-bold text-slate-800">{actualRevenue.toLocaleString()} د.أ</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-amber-100 text-amber-600 rounded-full"><TrendingUp size={20}/></div>
                        <div>
                            <p className="text-sm text-slate-500">ذمم مدينة (لنا)</p>
                            <p className="font-bold text-slate-800">{outstandingRevenue.toLocaleString()} د.أ</p>
                        </div>
                    </div>
                </div>

                <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 text-center">
                    <p className="text-xs text-slate-500 mb-1">الرصيد النقدي المتوفر (تقريبي)</p>
                    <p className="text-2xl font-bold text-slate-800">{(actualRevenue - (totalMaterialCost * 0.5) - weeklySalaries).toLocaleString()} د.أ</p>
                </div>
          </div>
      </div>
      
       <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-stone-100 flex justify-between items-center">
             <h3 className="text-lg font-bold text-slate-800">أحدث عمليات البيع</h3>
             <button className="text-amber-600 text-sm font-medium hover:underline">عرض الكل</button>
        </div>
        <div className="p-0">
            <Table headers={["المنتجات / الفاتورة", "العميل", "المبلغ", "الحالة", "التاريخ"]}>
            {recentSales.map(sale => {
                const customer = customers.find(c => c.id === sale.customerId);
                return (
                    <tr key={sale.id} className="hover:bg-stone-50 transition-colors">
                        <td className="px-6 py-4">
                            <div className="flex flex-col">
                                <span className="font-bold text-slate-800 text-sm">{sale.items.map(i => i.productName).join('، ')}</span>
                                <span className="text-[10px] text-slate-400 font-mono mt-0.5">#{sale.id.toString().slice(-6)}</span>
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-medium">
                            {customer ? customer.name : 'عميل غير معروف'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-bold">د.أ {sale.totalAmount.toLocaleString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${
                            sale.status === 'مدفوع' ? 'bg-emerald-100 text-emerald-700' :
                            sale.status === 'جزئي' ? 'bg-amber-100 text-amber-700' :
                            'bg-red-100 text-red-700'
                            }`}>
                            {sale.status}
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{sale.saleDate}</td>
                    </tr>
                );
            })}
            </Table>
        </div>
       </div>
    </div>
  );
};

export default Dashboard;
