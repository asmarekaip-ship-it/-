
import React, { useState, useEffect, useRef } from 'react';
import { Sale, Customer, Order } from '../types';
import Table from './ui/Table';
import Button from './ui/Button';
import { PlusCircle, Calendar, DollarSign, User, X, Trash2, ShoppingCart, Printer, Armchair, FileText, ClipboardList, CheckCircle, Clock, AlertCircle, Edit, Download } from 'lucide-react';
import { useData } from '../context/DataContext';
import html2pdf from 'html2pdf.js';

const SalesManagement: React.FC = () => {
  const { 
      sales, customers, orders, 
      addSale, deleteSale, addCustomer, addCustomerPayment,
      addOrder, updateOrder, deleteOrder, completeOrder
  } = useData();

  // Tabs: 'orders' (Work in progress) | 'invoices' (Completed Sales)
  const [activeTab, setActiveTab] = useState<'orders' | 'invoices'>('orders');

  // Modals
  const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false); // To choose Sale vs Order
  const [isSaleModalOpen, setIsSaleModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isQuickCustomerModalOpen, setIsQuickCustomerModalOpen] = useState(false);
  const [isOrderEditMode, setIsOrderEditMode] = useState(false);

  // Forms Data
  const [newSale, setNewSale] = useState({ 
      customerId: '', productName: '', quantity: 1, cost: '', unitPrice: '', amountPaid: '' 
  });
  
  const getToday = () => new Date().toISOString().split('T')[0];
  const getNextWeek = () => {
      const d = new Date(); d.setDate(d.getDate() + 7); return d.toISOString().split('T')[0];
  };

  const initialOrderState = {
      id: 0, customerId: '', productName: '', details: '', quantity: 1, totalPrice: '', deposit: '', 
      orderDate: getToday(), deliveryDate: getNextWeek(), status: 'قيد التنفيذ', notes: ''
  };
  const [currentOrder, setCurrentOrder] = useState(initialOrderState);

  const [quickCustomer, setQuickCustomer] = useState({ name: '', phone: '' });

  // Refactored Print & Download State
  const [invoiceModalSale, setInvoiceModalSale] = useState<Sale | null>(null);
  const [pdfAction, setPdfAction] = useState(false);
  const printModalRef = useRef<HTMLDivElement>(null);

  // This single useEffect handles the entire PDF generation flow.
  useEffect(() => {
    // Only run if the modal is meant to be open AND a PDF action was triggered.
    if (invoiceModalSale && pdfAction && printModalRef.current) {
      const invoiceElement = document.getElementById('printable-area');

      if (!invoiceElement) {
        console.error("PDF generation failed: Printable area not found.");
        // Reset state to prevent getting stuck
        setInvoiceModalSale(null);
        setPdfAction(false);
        return;
      }

      const opt = {
        margin: 0,
        filename: `فاتورة-${invoiceModalSale.id}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, letterRendering: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };

      // Generate the PDF and handle cleanup
      html2pdf().from(invoiceElement).set(opt).save().then(() => {
        // On success, close the modal and reset the action flag
        setInvoiceModalSale(null);
        setPdfAction(false);
      }).catch(err => {
        console.error("PDF generation failed:", err);
        alert("حدث خطأ أثناء إنشاء ملف PDF.");
        // Cleanup on error
        setInvoiceModalSale(null);
        setPdfAction(false);
      });
    }
  }, [invoiceModalSale, pdfAction]);


  // --- Handlers for Sales ---
  const handleAddSale = () => {
      if(!newSale.customerId || !newSale.productName || !newSale.unitPrice) return alert('الرجاء تعبئة البيانات');
      const saleId = Date.now();
      const unitPrice = parseFloat(newSale.unitPrice);
      const totalAmount = unitPrice * newSale.quantity;
      const amountPaid = parseFloat(newSale.amountPaid) || 0;
      
      addSale({
          id: saleId, customerId: parseInt(newSale.customerId),
          items: [{ productName: newSale.productName, quantity: newSale.quantity, unitPrice: unitPrice, cost: parseFloat(newSale.cost) || 0 }],
          totalAmount, amountPaid, saleDate: getToday(),
          status: amountPaid >= totalAmount ? 'مدفوع' : amountPaid > 0 ? 'جزئي' : 'غير مدفوع'
      });

      if (amountPaid > 0) {
          addCustomerPayment({
              id: saleId + 1, customerId: parseInt(newSale.customerId),
              amount: amountPaid, date: getToday(), note: `دفعة فورية - فاتورة #${saleId.toString().slice(-4)}`
          });
      }
      setIsSaleModalOpen(false);
      setNewSale({ customerId: '', productName: '', quantity: 1, cost: '', unitPrice: '', amountPaid: '' });
      setActiveTab('invoices'); // Switch to invoice view
  };

  const handleDeleteSale = (id: number) => {
      if(window.confirm('حذف الفاتورة؟ لن يتم حذف الدفعات المرتبطة.')) deleteSale(id);
  }

  // --- Handlers for Orders ---
  const handleOpenOrderModal = (order?: Order) => {
      if (order) {
          setIsOrderEditMode(true);
          setCurrentOrder({
              ...order, customerId: order.customerId.toString(), 
              totalPrice: order.totalPrice.toString(), deposit: order.deposit.toString()
          });
      } else {
          setIsOrderEditMode(false);
          setCurrentOrder(initialOrderState);
      }
      setIsOrderModalOpen(true);
  };

  const handleSubmitOrder = () => {
      if (!currentOrder.customerId || !currentOrder.productName || !currentOrder.totalPrice) return alert('البيانات ناقصة');
      const orderData: Order = {
          id: isOrderEditMode ? currentOrder.id : Date.now(),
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
      isOrderEditMode ? updateOrder(orderData) : addOrder(orderData);
      setIsOrderModalOpen(false);
      setActiveTab('orders');
  };

  const handleCompleteOrder = (order: Order) => {
    if (window.confirm(`تسليم الطلبية وترحيلها للفواتير؟`)) {
        completeOrder(order.id);
        setActiveTab('invoices'); // Switch to see the new invoice
    }
  };

  const handleDeleteOrder = (id: number) => {
      if(window.confirm('هل أنت متأكد من حذف الطلب؟')) deleteOrder(id);
  };

  // --- Shared Handlers ---
  const handleQuickAddCustomer = () => {
    if (!quickCustomer.name) return;
    const newId = customers.length > 0 ? Math.max(...customers.map(c => c.id)) + 1 : 1;
    addCustomer({ id: newId, name: quickCustomer.name, phone: quickCustomer.phone || '-', type: 'فرد', address: '-' });
    
    // Auto select in open modal
    const sId = newId.toString();
    if (isSaleModalOpen) setNewSale(prev => ({ ...prev, customerId: sId }));
    if (isOrderModalOpen) setCurrentOrder(prev => ({ ...prev, customerId: sId }));
    
    setIsQuickCustomerModalOpen(false);
    setQuickCustomer({ name: '', phone: '' });
  };

  const getStatusColor = (status: string) => {
    switch(status) {
        case 'قيد التنفيذ': return 'bg-blue-100 text-blue-700';
        case 'جاهز للتسليم': return 'bg-amber-100 text-amber-700';
        case 'تم التسليم': return 'bg-emerald-100 text-emerald-700';
        case 'مدفوع': return 'bg-emerald-100 text-emerald-800';
        case 'جزئي': return 'bg-amber-100 text-amber-800';
        case 'غير مدفوع': return 'bg-red-100 text-red-800';
        default: return 'bg-slate-100';
    }
  };

  return (
    <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm space-y-6 animate-fadeIn pb-20">
       
       {/* Header & Tabs */}
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h2 className="text-xl font-bold text-slate-800">المبيعات والطلبيات</h2>
                <p className="text-sm text-slate-500">إدارة عمليات البيع المباشر وطلبات التفصيل</p>
            </div>
            <Button icon={<PlusCircle size={16}/>} onClick={() => setIsSelectionModalOpen(true)}>عملية جديدة</Button>
       </div>

       {/* Tabs Navigation */}
       <div className="flex border-b border-stone-200">
            <button onClick={() => setActiveTab('orders')} className={`px-6 py-3 font-bold text-sm transition-all relative outline-none rounded-t-lg flex items-center gap-2 ${activeTab === 'orders' ? 'text-amber-600 bg-amber-50/50' : 'text-slate-500 hover:text-slate-700 hover:bg-stone-50'}`}>
                <ClipboardList size={18} />
                <span>الطلبيات الجارية</span>
                <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'orders' ? 'bg-amber-100 text-amber-700' : 'bg-stone-200 text-stone-600'}`}>
                    {orders.filter(o => o.status !== 'تم التسليم').length}
                </span>
                {activeTab === 'orders' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-amber-600 rounded-t-full"></div>}
            </button>
            <button onClick={() => setActiveTab('invoices')} className={`px-6 py-3 font-bold text-sm transition-all relative outline-none rounded-t-lg flex items-center gap-2 ${activeTab === 'invoices' ? 'text-amber-600 bg-amber-50/50' : 'text-slate-500 hover:text-slate-700 hover:bg-stone-50'}`}>
                <FileText size={18} />
                <span>أرشيف الفواتير</span>
                <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'invoices' ? 'bg-amber-100 text-amber-700' : 'bg-stone-200 text-stone-600'}`}>
                    {sales.length}
                </span>
                {activeTab === 'invoices' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-amber-600 rounded-t-full"></div>}
            </button>
       </div>

       {/* Content: ORDERS TAB */}
       {activeTab === 'orders' && (
           <div className="animate-fadeIn">
               <div className="hidden md:block">
                    <Table headers={['رقم الطلب', 'العميل', 'تفاصيل المنتج', 'السعر / العربون', 'التسليم', 'الحالة', 'إجراءات']}>
                        {orders.filter(o => o.status !== 'تم التسليم').length === 0 && (
                            <tr><td colSpan={7} className="text-center py-8 text-slate-400">لا يوجد طلبيات قيد التنفيذ حالياً</td></tr>
                        )}
                        {orders.filter(o => o.status !== 'تم التسليم').map(order => {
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
                                        <button onClick={() => handleCompleteOrder(order)} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="تسليم وترحيل للفاتورة"><CheckCircle size={18}/></button>
                                        <button onClick={() => handleOpenOrderModal(order)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit size={18}/></button>
                                        <button onClick={() => handleDeleteOrder(order.id)} className="p-2 text-red-400 hover:text-red-600 transition-colors"><Trash2 size={18}/></button>
                                    </td>
                                </tr>
                             );
                        })}
                    </Table>
               </div>
               {/* Mobile Order Cards */}
               <div className="md:hidden space-y-3">
                   {orders.filter(o => o.status !== 'تم التسليم').map(order => {
                       const customer = customers.find(c => c.id === order.customerId);
                       return (
                           <div key={order.id} className="p-4 rounded-xl border border-stone-200 bg-stone-50 shadow-sm relative overflow-hidden">
                                <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-[10px] font-bold ${getStatusColor(order.status)}`}>{order.status}</div>
                                <div className="mt-4 mb-2">
                                    <h3 className="font-bold text-slate-800 text-lg">{order.productName}</h3>
                                    <p className="text-xs text-slate-500">{order.details}</p>
                                </div>
                                <div className="flex justify-between items-center text-sm mb-3">
                                    <div className="flex items-center gap-2 text-slate-600"><User size={14}/> {customer?.name}</div>
                                    <div className="flex items-center gap-2 text-slate-600"><Calendar size={14}/> {order.deliveryDate}</div>
                                </div>
                                <div className="flex justify-end gap-2 border-t border-stone-200 pt-3">
                                    <Button onClick={() => handleCompleteOrder(order)} className="h-9 text-xs bg-emerald-600 hover:bg-emerald-700">تسليم</Button>
                                    <button onClick={() => handleOpenOrderModal(order)} className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Edit size={18}/></button>
                                </div>
                           </div>
                       )
                   })}
               </div>
           </div>
       )}

       {/* Content: INVOICES TAB */}
       {activeTab === 'invoices' && (
           <div className="animate-fadeIn">
               <div className="hidden md:block">
                   <Table headers={['رقم الفاتورة', 'العميل', 'المبلغ الإجمالي', 'المدفوع', 'التاريخ', 'الحالة', 'إجراءات']}>
                       {sales.map(sale => {
                           const customer = customers.find(c => c.id === sale.customerId);
                           return (
                               <tr key={sale.id} className="hover:bg-stone-50">
                                   <td className="px-6 py-4 font-mono text-slate-600">#{sale.id.toString().slice(-4)}</td>
                                   <td className="px-6 py-4 font-bold text-slate-800">{customer?.name || 'عميل محذوف'}</td>
                                   <td className="px-6 py-4 font-bold text-slate-800">{sale.totalAmount.toLocaleString()} د.أ</td>
                                   <td className="px-6 py-4 text-emerald-600">{sale.amountPaid.toLocaleString()} د.أ</td>
                                   <td className="px-6 py-4 text-slate-500">{sale.saleDate}</td>
                                   <td className="px-6 py-4">
                                       <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${sale.status === 'مدفوع' ? 'bg-emerald-100 text-emerald-800' : sale.status === 'جزئي' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                                           {sale.status}
                                       </span>
                                   </td>
                                   <td className="px-6 py-4 flex gap-2">
                                       <button onClick={() => { setPdfAction(true); setInvoiceModalSale(sale); }} className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all" title="تحميل PDF"><Download size={18}/></button>
                                       <button onClick={() => setInvoiceModalSale(sale)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="طباعة"><Printer size={18}/></button>
                                       <button onClick={() => handleDeleteSale(sale.id)} className="p-2 text-red-400 hover:text-red-600 transition-colors"><Trash2 size={18}/></button>
                                   </td>
                               </tr>
                           );
                       })}
                   </Table>
               </div>
                <div className="md:hidden space-y-3">
                   {sales.map(sale => {
                        const customer = customers.find(c => c.id === sale.customerId);
                        return (
                            <div key={sale.id} className="p-4 rounded-xl border border-stone-200 bg-stone-50 shadow-sm relative">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <span className="text-[10px] font-mono text-slate-400">#{sale.id.toString().slice(-4)}</span>
                                        <h3 className="font-bold text-slate-800">{customer?.name}</h3>
                                    </div>
                                    <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${sale.status === 'مدفوع' ? 'bg-emerald-100 text-emerald-800' : sale.status === 'جزئي' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>{sale.status}</span>
                                </div>
                                <div className="flex justify-between items-center mt-3 pt-3 border-t border-stone-200">
                                    <span className="font-bold text-slate-800">{sale.totalAmount} د.أ</span>
                                    <div className="flex gap-2">
                                        <button onClick={() => { setPdfAction(true); setInvoiceModalSale(sale); }} className="p-2 bg-green-50 text-green-600 rounded-lg"><Download size={18}/></button>
                                        <button onClick={() => setInvoiceModalSale(sale)} className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Printer size={18}/></button>
                                        <button onClick={() => handleDeleteSale(sale.id)} className="p-2 bg-red-50 text-red-500 rounded-lg"><Trash2 size={18}/></button>
                                    </div>
                                </div>
                            </div>
                        )
                   })}
               </div>
           </div>
       )}

       {/* --- MODAL: SELECTION --- */}
       {isSelectionModalOpen && (
           <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
               <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsSelectionModalOpen(false)}></div>
               <div className="relative w-full max-w-sm bg-white border border-stone-200 rounded-2xl shadow-2xl p-6 animate-scaleIn">
                   <h3 className="text-lg font-bold text-slate-800 mb-4 text-center">اختيار نوع العملية</h3>
                   <div className="grid grid-cols-2 gap-4">
                       <button onClick={() => { setIsSelectionModalOpen(false); setIsSaleModalOpen(true); }} className="p-4 rounded-xl border border-stone-200 hover:border-amber-500 hover:bg-amber-50 transition-all flex flex-col items-center gap-2 group">
                           <div className="p-3 bg-stone-100 rounded-full group-hover:bg-amber-200 text-slate-600 group-hover:text-amber-800"><ShoppingCart size={24}/></div>
                           <span className="font-bold text-slate-700">بيع مباشر</span>
                       </button>
                       <button onClick={() => { setIsSelectionModalOpen(false); handleOpenOrderModal(); }} className="p-4 rounded-xl border border-stone-200 hover:border-blue-500 hover:bg-blue-50 transition-all flex flex-col items-center gap-2 group">
                           <div className="p-3 bg-stone-100 rounded-full group-hover:bg-blue-200 text-slate-600 group-hover:text-blue-800"><ClipboardList size={24}/></div>
                           <span className="font-bold text-slate-700">طلب تفصيل</span>
                       </button>
                   </div>
                   <button onClick={() => setIsSelectionModalOpen(false)} className="mt-6 w-full py-2 text-slate-400 hover:text-slate-600 text-sm">إلغاء</button>
               </div>
           </div>
       )}

        {/* --- MODAL: ADD SALE --- */}
        {isSaleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsSaleModalOpen(false)}></div>
              <div className="relative w-full max-w-md bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
                  <div className="p-5 border-b border-white/20 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-slate-900">فاتورة بيع جديدة</h3>
                      <button onClick={() => setIsSaleModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-800 mr-2">العميل</label>
                          <div className="flex gap-2">
                            <select className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={newSale.customerId} onChange={e => setNewSale({...newSale, customerId: e.target.value})}>
                                <option value="">اختر عميل...</option>
                                {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <button onClick={() => setIsQuickCustomerModalOpen(true)} className="px-3 bg-white/50 border border-white/60 rounded-xl hover:bg-white/70 transition-colors"><PlusCircle/></button>
                          </div>
                      </div>
                      
                      <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="اسم المنتج" value={newSale.productName} onChange={e => setNewSale({...newSale, productName: e.target.value})} />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="الكمية" value={newSale.quantity} onChange={e => setNewSale({...newSale, quantity: parseInt(e.target.value)})} />
                        <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="سعر الوحدة" value={newSale.unitPrice} onChange={e => setNewSale({...newSale, unitPrice: e.target.value})} />
                      </div>
                      
                      <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="المبلغ المدفوع (مقدم)" value={newSale.amountPaid} onChange={e => setNewSale({...newSale, amountPaid: e.target.value})} />
                      
                      {newSale.quantity > 0 && newSale.unitPrice && (
                          <div className="p-3 bg-white/40 rounded-xl border border-white/50 text-center">
                              <span className="text-xs text-slate-500 block">الإجمالي الكلي</span>
                              <span className="text-xl font-bold text-slate-800">{(newSale.quantity * parseFloat(newSale.unitPrice)).toLocaleString()} د.أ</span>
                          </div>
                      )}

                      <div className="pt-2 flex gap-3">
                          <button onClick={handleAddSale} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">حفظ الفاتورة</button>
                          <button onClick={() => setIsSaleModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                      </div>
                  </div>
              </div>
          </div>
        )}

        {/* --- MODAL: ADD/EDIT ORDER --- */}
        {isOrderModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsOrderModalOpen(false)}></div>
              <div className="relative w-full max-w-lg bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn flex flex-col max-h-[90vh]">
                  <div className="p-5 border-b border-white/20 flex justify-between items-center shrink-0">
                      <h3 className="font-bold text-lg text-slate-900">{isOrderEditMode ? 'تعديل طلب' : 'طلب جديد'}</h3>
                      <button onClick={() => setIsOrderModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4 overflow-y-auto">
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
                          <button onClick={() => setIsOrderModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold transition-all">إلغاء</button>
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

        {/* --- PREVIEW & PRINT INVOICE MODAL --- */}
        {invoiceModalSale && (
            <div ref={printModalRef} className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 p-4 md:p-8 backdrop-blur-sm overflow-y-auto">
                <div className="w-full max-w-2xl bg-white shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-full">
                    {/* Toolbar - HIDDEN IN PRINT */}
                    <div className="p-4 bg-slate-800 text-white flex justify-between items-center no-print shrink-0">
                        <h3 className="font-bold flex items-center gap-2"><FileText size={20}/> معاينة الفاتورة</h3>
                        <button onClick={() => { setInvoiceModalSale(null); setPdfAction(false); }} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><X size={20}/></button>
                    </div>
                    
                    {/* Scrollable Content Wrapper */}
                    <div className="flex-1 overflow-y-auto bg-stone-100 p-6 md:p-8">
                        {/* THE PRINTABLE AREA */}
                        <div id="printable-area" className="bg-white p-8 shadow-sm border border-stone-200 mx-auto max-w-[210mm] text-slate-900">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-8 border-b-2 border-black pb-6">
                                <div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="p-1 rounded border border-black">
                                            <Armchair className="text-black" size={24}/>
                                        </div>
                                        <h1 className="text-2xl font-bold text-black">معرض أنتيكا للمفروشات</h1>
                                    </div>
                                    <p className="text-sm text-black font-medium">عمان، خلدا - 0791234567</p>
                                </div>
                                <div className="text-left">
                                    <h2 className="text-xl font-bold text-black">فاتورة بيع</h2>
                                    <p className="text-sm text-black mt-1 font-mono">رقم: #{invoiceModalSale.id.toString().slice(-6)}</p>
                                    <p className="text-sm text-black">التاريخ: {invoiceModalSale.saleDate}</p>
                                </div>
                            </div>

                            {/* Customer Info */}
                            <div className="mb-8 p-4 border border-black rounded-lg">
                                <p className="text-sm text-black font-bold mb-1">فاتورة إلى السيد/السادة:</p>
                                <h3 className="text-lg font-bold text-black">{customers.find(c => c.id === invoiceModalSale.customerId)?.name}</h3>
                                <p className="text-sm text-black">{customers.find(c => c.id === invoiceModalSale.customerId)?.phone}</p>
                            </div>

                            {/* Items Table */}
                            <table className="w-full mb-8 border-collapse border border-black">
                                <thead>
                                    <tr className="border-b-2 border-black bg-gray-100 print:bg-transparent">
                                        <th className="text-right py-2 px-3 font-bold text-black border-l border-black">المادة</th>
                                        <th className="text-center py-2 px-3 font-bold text-black border-l border-black">الكمية</th>
                                        <th className="text-left py-2 px-3 font-bold text-black border-l border-black">السعر</th>
                                        <th className="text-left py-2 px-3 font-bold text-black">الإجمالي</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoiceModalSale.items.map((item, idx) => (
                                        <tr key={idx} className="border-b border-black">
                                            <td className="py-3 px-3 text-black border-l border-black">{item.productName}</td>
                                            <td className="py-3 px-3 text-center text-black border-l border-black">{item.quantity}</td>
                                            <td className="py-3 px-3 text-left text-black border-l border-black">{item.unitPrice.toLocaleString()} د.أ</td>
                                            <td className="py-3 px-3 text-left font-bold text-black">{(item.quantity * item.unitPrice).toLocaleString()} د.أ</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Totals */}
                            <div className="flex justify-end">
                                <div className="w-1/2 border border-black rounded p-4">
                                    <div className="flex justify-between py-1">
                                        <span className="text-black font-medium">المجموع الكلي:</span>
                                        <span className="font-bold text-black">{invoiceModalSale.totalAmount.toLocaleString()} د.أ</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-t border-dashed border-black mt-2 pt-2">
                                        <span className="text-black font-medium">المبلغ المدفوع:</span>
                                        <span className="font-bold text-black">{invoiceModalSale.amountPaid.toLocaleString()} د.أ</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-t border-black mt-2 pt-2">
                                        <span className="text-black font-bold">المتبقي:</span>
                                        <span className="font-bold text-black">{(invoiceModalSale.totalAmount - invoiceModalSale.amountPaid).toLocaleString()} د.أ</span>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="mt-12 pt-6 border-t-2 border-black text-center text-sm text-black font-bold">
                                <p>شكراً لتعاملكم معنا!</p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Action Buttons - HIDDEN IN PRINT */}
                    <div className="p-4 bg-white border-t border-stone-200 flex justify-center gap-4 no-print shrink-0">
                        <Button onClick={() => window.print()} className="bg-slate-800 hover:bg-slate-900 text-white min-w-[150px]" icon={<Printer size={18}/>}>
                            طباعة / حفظ PDF
                        </Button>
                        <Button onClick={() => { setInvoiceModalSale(null); setPdfAction(false); }} variant="secondary" className="min-w-[100px]">
                            إغلاق
                        </Button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default SalesManagement;
