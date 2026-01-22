
import React, { useState } from 'react';
import { Order, Customer } from '../types';
import Table from './ui/Table';
import Button from './ui/Button';
import { PlusCircle, Calendar, DollarSign, User, X, Trash2, Edit, ClipboardList, CheckCircle, ArrowRight, Clock, AlertCircle } from 'lucide-react';
import { useData } from '../context/DataContext';

const OrderManagement: React.FC = () => {
  const { orders, customers, addOrder, updateOrder, deleteOrder, completeOrder, addCustomer } = useData();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const getToday = () => new Date().toISOString().split('T')[0];
  const getNextWeek = () => {
      const d = new Date();
      d.setDate(d.getDate() + 7);
      return d.toISOString().split('T')[0];
  };

  const initialOrderState = {
      id: 0,
      customerId: '',
      productName: '',
      details: '',
      quantity: 1,
      totalPrice: '',
      deposit: '',
      orderDate: getToday(),
      deliveryDate: getNextWeek(),
      status: 'قيد التنفيذ',
      notes: ''
  };

  const [currentOrder, setCurrentOrder] = useState(initialOrderState);

  // Quick Customer State
  const [isQuickCustomerModalOpen, setIsQuickCustomerModalOpen] = useState(false);
  const [quickCustomer, setQuickCustomer] = useState({ name: '', phone: '' });

  const handleOpenAdd = () => {
      setIsEditMode(false);
      setCurrentOrder(initialOrderState);
      setIsAddModalOpen(true);
  };

  const handleOpenEdit = (order: Order) => {
      setIsEditMode(true);
      setCurrentOrder({
          ...order,
          customerId: order.customerId.toString(),
          totalPrice: order.totalPrice.toString(),
          deposit: order.deposit.toString(),
      });
      setIsAddModalOpen(true);
  };

  const handleSubmitOrder = () => {
      if (!currentOrder.customerId || !currentOrder.productName || !currentOrder.totalPrice) return alert('يرجى تعبئة الحقول الأساسية (العميل، المنتج، السعر)');

      const orderData: Order = {
          id: isEditMode ? currentOrder.id : Date.now(),
          customerId: parseInt(currentOrder.customerId),
          productName: currentOrder.productName,
          details: currentOrder.details,
          quantity: currentOrder.quantity,
          totalPrice: parseFloat(currentOrder.totalPrice),
          deposit: parseFloat(currentOrder.deposit) || 0,
          orderDate: currentOrder.orderDate,
          deliveryDate: currentOrder.deliveryDate,
          status: currentOrder.status as any,
          notes: currentOrder.notes
      };

      if (isEditMode) {
          updateOrder(orderData);
      } else {
          addOrder(orderData);
      }
      setIsAddModalOpen(false);
  };

  const handleCompleteOrder = (order: Order) => {
      if (window.confirm(`هل أنت متأكد من تسليم الطلبية وترحيلها للفواتير؟\n\nسيتم:\n1. إنشاء فاتورة مبيعات بقيمة ${order.totalPrice} د.أ\n2. تسجيل العربون (${order.deposit} د.أ) كدفعة للعميل\n3. تغيير حالة الطلب إلى "تم التسليم"`)) {
          completeOrder(order.id);
      }
  };

  const handleDeleteOrder = (id: number) => {
      if(window.confirm('هل تريد حذف هذا الطلب نهائياً؟')) deleteOrder(id);
  }

  const handleQuickAddCustomer = () => {
    if (!quickCustomer.name) return alert('الاسم مطلوب');
    const newId = customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1;
    addCustomer({ id: newId, name: quickCustomer.name, phone: quickCustomer.phone || '-', type: 'فرد', address: '-' });
    setCurrentOrder(prev => ({ ...prev, customerId: newId.toString() }));
    setIsQuickCustomerModalOpen(false);
    setQuickCustomer({ name: '', phone: '' });
  };

  const getStatusColor = (status: string) => {
      switch(status) {
          case 'قيد التنفيذ': return 'bg-blue-100 text-blue-700';
          case 'جاهز للتسليم': return 'bg-amber-100 text-amber-700';
          case 'تم التسليم': return 'bg-emerald-100 text-emerald-700';
          case 'ملغي': return 'bg-red-100 text-red-700';
          default: return 'bg-slate-100';
      }
  };

  return (
    <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm space-y-6 animate-fadeIn">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h2 className="text-xl font-bold text-slate-800">الطلبيات والتفصيل</h2>
            <p className="text-sm text-slate-500">متابعة طلبات العملاء ومواعيد التسليم</p>
        </div>
        <Button icon={<PlusCircle size={16}/>} onClick={handleOpenAdd}>طلب جديد</Button>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block">
        <Table headers={['رقم الطلب', 'العميل', 'تفاصيل المنتج', 'السعر / العربون', 'موعد التسليم', 'الحالة', 'إجراءات']}>
            {orders.map(order => {
                const customer = customers.find(c => c.id === order.customerId);
                const isLate = new Date(order.deliveryDate) < new Date() && order.status !== 'تم التسليم';
                
                return (
                    <tr key={order.id} className="hover:bg-stone-50">
                        <td className="px-6 py-4 font-mono text-slate-600">#{order.id.toString().slice(-4)}</td>
                        <td className="px-6 py-4 font-bold text-slate-800">{customer?.name || 'عميل محذوف'}</td>
                        <td className="px-6 py-4">
                            <p className="font-bold text-slate-700">{order.productName}</p>
                            <p className="text-xs text-slate-500 max-w-xs truncate">{order.details}</p>
                        </td>
                        <td className="px-6 py-4">
                            <div className="text-sm">
                                <span className="font-bold">{order.totalPrice.toLocaleString()}</span>
                                <span className="text-slate-400 mx-1">/</span>
                                <span className="text-emerald-600">{order.deposit.toLocaleString()} عربون</span>
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                                <span>{order.deliveryDate}</span>
                                {isLate && <AlertCircle size={14} className="text-red-500" title="تجاوز موعد التسليم"/>}
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${getStatusColor(order.status)}`}>
                                {order.status}
                            </span>
                        </td>
                        <td className="px-6 py-4 flex items-center gap-2">
                            {order.status !== 'تم التسليم' && (
                                <button 
                                    onClick={() => handleCompleteOrder(order)} 
                                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" 
                                    title="تسليم وترحيل للفاتورة"
                                >
                                    <CheckCircle size={18}/>
                                </button>
                            )}
                            <button onClick={() => handleOpenEdit(order)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit size={18}/></button>
                            <button onClick={() => handleDeleteOrder(order.id)} className="p-2 text-red-400 hover:text-red-600 transition-colors"><Trash2 size={18}/></button>
                        </td>
                    </tr>
                );
            })}
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
         {orders.map(order => {
             const customer = customers.find(c => c.id === order.customerId);
             return (
                 <div key={order.id} className="p-4 rounded-xl border border-stone-200 bg-stone-50 shadow-sm relative overflow-hidden">
                     <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-[10px] font-bold ${getStatusColor(order.status)}`}>
                         {order.status}
                     </div>
                     <div className="mt-4 mb-2">
                         <h3 className="font-bold text-slate-800 text-lg">{order.productName}</h3>
                         <p className="text-xs text-slate-500">{order.details}</p>
                     </div>
                     <div className="flex justify-between items-center text-sm mb-3">
                         <div className="flex items-center gap-2 text-slate-600">
                             <User size={14}/> {customer?.name}
                         </div>
                         <div className="flex items-center gap-2 text-slate-600">
                             <Calendar size={14}/> {order.deliveryDate}
                         </div>
                     </div>
                     <div className="bg-white p-3 rounded-lg border border-stone-100 flex justify-between items-center mb-3">
                        <div>
                            <span className="text-[10px] text-slate-400 block">الإجمالي</span>
                            <span className="font-bold text-slate-800">{order.totalPrice} د.أ</span>
                        </div>
                        <div>
                            <span className="text-[10px] text-slate-400 block">العربون</span>
                            <span className="font-bold text-emerald-600">{order.deposit} د.أ</span>
                        </div>
                     </div>
                     <div className="flex justify-end gap-2 border-t border-stone-200 pt-3">
                        {order.status !== 'تم التسليم' && (
                             <Button onClick={() => handleCompleteOrder(order)} className="h-9 text-xs bg-emerald-600 hover:bg-emerald-700">تسليم</Button>
                        )}
                        <button onClick={() => handleOpenEdit(order)} className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Edit size={18}/></button>
                        <button onClick={() => handleDeleteOrder(order.id)} className="p-2 bg-red-50 text-red-500 rounded-lg"><Trash2 size={18}/></button>
                     </div>
                 </div>
             );
         })}
      </div>

      {/* --- MODAL: ADD/EDIT ORDER --- */}
      {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)}></div>
              <div className="relative w-full max-w-lg bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn flex flex-col max-h-[90vh]">
                  <div className="p-5 border-b border-white/20 flex justify-between items-center shrink-0">
                      <h3 className="font-bold text-lg text-slate-900">{isEditMode ? 'تعديل طلب' : 'طلب جديد'}</h3>
                      <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4 overflow-y-auto">
                      
                      {/* Customer Selection */}
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-800 mr-2">العميل</label>
                          <div className="flex gap-2">
                            <select className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={currentOrder.customerId} onChange={e => setCurrentOrder({...currentOrder, customerId: e.target.value})}>
                                <option value="">اختر عميل...</option>
                                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <button onClick={() => setIsQuickCustomerModalOpen(true)} className="px-3 bg-white/50 border border-white/60 rounded-xl hover:bg-white/70 transition-colors"><PlusCircle/></button>
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                           <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-800 mr-2">نوع المنتج</label>
                                <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-500" placeholder="مثال: طقم كنب" value={currentOrder.productName} onChange={e => setCurrentOrder({...currentOrder, productName: e.target.value})}/>
                           </div>
                           <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-800 mr-2">الكمية</label>
                                <input type="number" min="1" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={currentOrder.quantity} onChange={e => setCurrentOrder({...currentOrder, quantity: parseInt(e.target.value)})}/>
                           </div>
                      </div>

                      <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-800 mr-2">تفاصيل ومواصفات</label>
                          <textarea className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-500 h-24 resize-none" placeholder="اللون، نوع الخشب، القماش..." value={currentOrder.details} onChange={e => setCurrentOrder({...currentOrder, details: e.target.value})}></textarea>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-800 mr-2">السعر الإجمالي</label>
                                <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={currentOrder.totalPrice} onChange={e => setCurrentOrder({...currentOrder, totalPrice: e.target.value})}/>
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-800 mr-2">العربون (الدفعة الأولى)</label>
                                <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-emerald-900 font-bold focus:bg-white/80 outline-none" value={currentOrder.deposit} onChange={e => setCurrentOrder({...currentOrder, deposit: e.target.value})}/>
                            </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                              <label className="text-xs font-bold text-slate-800 mr-2">تاريخ الطلب</label>
                              <input type="date" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={currentOrder.orderDate} onChange={e => setCurrentOrder({...currentOrder, orderDate: e.target.value})}/>
                          </div>
                          <div className="space-y-1">
                              <label className="text-xs font-bold text-slate-800 mr-2">موعد التسليم</label>
                              <input type="date" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={currentOrder.deliveryDate} onChange={e => setCurrentOrder({...currentOrder, deliveryDate: e.target.value})}/>
                          </div>
                      </div>

                       <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-800 mr-2">الحالة</label>
                           <select className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={currentOrder.status} onChange={e => setCurrentOrder({...currentOrder, status: e.target.value})}>
                                <option value="قيد التنفيذ">قيد التنفيذ</option>
                                <option value="جاهز للتسليم">جاهز للتسليم</option>
                                <option value="تم التسليم">تم التسليم</option>
                                <option value="ملغي">ملغي</option>
                            </select>
                       </div>

                      <div className="pt-2 flex gap-3">
                          <button onClick={handleSubmitOrder} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg transition-all">حفظ الطلب</button>
                          <button onClick={() => setIsAddModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold transition-all">إلغاء</button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* --- MODAL: QUICK CUSTOMER --- */}
      {isQuickCustomerModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsQuickCustomerModalOpen(false)}></div>
              <div className="relative w-full max-w-sm bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
                 <div className="p-5 border-b border-white/20 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-slate-900">عميل سريع</h3>
                      <button onClick={() => setIsQuickCustomerModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <input type="text" autoFocus className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="اسم العميل" value={quickCustomer.name} onChange={e => setQuickCustomer({...quickCustomer, name: e.target.value})}/>
                      <input type="tel" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="رقم الهاتف" value={quickCustomer.phone} onChange={e => setQuickCustomer({...quickCustomer, phone: e.target.value})}/>
                      <button onClick={handleQuickAddCustomer} className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg transition-all">إضافة</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default OrderManagement;
