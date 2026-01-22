
import React, { useState, useEffect, useRef } from 'react';
import { Customer, CustomerPayment, Sale } from '../types';
import Table from './ui/Table';
import Button from './ui/Button';
import Card from './ui/Card';
import { PlusCircle, DollarSign, ArrowRight, ShoppingCart, CreditCard, Phone, MapPin, Receipt, X, Trash2, User, FileText, Calendar, Printer, Armchair, Download } from 'lucide-react';
import { useData } from '../context/DataContext';
import html2pdf from 'html2pdf.js';

const CustomerManagement: React.FC = () => {
  const { customers, sales, customerPayments, addCustomer, addCustomerPayment, deleteCustomer } = useData();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', type: 'فرد', phone: '', address: '' });
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentData, setPaymentData] = useState({ amount: '', note: '' });
  
  // Tab State
  const [activeTab, setActiveTab] = useState<'sales' | 'payments'>('sales');

  // Refactored Print & Download State
  const [printingStatement, setPrintingStatement] = useState<boolean>(false);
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

  const handleAddCustomer = () => {
      if(!newCustomer.name) return alert('الاسم مطلوب');
      addCustomer({ id: Date.now(), name: newCustomer.name, type: newCustomer.type as any, phone: newCustomer.phone, address: newCustomer.address });
      setIsAddModalOpen(false);
      setNewCustomer({ name: '', type: 'فرد', phone: '', address: '' });
  };

  const handleSubmitPayment = () => {
    if (!selectedCustomer || !paymentData.amount) return;
    addCustomerPayment({ id: Date.now(), customerId: selectedCustomer.id, amount: parseFloat(paymentData.amount), date: new Date().toISOString().split('T')[0], note: paymentData.note || 'دفعة' });
    setIsPaymentModalOpen(false);
    setPaymentData({ amount: '', note: '' });
  };

  const handleDeleteCustomer = (id: number, name: string) => {
      if(window.confirm(`هل أنت متأكد من حذف العميل "${name}"؟\n\nتنبيه: لن يتم حذف الفواتير والمبيعات السابقة الخاصة بهذا العميل، ستبقى محفوظة في النظام.`)) {
          deleteCustomer(id);
          if (selectedCustomer?.id === id) setSelectedCustomer(null);
      }
  };

  const handlePrintStatement = () => {
      setPrintingStatement(true);
  };

  const handleSelectCustomer = (customer: Customer) => {
      setSelectedCustomer(customer);
      setActiveTab('sales'); // Reset to sales tab by default
  };

  // Helper to get statement data
  const getStatementData = (customerId: number) => {
      const custSales = sales.filter(s => s.customerId === customerId).map(s => ({
          id: s.id,
          date: s.saleDate,
          type: 'فاتورة',
          ref: `#${s.id.toString().slice(-4)}`,
          debit: s.totalAmount,
          credit: 0,
          note: s.items.map(i => i.productName).join(', ')
      }));

      const custPayments = customerPayments.filter(p => p.customerId === customerId).map(p => ({
          id: p.id,
          date: p.date,
          type: 'دفعة',
          ref: '-',
          debit: 0,
          credit: p.amount,
          note: p.note
      }));

      // Merge and sort
      const allTransactions = [...custSales, ...custPayments].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      // Calculate running balance
      let runningBalance = 0;
      return allTransactions.map(t => {
          runningBalance += t.debit - t.credit;
          return { ...t, balance: runningBalance };
      });
  };

  const renderCustomerDetails = () => {
      if (!selectedCustomer) return null;
      const customerSales = sales.filter(s => s.customerId === selectedCustomer.id);
      const myPayments = customerPayments.filter(p => p.customerId === selectedCustomer.id);
      const totalPurchased = customerSales.reduce((acc, s) => acc + s.totalAmount, 0);
      const totalPaid = myPayments.reduce((acc, p) => acc + p.amount, 0);

      const statementData = getStatementData(selectedCustomer.id);

      return (
        <div className="space-y-6 animate-fadeIn pb-20">
             <div className="flex justify-between items-center border-b border-stone-200 pb-4">
                <div className="flex items-center gap-4">
                    <Button variant="secondary" onClick={() => setSelectedCustomer(null)} icon={<ArrowRight size={16} />}>رجوع</Button>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">{selectedCustomer.name}</h2>
                        <span className="text-xs text-slate-500">{selectedCustomer.type}</span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handlePrintStatement} className="bg-slate-700 hover:bg-slate-800" icon={<Printer size={16} />}>معاينة وطباعة كشف حساب</Button>
                    <Button onClick={() => setIsPaymentModalOpen(true)} className="bg-emerald-600 hover:bg-emerald-700" icon={<DollarSign size={16} />}>دفعة</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card title="إجمالي المسحوبات" value={`${totalPurchased.toLocaleString()} د.أ`} icon={<ShoppingCart/>} color="bg-blue-100" />
                <Card title="إجمالي المدفوعات" value={`${totalPaid.toLocaleString()} د.أ`} icon={<CreditCard/>} color="bg-emerald-100" />
                <Card title="الرصيد المتبقي" value={`${(totalPurchased - totalPaid).toLocaleString()} د.أ`} icon={<Receipt/>} color="bg-red-100" />
            </div>

            {/* Tabs for Sales and Payments */}
            <div className="flex flex-col space-y-4 mt-4">
                <div className="flex border-b border-stone-200">
                    <button
                        onClick={() => setActiveTab('sales')}
                        className={`px-6 py-3 font-bold text-sm transition-all relative outline-none focus:bg-stone-50 rounded-t-lg ${activeTab === 'sales' ? 'text-amber-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <div className="flex items-center gap-2">
                            <ShoppingCart size={18} />
                            <span>طلبات الشراء (المبيعات)</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'sales' ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-stone-600'}`}>{customerSales.length}</span>
                        </div>
                        {activeTab === 'sales' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-amber-600 rounded-t-full"></div>}
                    </button>
                    <button
                        onClick={() => setActiveTab('payments')}
                        className={`px-6 py-3 font-bold text-sm transition-all relative outline-none focus:bg-stone-50 rounded-t-lg ${activeTab === 'payments' ? 'text-amber-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        <div className="flex items-center gap-2">
                            <DollarSign size={18} />
                            <span>سجل الدفعات</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs ${activeTab === 'payments' ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 text-stone-600'}`}>{myPayments.length}</span>
                        </div>
                        {activeTab === 'payments' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-amber-600 rounded-t-full"></div>}
                    </button>
                </div>

                {activeTab === 'sales' && (
                    <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden animate-fadeIn">
                        {customerSales.length > 0 ? (
                            <Table headers={['رقم الفاتورة', 'التاريخ', 'المنتجات', 'المبلغ', 'الحالة', 'إجراءات']}>
                                {customerSales.map(sale => (
                                    <tr key={sale.id} className="hover:bg-stone-50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-sm text-slate-600">#{sale.id.toString().slice(-4)}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{sale.saleDate}</td>
                                        <td className="px-6 py-4">
                                            <div className="space-y-1">
                                                {sale.items.map((item, idx) => (
                                                    <div key={idx} className="text-xs flex items-center gap-2">
                                                        <span className="font-bold text-slate-700">{item.productName}</span>
                                                        <span className="bg-stone-100 text-slate-500 px-1.5 py-0.5 rounded border border-stone-200">x{item.quantity}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-800">{sale.totalAmount.toLocaleString()} د.أ</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${sale.status === 'مدفوع' ? 'bg-emerald-100 text-emerald-800' : sale.status === 'جزئي' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                                                {sale.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-1">
                                                <button onClick={() => { setPdfAction(true); setInvoiceModalSale(sale); }} className="p-2 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all" title="تحميل PDF">
                                                    <Download size={18}/>
                                                </button>
                                                <button onClick={() => setInvoiceModalSale(sale)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title="طباعة الفاتورة">
                                                    <Printer size={18}/>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </Table>
                        ) : (
                            <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
                                <ShoppingCart size={48} className="mb-4 opacity-10" />
                                <p className="text-sm">لا يوجد طلبات شراء مسجلة لهذا العميل</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'payments' && (
                    <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden animate-fadeIn">
                        {myPayments.length > 0 ? (
                            <Table headers={['رقم الدفعة', 'التاريخ', 'المبلغ', 'ملاحظات']}>
                                {myPayments.map(pay => (
                                    <tr key={pay.id} className="hover:bg-stone-50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-sm text-slate-600">#{pay.id.toString().slice(-4)}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{pay.date}</td>
                                        <td className="px-6 py-4 font-bold text-emerald-600">{pay.amount.toLocaleString()} د.أ</td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{pay.note || '-'}</td>
                                    </tr>
                                ))}
                            </Table>
                        ) : (
                            <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center">
                                <DollarSign size={48} className="mb-4 opacity-10" />
                                <p className="text-sm">لا يوجد دفعات مسجلة</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

             {/* --- MODAL: PAYMENT --- */}
             {isPaymentModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsPaymentModalOpen(false)}></div>
                    <div className="relative w-full max-w-sm bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
                        <div className="p-5 border-b border-white/20 flex justify-between items-center">
                            <h3 className="font-bold text-lg text-slate-900">تسجيل دفعة</h3>
                            <button onClick={() => setIsPaymentModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <input type="number" autoFocus className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="المبلغ" value={paymentData.amount} onChange={e => setPaymentData({...paymentData, amount: e.target.value})} />
                            <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="ملاحظات" value={paymentData.note} onChange={e => setPaymentData({...paymentData, note: e.target.value})} />
                            <div className="pt-2 flex gap-3">
                                <button onClick={handleSubmitPayment} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">تأكيد</button>
                                <button onClick={() => setIsPaymentModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- PREVIEW & PRINT INVOICE MODAL --- */}
            {invoiceModalSale && (
                <div ref={printModalRef} className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 p-4 md:p-8 backdrop-blur-sm overflow-y-auto">
                    <div className="w-full max-w-2xl bg-white shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-full">
                        <div className="p-4 bg-slate-800 text-white flex justify-between items-center no-print shrink-0">
                            <h3 className="font-bold flex items-center gap-2"><FileText size={20}/> معاينة الفاتورة</h3>
                            <button onClick={() => { setInvoiceModalSale(null); setPdfAction(false); }} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><X size={20}/></button>
                        </div>
                        <div className="flex-1 overflow-y-auto bg-stone-100 p-6 md:p-8">
                            <div className="bg-white p-8 shadow-sm border border-stone-200 mx-auto max-w-[210mm] text-slate-900" id="printable-area">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-8 border-b border-stone-200 pb-6">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="p-1 bg-amber-600 rounded">
                                                <Armchair className="text-white" size={20}/>
                                            </div>
                                            <h1 className="text-2xl font-bold text-slate-900">معرض أنتيكا للمفروشات</h1>
                                        </div>
                                        <p className="text-sm text-slate-500">عمان، خلدا - 0791234567</p>
                                    </div>
                                    <div className="text-left">
                                        <h2 className="text-xl font-bold text-slate-800">فاتورة بيع</h2>
                                        <p className="text-sm text-slate-500 mt-1">رقم: #{invoiceModalSale.id.toString().slice(-6)}</p>
                                        <p className="text-sm text-slate-500">التاريخ: {invoiceModalSale.saleDate}</p>
                                    </div>
                                </div>

                                {/* Customer Info */}
                                <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-stone-100">
                                    <p className="text-sm text-slate-500 mb-1">فاتورة إلى السيد/السادة:</p>
                                    <h3 className="text-lg font-bold text-slate-800">{selectedCustomer.name}</h3>
                                    <p className="text-sm text-slate-600">{selectedCustomer.phone}</p>
                                </div>

                                {/* Items Table */}
                                <table className="w-full mb-8 border-collapse">
                                    <thead>
                                        <tr className="border-b-2 border-stone-200 bg-gray-50">
                                            <th className="text-right py-2 px-2 font-bold text-slate-700">المادة</th>
                                            <th className="text-center py-2 px-2 font-bold text-slate-700">الكمية</th>
                                            <th className="text-left py-2 px-2 font-bold text-slate-700">السعر</th>
                                            <th className="text-left py-2 px-2 font-bold text-slate-700">الإجمالي</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {invoiceModalSale.items.map((item, idx) => (
                                            <tr key={idx} className="border-b border-stone-100">
                                                <td className="py-3 px-2 text-slate-800">{item.productName}</td>
                                                <td className="py-3 px-2 text-center text-slate-800">{item.quantity}</td>
                                                <td className="py-3 px-2 text-left text-slate-800">{item.unitPrice.toLocaleString()} د.أ</td>
                                                <td className="py-3 px-2 text-left font-bold text-slate-800">{(item.quantity * item.unitPrice).toLocaleString()} د.أ</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {/* Totals */}
                                <div className="flex justify-end">
                                    <div className="w-1/2 space-y-2">
                                        <div className="flex justify-between py-2 border-b border-stone-100">
                                            <span className="text-slate-600">المجموع الكلي:</span>
                                            <span className="font-bold text-slate-900">{invoiceModalSale.totalAmount.toLocaleString()} د.أ</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b border-stone-100">
                                            <span className="text-slate-600">المبلغ المدفوع:</span>
                                            <span className="font-bold text-emerald-600">{invoiceModalSale.amountPaid.toLocaleString()} د.أ</span>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <span className="text-slate-600">المتبقي:</span>
                                            <span className="font-bold text-red-600">{(invoiceModalSale.totalAmount - invoiceModalSale.amountPaid).toLocaleString()} د.أ</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Footer */}
                                <div className="mt-12 pt-6 border-t border-stone-200 text-center text-sm text-slate-500">
                                    <p>شكراً لتعاملكم معنا!</p>
                                </div>
                            </div>
                        </div>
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

            {/* --- PREVIEW & PRINT STATEMENT MODAL --- */}
            {printingStatement && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 p-4 md:p-8 backdrop-blur-sm overflow-y-auto">
                    <div className="w-full max-w-4xl bg-white shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-full">
                        
                        {/* Print Header Actions (No Print) */}
                         <div className="p-4 bg-slate-800 text-white flex justify-between items-center no-print shrink-0">
                            <h3 className="font-bold flex items-center gap-2"><FileText size={20}/> معاينة كشف الحساب</h3>
                            <button onClick={() => setPrintingStatement(false)} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><X size={20}/></button>
                        </div>

                        {/* Printable Area Wrapper */}
                        <div className="flex-1 overflow-y-auto bg-stone-100 p-6 md:p-8">
                             <div className="w-full max-w-[210mm] mx-auto p-8 bg-white border border-stone-200 shadow-sm min-h-[297mm] md:min-h-auto text-slate-900" id="printable-area">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-8 border-b border-stone-200 pb-6">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="p-1 bg-amber-600 rounded">
                                                <Armchair className="text-white" size={20}/>
                                            </div>
                                            <h1 className="text-2xl font-bold text-slate-900">معرض أنتيكا للمفروشات</h1>
                                        </div>
                                        <p className="text-sm text-slate-500">كشف حساب عميل</p>
                                    </div>
                                    <div className="text-left">
                                        <h2 className="text-xl font-bold text-slate-800">{selectedCustomer.name}</h2>
                                        <p className="text-sm text-slate-500 mt-1">{selectedCustomer.phone}</p>
                                        <p className="text-sm text-slate-500">{new Date().toLocaleDateString('en-GB')}</p>
                                    </div>
                                </div>

                                {/* Statement Table */}
                                <table className="w-full mb-8 text-sm border-collapse">
                                    <thead>
                                        <tr className="border-b-2 border-stone-200 bg-gray-50">
                                            <th className="text-right py-3 px-2 font-bold text-slate-700">التاريخ</th>
                                            <th className="text-right py-3 px-2 font-bold text-slate-700">البيان</th>
                                            <th className="text-right py-3 px-2 font-bold text-slate-700">المرجع</th>
                                            <th className="text-left py-3 px-2 font-bold text-slate-700">مدين (لنا)</th>
                                            <th className="text-left py-3 px-2 font-bold text-slate-700">دائن (علينا)</th>
                                            <th className="text-left py-3 px-2 font-bold text-slate-700">الرصيد</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {statementData.map((item, idx) => (
                                            <tr key={idx} className="border-b border-stone-100">
                                                <td className="py-2 px-2 text-slate-800">{item.date}</td>
                                                <td className="py-2 px-2 text-slate-800">
                                                    <span className={`font-bold ${item.type === 'فاتورة' ? 'text-blue-600' : 'text-emerald-600'}`}>{item.type}</span>
                                                    <span className="text-xs text-slate-500 block">{item.note}</span>
                                                </td>
                                                <td className="py-2 px-2 text-slate-600">{item.ref}</td>
                                                <td className="py-2 px-2 text-left text-slate-800">{item.debit > 0 ? item.debit.toLocaleString() : '-'}</td>
                                                <td className="py-2 px-2 text-left text-slate-800">{item.credit > 0 ? item.credit.toLocaleString() : '-'}</td>
                                                <td className="py-2 px-2 text-left font-bold text-slate-900" dir="ltr">{item.balance.toLocaleString()} د.أ</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {/* Summary */}
                                <div className="flex justify-end mt-8">
                                    <div className="bg-gray-50 p-4 rounded-lg w-64 border border-stone-100">
                                        <div className="flex justify-between mb-2">
                                            <span className="text-slate-600">الرصيد النهائي:</span>
                                            <span className={`font-bold ${statementData[statementData.length - 1]?.balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                {statementData[statementData.length - 1]?.balance.toLocaleString()} د.أ
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                         {/* Footer Actions (No Print) */}
                         <div className="p-4 bg-white border-t border-stone-200 flex justify-center gap-4 no-print shrink-0">
                            <Button onClick={() => window.print()} className="bg-slate-800 hover:bg-slate-900 text-white min-w-[150px]" icon={<Printer size={18}/>}>
                                طباعة / حفظ PDF
                            </Button>
                            <Button onClick={() => setPrintingStatement(false)} variant="secondary" className="min-w-[100px]">
                                إغلاق
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      );
  };

  if (selectedCustomer) return renderCustomerDetails();

  return (
    <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm animate-fadeIn pb-20">
      <div className="flex justify-between items-center mb-6">
         <h2 className="text-xl font-bold text-slate-800">العملاء</h2>
        <Button icon={<PlusCircle size={16}/>} onClick={() => setIsAddModalOpen(true)}>إضافة</Button>
      </div>
      
      {/* Desktop Table */}
      <div className="hidden md:block">
        <Table headers={['الاسم', 'النوع', 'الهاتف', 'العنوان', 'الرصيد', 'إجراءات']}>
            {customers.map((customer) => {
                const customerSales = sales.filter(s => s.customerId === customer.id);
                const myPayments = customerPayments.filter(p => p.customerId === customer.id);
                const balance = customerSales.reduce((acc, s) => acc + s.totalAmount, 0) - myPayments.reduce((acc, p) => acc + p.amount, 0);
                return (
                    <tr key={customer.id} className="hover:bg-stone-50 cursor-pointer" onClick={() => handleSelectCustomer(customer)}>
                        <td className="px-6 py-4 font-bold text-slate-700">{customer.name}</td>
                        <td className="px-6 py-4">{customer.type}</td>
                        <td className="px-6 py-4">{customer.phone}</td>
                        <td className="px-6 py-4">{customer.address}</td>
                        <td className={`px-6 py-4 font-bold ${balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{balance.toLocaleString()} د.أ</td>
                        <td className="px-6 py-4 flex gap-2" onClick={e => e.stopPropagation()}>
                            <button onClick={() => handleSelectCustomer(customer)} className="p-2 text-amber-600"><ArrowRight size={18} className="rotate-180"/></button>
                            <button onClick={() => handleDeleteCustomer(customer.id, customer.name)} className="p-2 text-red-400"><Trash2 size={18}/></button>
                        </td>
                    </tr>
                );
            })}
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
         {customers.map((customer) => {
             const customerSales = sales.filter(s => s.customerId === customer.id);
             const myPayments = customerPayments.filter(p => p.customerId === customer.id);
             const balance = customerSales.reduce((acc, s) => acc + s.totalAmount, 0) - myPayments.reduce((acc, p) => acc + p.amount, 0);
             return (
                 <div key={customer.id} onClick={() => handleSelectCustomer(customer)} className="p-4 rounded-xl border border-stone-200 bg-stone-50 active:scale-[0.99] transition-transform">
                     <div className="flex justify-between items-start mb-2">
                         <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600"><User size={20}/></div>
                             <div>
                                 <h3 className="font-bold text-slate-800">{customer.name}</h3>
                                 <p className="text-xs text-slate-500">{customer.type}</p>
                             </div>
                         </div>
                     </div>
                     <div className="mt-3 flex justify-between items-center pt-3 border-t border-stone-200">
                         <div>
                            <span className="text-xs text-slate-500 block">الرصيد</span>
                            <span className={`font-bold ${balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{balance.toLocaleString()} د.أ</span>
                         </div>
                         <button onClick={(e) => {e.stopPropagation(); handleDeleteCustomer(customer.id, customer.name)}} className="text-red-400"><Trash2 size={18}/></button>
                     </div>
                 </div>
             )
         })}
      </div>

      {/* --- MODAL: ADD CUSTOMER --- */}
      {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)}></div>
              <div className="relative w-full max-w-md bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
                  <div className="p-5 border-b border-white/20 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-slate-900">عميل جديد</h3>
                      <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="الاسم" value={newCustomer.name} onChange={e => setNewCustomer({...newCustomer, name: e.target.value})} />
                      <select className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={newCustomer.type} onChange={e => setNewCustomer({...newCustomer, type: e.target.value})}>
                          <option value="فرد">فرد</option>
                          <option value="تاجر">تاجر</option>
                      </select>
                      <input type="tel" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="الهاتف" value={newCustomer.phone} onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})} />
                      <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="العنوان" value={newCustomer.address} onChange={e => setNewCustomer({...newCustomer, address: e.target.value})} />
                      <div className="pt-2 flex gap-3">
                          <button onClick={handleAddCustomer} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">حفظ</button>
                          <button onClick={() => setIsAddModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default CustomerManagement;
