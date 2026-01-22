
import React, { useState } from 'react';
import { Supplier, MaterialWithdrawal, SupplierPayment } from '../types';
import Table from './ui/Table';
import Button from './ui/Button';
import Card from './ui/Card';
import { PlusCircle, Truck, ArrowRight, Package, DollarSign, X, Trash2, Printer, FileText, Armchair } from 'lucide-react';
import { useData } from '../context/DataContext';

const SupplierManagement: React.FC = () => {
  const { suppliers, withdrawals, supplierPayments, addSupplier, deleteSupplier, addSupplierPayment, addMaterialWithdrawal } = useData();
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSupplier, setNewSupplier] = useState({ name: '', material: '', phone: '', address: '' });
  const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);
  
  // Updated state: track unitPrice instead of total cost directly, added supplierId for quick add
  const [newWithdrawal, setNewWithdrawal] = useState({ supplierId: '', material: '', quantity: 1, unit: 'وحدة', unitPrice: '' });
  
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentData, setPaymentData] = useState({ amount: '', note: '' });

  // Print States
  const [printingWithdrawal, setPrintingWithdrawal] = useState<MaterialWithdrawal | null>(null);
  const [printingStatement, setPrintingStatement] = useState(false);

  const handleAddSupplier = () => {
      if(!newSupplier.name) return alert('الاسم مطلوب');
      addSupplier({ id: Date.now(), name: newSupplier.name, material: newSupplier.material, phone: newSupplier.phone, address: newSupplier.address });
      setIsAddModalOpen(false);
      setNewSupplier({ name: '', material: '', phone: '', address: '' });
  };

  const handleRecordPayment = () => {
    if (!selectedSupplier || !paymentData.amount) return;
    addSupplierPayment({ id: Date.now(), supplierId: selectedSupplier.id, amount: parseFloat(paymentData.amount), date: new Date().toISOString().split('T')[0], note: paymentData.note || 'دفعة' });
    setIsPaymentModalOpen(false);
    setPaymentData({ amount: '', note: '' });
  };

  const handleAddWithdrawal = () => {
      // Determine supplier ID: either from the selected context or the modal dropdown
      const targetSupplierId = selectedSupplier ? selectedSupplier.id : (newWithdrawal.supplierId ? parseInt(newWithdrawal.supplierId) : null);

      if (!targetSupplierId) return alert('الرجاء اختيار المورد');
      if (!newWithdrawal.material || !newWithdrawal.unitPrice) return alert('الرجاء تعبئة بيانات المادة والسعر');
      
      const quantity = newWithdrawal.quantity;
      const unitPrice = parseFloat(newWithdrawal.unitPrice);
      const totalCost = quantity * unitPrice; // Calculate total cost

      addMaterialWithdrawal({ 
          id: Date.now(), 
          supplierId: targetSupplierId, 
          material: newWithdrawal.material, 
          quantity: quantity, 
          unit: newWithdrawal.unit, 
          cost: totalCost, 
          date: new Date().toISOString().split('T')[0] 
      });
      setIsWithdrawalModalOpen(false);
      setNewWithdrawal({ supplierId: '', material: '', quantity: 1, unit: 'وحدة', unitPrice: '' });
  };

  // Helper for Statement Data
  const getStatementData = (supplierId: number) => {
      const myWithdrawals = withdrawals.filter(w => w.supplierId === supplierId).map(w => ({
          id: w.id,
          date: w.date,
          type: 'فاتورة شراء',
          details: `${w.material} (${w.quantity} ${w.unit} × ${(w.cost/w.quantity).toLocaleString()})`,
          credit: w.cost, // Credit means we owe them (Liability increases)
          debit: 0
      }));

      const myPayments = supplierPayments.filter(p => p.supplierId === supplierId).map(p => ({
          id: p.id,
          date: p.date,
          type: 'دفعة نقدية',
          details: p.note,
          credit: 0,
          debit: p.amount // Debit means we paid them (Liability decreases)
      }));

      const allTransactions = [...myWithdrawals, ...myPayments].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      let balance = 0;
      return allTransactions.map(t => {
          balance += t.credit - t.debit; // Balance is what we owe
          return { ...t, balance };
      });
  };

  const renderSupplierDetails = () => {
      if (!selectedSupplier) return null;
      const myWithdrawals = withdrawals.filter(w => w.supplierId === selectedSupplier.id);
      const myPayments = supplierPayments.filter(p => p.supplierId === selectedSupplier.id);
      const balanceDue = myWithdrawals.reduce((acc, w) => acc + w.cost, 0) - myPayments.reduce((acc, p) => acc + p.amount, 0);

      const statementData = getStatementData(selectedSupplier.id);

      return (
        <div className="space-y-6 animate-fadeIn pb-20">
             <div className="flex justify-between items-center border-b border-stone-200 pb-4">
                <div className="flex items-center gap-4">
                    <Button variant="secondary" onClick={() => setSelectedSupplier(null)} icon={<ArrowRight size={16} />}>رجوع</Button>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">{selectedSupplier.name}</h2>
                        <span className="text-xs text-slate-500">{selectedSupplier.material}</span>
                    </div>
                </div>
                <Button onClick={() => setPrintingStatement(true)} className="bg-slate-700 hover:bg-slate-800" icon={<Printer size={16}/>}>كشف حساب</Button>
            </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card title="المشتريات" value={`${myWithdrawals.reduce((acc, w) => acc + w.cost, 0).toLocaleString()} د.أ`} icon={<Package/>} color="bg-blue-100" />
                <Card title="المدفوع" value={`${myPayments.reduce((acc, p) => acc + p.amount, 0).toLocaleString()} د.أ`} icon={<DollarSign/>} color="bg-emerald-100" />
                <Card title="المستحق" value={`${balanceDue.toLocaleString()} د.أ`} icon={<DollarSign/>} color="bg-red-100" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                 {/* Material Withdrawals Section */}
                 <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold flex items-center gap-2"><Package size={18} className="text-slate-400"/> المواد المستلمة</h3>
                        <Button onClick={() => setIsWithdrawalModalOpen(true)} className="px-3 py-1.5 text-xs" icon={<PlusCircle size={14}/>}>فاتورة شراء</Button>
                    </div>
                    <div className="space-y-3 max-h-80 overflow-y-auto">
                        {myWithdrawals.length > 0 ? myWithdrawals.map(w => (
                            <div key={w.id} className="flex justify-between items-center p-3 border border-stone-100 rounded-lg bg-stone-50">
                                <div>
                                    <p className="font-bold text-slate-800">{w.material}</p>
                                    <p className="text-xs text-slate-500">
                                        {w.quantity} {w.unit} × {(w.cost/w.quantity).toLocaleString()} د.أ
                                        <span className="mx-1 text-stone-300">|</span> 
                                        {w.date}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-slate-700">{w.cost.toLocaleString()} د.أ</span>
                                    <button onClick={() => setPrintingWithdrawal(w)} className="p-1.5 text-slate-400 hover:text-blue-600 bg-white border border-stone-200 rounded-md transition-colors" title="طباعة سند"><Printer size={14}/></button>
                                </div>
                            </div>
                        )) : <p className="text-center text-slate-400 py-4 text-sm">لا يوجد مواد مسجلة</p>}
                    </div>
                </div>

                {/* Payments Section */}
                <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold flex items-center gap-2"><DollarSign size={18} className="text-slate-400"/> الدفعات</h3>
                        <Button variant="secondary" className="px-3 py-1.5 text-xs" icon={<PlusCircle size={14}/>} onClick={() => setIsPaymentModalOpen(true)}>تسجيل دفعة</Button>
                    </div>
                     <div className="space-y-3 max-h-80 overflow-y-auto">
                        {myPayments.length > 0 ? myPayments.map(p => (
                            <div key={p.id} className="flex justify-between p-3 border border-stone-100 rounded-lg bg-stone-50">
                                <div><p className="font-bold text-emerald-600">{p.amount.toLocaleString()} د.أ</p><p className="text-xs text-slate-500">{p.date}</p></div>
                                <span className="text-sm text-slate-600">{p.note}</span>
                            </div>
                        )) : <p className="text-center text-slate-400 py-4 text-sm">لا يوجد دفعات</p>}
                    </div>
                </div>
            </div>

            {/* --- MODAL: WITHDRAWAL (Inside Details) --- */}
            {isWithdrawalModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsWithdrawalModalOpen(false)}></div>
                    <div className="relative w-full max-w-sm bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
                        <div className="p-5 border-b border-white/20 flex justify-between items-center">
                            <h3 className="font-bold text-lg text-slate-900">فاتورة شراء (استلام مواد)</h3>
                            <button onClick={() => setIsWithdrawalModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="اسم المادة" value={newWithdrawal.material} onChange={e => setNewWithdrawal({...newWithdrawal, material: e.target.value})} />
                            <div className="grid grid-cols-2 gap-4">
                                <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="الكمية" value={newWithdrawal.quantity} onChange={e => setNewWithdrawal({...newWithdrawal, quantity: parseFloat(e.target.value)})} />
                                <select className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={newWithdrawal.unit} onChange={e => setNewWithdrawal({...newWithdrawal, unit: e.target.value})}>
                                    <option value="وحدة">وحدة</option><option value="متر">متر</option><option value="لوح">لوح</option>
                                    <option value="لتر">لتر</option><option value="كغم">كغم</option>
                                </select>
                            </div>
                            <div>
                                <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="سعر الوحدة الواحدة" value={newWithdrawal.unitPrice} onChange={e => setNewWithdrawal({...newWithdrawal, unitPrice: e.target.value})} />
                                {newWithdrawal.quantity && newWithdrawal.unitPrice && (
                                    <p className="mt-2 text-sm text-emerald-700 font-bold px-2">
                                        الإجمالي: {(newWithdrawal.quantity * parseFloat(newWithdrawal.unitPrice)).toLocaleString()} د.أ
                                    </p>
                                )}
                            </div>

                            <div className="pt-2 flex gap-3">
                                <button onClick={handleAddWithdrawal} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">حفظ الفاتورة</button>
                                <button onClick={() => setIsWithdrawalModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- MODAL: PAYMENT (Inside Details) --- */}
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
                                <button onClick={handleRecordPayment} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">تأكيد</button>
                                <button onClick={() => setIsPaymentModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- PRINT MODALS --- */}
            {/* ... (Print Modals Remain the same as in render, just context dependent) ... */}
            {/* Copied from previous logic to ensure functionality persists when inside details view */}
            {printingWithdrawal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 p-4 md:p-8 backdrop-blur-sm overflow-y-auto">
                    <div className="w-full max-w-2xl bg-white shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-full">
                         <div className="p-4 bg-slate-800 text-white flex justify-between items-center no-print shrink-0">
                            <h3 className="font-bold flex items-center gap-2"><FileText size={20}/> معاينة سند الاستلام</h3>
                            <button onClick={() => setPrintingWithdrawal(null)} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><X size={20}/></button>
                        </div>
                        <div className="flex-1 overflow-y-auto bg-stone-100 p-6 md:p-8">
                             <div className="w-full max-w-[210mm] mx-auto p-8 bg-white border border-stone-200 shadow-sm text-slate-900" id="printable-area">
                                 <div className="flex justify-between items-start mb-8 border-b border-stone-200 pb-6">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="p-1 bg-amber-600 rounded">
                                                <Armchair className="text-white" size={20}/>
                                            </div>
                                            <h1 className="text-xl font-bold text-slate-900">معرض أنتيكا للمفروشات</h1>
                                        </div>
                                        <p className="text-sm text-slate-500">سند استلام مواد / فاتورة مشتريات</p>
                                    </div>
                                    <div className="text-left">
                                        <h2 className="text-lg font-bold text-slate-800">رقم السند: #{printingWithdrawal.id}</h2>
                                        <p className="text-sm text-slate-500">{printingWithdrawal.date}</p>
                                    </div>
                                </div>
                                
                                <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-stone-100">
                                    <p className="text-sm text-slate-500">المورد:</p>
                                    <h3 className="text-lg font-bold text-slate-800">{selectedSupplier.name}</h3>
                                    <p className="text-sm text-slate-600">{selectedSupplier.phone}</p>
                                </div>

                                <table className="w-full mb-8 border-collapse border border-stone-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="border border-stone-200 p-3 text-right text-slate-700">المادة</th>
                                            <th className="border border-stone-200 p-3 text-center text-slate-700">الكمية</th>
                                            <th className="border border-stone-200 p-3 text-center text-slate-700">الوحدة</th>
                                            <th className="border border-stone-200 p-3 text-center text-slate-700">سعر الوحدة</th>
                                            <th className="border border-stone-200 p-3 text-left text-slate-700">الإجمالي</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td className="border border-stone-200 p-3 font-bold text-slate-800">{printingWithdrawal.material}</td>
                                            <td className="border border-stone-200 p-3 text-center text-slate-800">{printingWithdrawal.quantity}</td>
                                            <td className="border border-stone-200 p-3 text-center text-slate-800">{printingWithdrawal.unit}</td>
                                            <td className="border border-stone-200 p-3 text-center text-slate-800">{(printingWithdrawal.cost / printingWithdrawal.quantity).toLocaleString()} د.أ</td>
                                            <td className="border border-stone-200 p-3 text-left font-bold text-slate-800">{printingWithdrawal.cost.toLocaleString()} د.أ</td>
                                        </tr>
                                    </tbody>
                                </table>

                                <div className="mt-12 pt-6 border-t border-stone-200 flex justify-between text-sm text-slate-500">
                                    <div className="text-center w-1/3 pt-8 border-t border-slate-300">توقيع المستلم</div>
                                    <div className="text-center w-1/3 pt-8 border-t border-slate-300">توقيع المورد</div>
                                </div>
                             </div>
                        </div>
                        <div className="p-4 bg-white border-t border-stone-200 flex justify-center gap-4 no-print shrink-0">
                            <Button onClick={() => window.print()} className="bg-slate-800 hover:bg-slate-900 text-white min-w-[150px]" icon={<Printer size={18}/>}>طباعة</Button>
                            <Button onClick={() => setPrintingWithdrawal(null)} variant="secondary">إغلاق</Button>
                        </div>
                    </div>
                </div>
            )}
            {printingStatement && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 p-4 md:p-8 backdrop-blur-sm overflow-y-auto">
                    <div className="w-full max-w-4xl bg-white shadow-2xl rounded-xl overflow-hidden flex flex-col max-h-full">
                         <div className="p-4 bg-slate-800 text-white flex justify-between items-center no-print shrink-0">
                            <h3 className="font-bold flex items-center gap-2"><FileText size={20}/> كشف حساب مورد</h3>
                            <button onClick={() => setPrintingStatement(false)} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><X size={20}/></button>
                        </div>
                        <div className="flex-1 overflow-y-auto bg-stone-100 p-6 md:p-8">
                             <div className="w-full max-w-[210mm] mx-auto p-8 bg-white border border-stone-200 shadow-sm min-h-[297mm] md:min-h-auto text-slate-900" id="printable-area">
                                 <div className="flex justify-between items-start mb-8 border-b border-stone-200 pb-6">
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="p-1 bg-amber-600 rounded">
                                                <Armchair className="text-white" size={20}/>
                                            </div>
                                            <h1 className="text-2xl font-bold text-slate-900">معرض أنتيكا للمفروشات</h1>
                                        </div>
                                        <p className="text-sm text-slate-500">كشف حساب مورد</p>
                                    </div>
                                    <div className="text-left">
                                        <h2 className="text-xl font-bold text-slate-800">{selectedSupplier.name}</h2>
                                        <p className="text-sm text-slate-500">{new Date().toLocaleDateString('en-GB')}</p>
                                    </div>
                                </div>

                                <table className="w-full mb-8 text-sm border-collapse">
                                    <thead>
                                        <tr className="border-b-2 border-stone-200 bg-gray-50">
                                            <th className="text-right py-3 px-2 font-bold text-slate-700">التاريخ</th>
                                            <th className="text-right py-3 px-2 font-bold text-slate-700">البيان</th>
                                            <th className="text-right py-3 px-2 font-bold text-slate-700">التفاصيل</th>
                                            <th className="text-left py-3 px-2 font-bold text-slate-700">دائن (لنا)</th>
                                            <th className="text-left py-3 px-2 font-bold text-slate-700">مدين (علينا)</th>
                                            <th className="text-left py-3 px-2 font-bold text-slate-700">الرصيد</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {statementData.map((item, idx) => (
                                            <tr key={idx} className="border-b border-stone-100">
                                                <td className="py-2 px-2 text-slate-800">{item.date}</td>
                                                <td className="py-2 px-2 font-bold text-slate-800">{item.type}</td>
                                                <td className="py-2 px-2 text-slate-600">{item.details}</td>
                                                <td className="py-2 px-2 text-left text-slate-800">{item.debit > 0 ? item.debit.toLocaleString() : '-'}</td>
                                                <td className="py-2 px-2 text-left text-slate-800">{item.credit > 0 ? item.credit.toLocaleString() : '-'}</td>
                                                <td className="py-2 px-2 text-left font-bold text-slate-900" dir="ltr">{item.balance.toLocaleString()} د.أ</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                 <div className="flex justify-end mt-8">
                                    <div className="bg-gray-50 p-4 rounded-lg w-64 border border-stone-100">
                                        <div className="flex justify-between mb-2">
                                            <span className="text-slate-600">الرصيد المستحق:</span>
                                            <span className={`font-bold ${statementData[statementData.length - 1]?.balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                                {statementData[statementData.length - 1]?.balance.toLocaleString()} د.أ
                                            </span>
                                        </div>
                                    </div>
                                </div>
                             </div>
                        </div>
                         <div className="p-4 bg-white border-t border-stone-200 flex justify-center gap-4 no-print shrink-0">
                            <Button onClick={() => window.print()} className="bg-slate-800 hover:bg-slate-900 text-white min-w-[150px]" icon={<Printer size={18}/>}>طباعة</Button>
                            <Button onClick={() => setPrintingStatement(false)} variant="secondary">إغلاق</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      );
  };

  if (selectedSupplier) return renderSupplierDetails();

  return (
    <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm animate-fadeIn">
      <div className="flex justify-between items-center mb-6">
         <h2 className="text-xl font-bold text-slate-800">الموردين</h2>
         <div className="flex gap-2">
            <Button variant="secondary" icon={<Package size={16}/>} onClick={() => setIsWithdrawalModalOpen(true)}>فاتورة شراء</Button>
            <Button icon={<PlusCircle size={16}/>} onClick={() => setIsAddModalOpen(true)}>مورد جديد</Button>
         </div>
      </div>
      
      {/* Desktop Table */}
      <div className="hidden md:block">
        <Table headers={['المورد', 'المادة', 'الهاتف', 'المستحق', 'إجراءات']}>
            {suppliers.map((supplier) => {
                const balance = withdrawals.filter(w => w.supplierId === supplier.id).reduce((acc, w) => acc + w.cost, 0) - supplierPayments.filter(p => p.supplierId === supplier.id).reduce((acc, p) => acc + p.amount, 0);
                return (
                    <tr key={supplier.id} className="hover:bg-stone-50 cursor-pointer" onClick={() => setSelectedSupplier(supplier)}>
                        <td className="px-6 py-4 font-bold">{supplier.name}</td>
                        <td className="px-6 py-4">{supplier.material}</td>
                        <td className="px-6 py-4">{supplier.phone}</td>
                        <td className={`px-6 py-4 font-bold ${balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{balance.toLocaleString()} د.أ</td>
                        <td className="px-6 py-4 flex gap-2" onClick={e => e.stopPropagation()}>
                            <button onClick={() => setSelectedSupplier(supplier)} className="p-2 text-amber-600"><ArrowRight size={18} className="rotate-180"/></button>
                            <button onClick={() => deleteSupplier(supplier.id)} className="p-2 text-red-400"><Trash2 size={18}/></button>
                        </td>
                    </tr>
                );
            })}
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
         {suppliers.map((supplier) => {
             const balance = withdrawals.filter(w => w.supplierId === supplier.id).reduce((acc, w) => acc + w.cost, 0) - supplierPayments.filter(p => p.supplierId === supplier.id).reduce((acc, p) => acc + p.amount, 0);
             return (
                 <div key={supplier.id} onClick={() => setSelectedSupplier(supplier)} className="p-4 rounded-xl border border-stone-200 bg-stone-50 active:scale-[0.99] transition-transform">
                     <div className="flex justify-between items-start mb-2">
                         <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600"><Truck size={20}/></div>
                             <div><h3 className="font-bold text-slate-800">{supplier.name}</h3><p className="text-xs text-slate-500">{supplier.material}</p></div>
                         </div>
                     </div>
                     <div className="mt-3 flex justify-between items-center pt-3 border-t border-stone-200">
                         <div><span className="text-xs text-slate-500 block">المستحق</span><span className={`font-bold ${balance > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{balance.toLocaleString()} د.أ</span></div>
                         <button onClick={(e) => {e.stopPropagation(); deleteSupplier(supplier.id)}} className="text-red-400"><Trash2 size={18}/></button>
                     </div>
                 </div>
             );
         })}
      </div>

      {/* --- MODAL: ADD SUPPLIER --- */}
      {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)}></div>
              <div className="relative w-full max-w-md bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
                  <div className="p-5 border-b border-white/20 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-slate-900">مورد جديد</h3>
                      <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="الاسم" value={newSupplier.name} onChange={e => setNewSupplier({...newSupplier, name: e.target.value})} />
                      <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="المادة" value={newSupplier.material} onChange={e => setNewSupplier({...newSupplier, material: e.target.value})} />
                      <input type="tel" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="الهاتف" value={newSupplier.phone} onChange={e => setNewSupplier({...newSupplier, phone: e.target.value})} />
                      <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="العنوان" value={newSupplier.address} onChange={e => setNewSupplier({...newSupplier, address: e.target.value})} />
                      <div className="pt-2 flex gap-3">
                          <button onClick={handleAddSupplier} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">حفظ</button>
                          <button onClick={() => setIsAddModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* --- MODAL: WITHDRAWAL (Global) --- */}
      {isWithdrawalModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsWithdrawalModalOpen(false)}></div>
                <div className="relative w-full max-w-sm bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
                    <div className="p-5 border-b border-white/20 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-900">فاتورة شراء (استلام مواد)</h3>
                        <button onClick={() => setIsWithdrawalModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-4">
                        {!selectedSupplier && (
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-slate-800 mr-2">المورد</label>
                                <select 
                                    className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" 
                                    value={newWithdrawal.supplierId} 
                                    onChange={e => setNewWithdrawal({...newWithdrawal, supplierId: e.target.value})}
                                >
                                    <option value="">اختر مورد...</option>
                                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        )}

                        <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="اسم المادة" value={newWithdrawal.material} onChange={e => setNewWithdrawal({...newWithdrawal, material: e.target.value})} />
                        
                        <div className="grid grid-cols-2 gap-4">
                            <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="الكمية" value={newWithdrawal.quantity} onChange={e => setNewWithdrawal({...newWithdrawal, quantity: parseFloat(e.target.value)})} />
                            <select className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none" value={newWithdrawal.unit} onChange={e => setNewWithdrawal({...newWithdrawal, unit: e.target.value})}>
                                <option value="وحدة">وحدة</option><option value="متر">متر</option><option value="لوح">لوح</option>
                                <option value="لتر">لتر</option><option value="كغم">كغم</option>
                            </select>
                        </div>
                        
                        <div>
                            <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="سعر الوحدة الواحدة" value={newWithdrawal.unitPrice} onChange={e => setNewWithdrawal({...newWithdrawal, unitPrice: e.target.value})} />
                            {newWithdrawal.quantity && newWithdrawal.unitPrice && (
                                <p className="mt-2 text-sm text-emerald-700 font-bold px-2">
                                    الإجمالي: {(newWithdrawal.quantity * parseFloat(newWithdrawal.unitPrice)).toLocaleString()} د.أ
                                </p>
                            )}
                        </div>

                        <div className="pt-2 flex gap-3">
                            <button onClick={handleAddWithdrawal} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">حفظ الفاتورة</button>
                            <button onClick={() => setIsWithdrawalModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                        </div>
                    </div>
                </div>
            </div>
      )}
    </div>
  );
};

export default SupplierManagement;
