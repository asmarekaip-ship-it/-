
import React, { useState } from 'react';
import { Employee, Attendance, SalaryAdvance } from '../types';
import Table from './ui/Table';
import Button from './ui/Button';
import Card from './ui/Card';
import { PlusCircle, Edit, Trash2, ArrowRight, DollarSign, User, Clock, CheckCircle, LogIn, LogOut, X, Calendar, AlertTriangle } from 'lucide-react';
import { useData } from '../context/DataContext';

type ViewMode = 'list' | 'daily_attendance';

const EmployeeManagement: React.FC = () => {
  const { employees, attendanceRecords, salaryAdvances, addEmployee, updateEmployee, deleteEmployee, addAttendance, updateAttendance, addSalaryAdvance } = useData();
  
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const getTodayDate = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const today = getTodayDate();

  const [formEmployee, setFormEmployee] = useState({ 
    id: 0, name: '', position: '', salary: '', hireDate: today, workStartTime: '08:00', workEndTime: '17:00'
  });

  const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
  const [newAdvance, setNewAdvance] = useState({ amount: '', reason: '' });

  const openAddModal = () => {
      setIsEditMode(false);
      setFormEmployee({ id: 0, name: '', position: '', salary: '', hireDate: today, workStartTime: '08:00', workEndTime: '17:00' });
      setIsModalOpen(true);
  };

  const openEditModal = (emp: Employee) => {
      setIsEditMode(true);
      setFormEmployee({ 
          id: emp.id, name: emp.name, position: emp.position, salary: emp.salary.toString(), 
          hireDate: emp.hireDate, workStartTime: emp.workStartTime, workEndTime: emp.workEndTime 
      });
      setIsModalOpen(true);
  };

  const handleSubmitEmployee = () => {
      if(!formEmployee.name || !formEmployee.position || !formEmployee.salary) return alert('الرجاء تعبئة البيانات');
      const empData: Employee = {
          id: isEditMode ? formEmployee.id : Date.now(),
          name: formEmployee.name,
          position: formEmployee.position,
          salary: parseFloat(formEmployee.salary),
          hireDate: formEmployee.hireDate,
          workStartTime: formEmployee.workStartTime,
          workEndTime: formEmployee.workEndTime,
          status: 'active'
      };
      isEditMode ? updateEmployee(empData) : addEmployee(empData);
      setIsModalOpen(false);
  };

  const handleDeleteEmployee = (id: number, name: string) => {
      if (window.confirm(`حذف الموظف ${name}؟`)) deleteEmployee(id);
  };

  const handleAddAdvance = () => {
    if (!selectedEmployee || !newAdvance.amount) return;
    addSalaryAdvance({ id: Date.now(), employeeId: selectedEmployee.id, date: today, amount: parseFloat(newAdvance.amount), reason: newAdvance.reason });
    setIsAdvanceModalOpen(false);
    setNewAdvance({ amount: '', reason: '' });
  };

  const handleClockIn = (employeeId: number) => {
    // Check if already clocked in today
    if (attendanceRecords.find(r => r.employeeId === employeeId && r.date === today)) return; 
    
    const employee = employees.find(e => e.id === employeeId);
    if (!employee) return;

    const now = new Date();
    const clockInTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

    // 1. Add Attendance Record
    addAttendance({ 
        id: Date.now(), 
        employeeId, 
        date: today, 
        clockIn: clockInTime, 
        clockOut: null 
    });

    // 2. Calculate Late Deduction Logic (Based on Weekly Salary)
    const [schedH, schedM] = employee.workStartTime.split(':').map(Number);
    const scheduledTime = new Date();
    scheduledTime.setHours(schedH, schedM, 0, 0);

    // If current time is greater than scheduled time (Late)
    if (now > scheduledTime) {
        const diffMs = now.getTime() - scheduledTime.getTime();
        const diffMinutes = Math.floor(diffMs / 60000); // Difference in minutes

        // Only deduct if late by more than 1 minute
        if (diffMinutes > 0) {
            // Calculate work hours duration
            const [endH, endM] = employee.workEndTime.split(':').map(Number);
            let workHours = (endH + (endM / 60)) - (schedH + (schedM / 60));
            if (workHours <= 0) workHours = 8; // Fallback

            // Calculate cost per minute: (Weekly Salary / 6 Days / Work Hours / 60 minutes)
            // Assuming 6 working days per week
            const dailyRate = employee.salary / 6;
            const minuteRate = dailyRate / workHours / 60;
            const deductionAmount = parseFloat((minuteRate * diffMinutes).toFixed(2));

            if (deductionAmount > 0) {
                // Add deduction automatically
                addSalaryAdvance({
                    id: Date.now() + 1, // Ensure unique ID different from attendance
                    employeeId,
                    date: today,
                    amount: deductionAmount,
                    reason: `خصم تأخير ${diffMinutes} دقيقة (${clockInTime})`
                });
                
                alert(`تنبيه: تم تسجيل تأخير لمدة ${diffMinutes} دقيقة، وتم خصم مبلغ ${deductionAmount} د.أ تلقائياً (من الراتب الأسبوعي).`);
            }
        }
    }
  };

  const handleClockOut = (employeeId: number) => {
    const record = attendanceRecords.find(r => r.employeeId === employeeId && r.date === today && !r.clockOut);
    if (record) updateAttendance({ ...record, clockOut: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }) });
  };

  const renderDailyAttendance = () => (
      <div className="space-y-4 animate-fadeIn">
        <div className="flex items-center justify-between">
             <h2 className="text-xl font-bold text-slate-800">دوام اليوم <span className="text-amber-600 text-sm">{today}</span></h2>
            <Button variant="secondary" onClick={() => setViewMode('list')} icon={<ArrowRight size={16} />}>رجوع</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {employees.filter(e => e.status === 'active').map(employee => {
                const todayRecord = attendanceRecords.find(r => r.employeeId === employee.id && r.date === today);
                const isPresent = !!todayRecord;
                const isFinished = isPresent && !!todayRecord.clockOut;
                
                // Check if late for UI display
                let isLate = false;
                if (todayRecord) {
                    const [clockInH, clockInM] = todayRecord.clockIn.split(':').map(Number);
                    const [schedH, schedM] = employee.workStartTime.split(':').map(Number);
                    if (clockInH > schedH || (clockInH === schedH && clockInM > schedM)) {
                        isLate = true;
                    }
                }

                return (
                    <div key={employee.id} className={`p-5 rounded-2xl border ${isPresent ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-stone-200'} shadow-sm relative overflow-hidden`}>
                         {isLate && (
                            <div className="absolute top-0 left-0 bg-red-500 text-white text-[10px] px-2 py-1 rounded-br-lg font-bold flex items-center gap-1">
                                <AlertTriangle size={10} /> متأخر
                            </div>
                        )}
                        <div className="flex justify-between items-start mb-3 mt-2">
                            <div>
                                <h3 className="font-bold text-slate-800">{employee.name}</h3>
                                <p className="text-xs text-slate-500">{employee.position}</p>
                            </div>
                            <div className={`p-2 rounded-full ${isPresent ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}><User size={20} /></div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                            <div className="bg-white/50 p-2 rounded border border-stone-100">
                                <span className="block text-xs text-slate-400">وقت البدء</span>
                                <span className="font-mono font-medium text-slate-600 text-xs">{employee.workStartTime}</span>
                            </div>
                            <div className="bg-white/50 p-2 rounded border border-stone-100">
                                <span className="block text-xs text-slate-400">حضور فعلي</span>
                                <span className={`font-mono font-bold ${isLate ? 'text-red-600' : 'text-slate-800'}`}>{todayRecord?.clockIn || '--:--'}</span>
                            </div>
                        </div>
                        {!isPresent ? (
                            <button onClick={() => handleClockIn(employee.id)} className="w-full py-2.5 bg-emerald-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform"><LogIn size={18} /> تسجيل حضور</button>
                        ) : !isFinished ? (
                            <button onClick={() => handleClockOut(employee.id)} className="w-full py-2.5 bg-amber-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform"><LogOut size={18} /> تسجيل انصراف</button>
                        ) : (
                            <div className="w-full py-2.5 bg-slate-100 text-slate-400 rounded-xl font-bold flex items-center justify-center gap-2 border border-slate-200"><CheckCircle size={18} /> انتهى الدوام</div>
                        )}
                    </div>
                );
            })}
        </div>
      </div>
  );

  const renderEmployeeDetails = () => {
    if (!selectedEmployee) return null;
    const employeeAdvances = salaryAdvances.filter(a => a.employeeId === selectedEmployee.id);
    const employeeAttendance = attendanceRecords.filter(a => a.employeeId === selectedEmployee.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const totalAdvances = employeeAdvances.reduce((sum, adv) => sum + adv.amount, 0);

    return (
      <div className="space-y-6 animate-fadeIn pb-20">
        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
            <h2 className="text-xl font-bold text-slate-800">{selectedEmployee.name}</h2>
            <Button variant="secondary" onClick={() => setSelectedEmployee(null)} icon={<ArrowRight size={16} />}>رجوع</Button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card title="الراتب الأسبوعي" value={`${selectedEmployee.salary} د.أ`} icon={<DollarSign/>} color="bg-emerald-100" />
            <Card title="الخصومات والسلف" value={`${totalAdvances.toFixed(2)} د.أ`} icon={<DollarSign/>} color="bg-amber-100" />
            <Card title="الصافي (أسبوعي)" value={`${(selectedEmployee.salary - totalAdvances).toFixed(2)} د.أ`} icon={<CheckCircle/>} color="bg-blue-100" />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Attendance History */}
            <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm">
                <div className="flex justify-between items-center mb-4 border-b border-stone-100 pb-2">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2"><Clock size={18} className="text-slate-400"/> سجل الحضور</h3>
                </div>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                    {employeeAttendance.length > 0 ? employeeAttendance.map(att => (
                        <div key={att.id} className="flex justify-between items-center p-3 bg-stone-50 rounded-xl border border-stone-100">
                            <div className="flex items-center gap-2">
                                <Calendar size={14} className="text-slate-400"/>
                                <span className="font-bold text-slate-800 text-sm">{att.date}</span>
                            </div>
                            <div className="text-xs flex gap-3">
                                <span className="text-emerald-700 bg-emerald-50 px-2 py-1 rounded">دخول: {att.clockIn}</span>
                                <span className="text-red-700 bg-red-50 px-2 py-1 rounded">خروج: {att.clockOut || '--'}</span>
                            </div>
                        </div>
                    )) : <p className="text-center text-slate-400 py-4 text-sm">لا يوجد سجلات حضور</p>}
                </div>
            </div>

            {/* Advances History */}
            <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm">
                 <div className="flex justify-between items-center mb-4 border-b border-stone-100 pb-2">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2"><DollarSign size={18} className="text-slate-400"/> سجل السلف والخصومات</h3>
                    <Button onClick={() => setIsAdvanceModalOpen(true)} className="px-3 py-1 text-xs h-8" icon={<PlusCircle size={14}/>}>تسجيل</Button>
                </div>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                    {employeeAdvances.length > 0 ? employeeAdvances.map(adv => (
                        <div key={adv.id} className="flex justify-between items-center p-3 bg-stone-50 rounded-xl border border-stone-100">
                            <div>
                                <p className="font-bold text-slate-800 text-sm">{adv.amount} د.أ</p>
                                <p className="text-[10px] text-slate-500">{adv.date}</p>
                            </div>
                            <p className="text-sm text-slate-600 max-w-[150px] truncate">{adv.reason}</p>
                        </div>
                    )) : <p className="text-center text-slate-400 py-4 text-sm">لا يوجد سلف مسجلة</p>}
                </div>
            </div>
        </div>
      </div>
    );
  };
  
  const renderList = () => (
    <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm animate-fadeIn pb-20">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <h2 className="text-xl font-bold text-slate-800">الموظفين</h2>
        <div className="flex gap-2 w-full md:w-auto">
             <Button className="flex-1 md:flex-none justify-center" variant="secondary" icon={<Clock size={16}/>} onClick={() => setViewMode('daily_attendance')}>الدوام</Button>
            <Button className="flex-1 md:flex-none justify-center" icon={<PlusCircle size={16}/>} onClick={openAddModal}>جديد</Button>
        </div>
      </div>

      {/* Desktop View */}
      <div className="hidden md:block">
        <Table headers={['الاسم', 'المنصب', 'الراتب الأسبوعي', 'الحالة', 'إجراءات']}>
            {employees.map((employee) => (
            <tr key={employee.id} className="hover:bg-stone-50 cursor-pointer" onClick={() => setSelectedEmployee(employee)}>
                <td className="px-6 py-4 font-bold">{employee.name}</td>
                <td className="px-6 py-4">{employee.position}</td>
                <td className="px-6 py-4">{employee.salary} د.أ</td>
                <td className="px-6 py-4"><span className={`px-2 py-0.5 text-xs rounded-full ${employee.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100'}`}>{employee.status === 'active' ? 'نشط' : 'غير نشط'}</span></td>
                <td className="px-6 py-4 flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => openEditModal(employee)} className="p-2 text-slate-400 hover:text-blue-600"><Edit size={18}/></button>
                    <button onClick={() => handleDeleteEmployee(employee.id, employee.name)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 size={18}/></button>
                </td>
            </tr>
            ))}
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {employees.map((employee) => (
            <div key={employee.id} onClick={() => setSelectedEmployee(employee)} className="p-4 rounded-xl border border-stone-200 bg-stone-50 active:scale-[0.99] transition-transform">
                <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600"><User size={20}/></div>
                        <div>
                            <h3 className="font-bold text-slate-800">{employee.name}</h3>
                            <p className="text-xs text-slate-500">{employee.position}</p>
                        </div>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] rounded-full ${employee.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100'}`}>{employee.status === 'active' ? 'نشط' : 'غير نشط'}</span>
                </div>
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-stone-200">
                    <span className="font-bold text-slate-800">{employee.salary} د.أ / أسبوع</span>
                    <div className="flex gap-3">
                        <button onClick={(e) => { e.stopPropagation(); openEditModal(employee); }} className="text-blue-500"><Edit size={18}/></button>
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteEmployee(employee.id, employee.name); }} className="text-red-500"><Trash2 size={18}/></button>
                    </div>
                </div>
            </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
        {selectedEmployee ? renderEmployeeDetails() : viewMode === 'daily_attendance' ? renderDailyAttendance() : renderList()}
        
        {/* --- MODAL: EMPLOYEE --- */}
        {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
                <div className="relative w-full max-w-md bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn max-h-[90vh] flex flex-col">
                    <div className="p-5 border-b border-white/20 flex justify-between items-center shrink-0">
                        <h3 className="font-bold text-lg text-slate-900">{isEditMode ? 'تعديل موظف' : 'إضافة موظف'}</h3>
                        <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-4 overflow-y-auto">
                        <input type="text" value={formEmployee.name} onChange={e => setFormEmployee({...formEmployee, name: e.target.value})} className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 outline-none focus:bg-white/80 transition-all placeholder-slate-600" placeholder="الاسم الكامل" />
                        <input type="text" value={formEmployee.position} onChange={e => setFormEmployee({...formEmployee, position: e.target.value})} className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 outline-none focus:bg-white/80 transition-all placeholder-slate-600" placeholder="المنصب" />
                        <div className="grid grid-cols-2 gap-4">
                            <input type="number" value={formEmployee.salary} onChange={e => setFormEmployee({...formEmployee, salary: e.target.value})} className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 outline-none focus:bg-white/80 transition-all placeholder-slate-600" placeholder="الراتب الأسبوعي" />
                            <input type="date" value={formEmployee.hireDate} onChange={e => setFormEmployee({...formEmployee, hireDate: e.target.value})} className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 outline-none focus:bg-white/80 transition-all" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-slate-600 block mb-1">بداية الدوام</label>
                                <input type="time" value={formEmployee.workStartTime} onChange={e => setFormEmployee({...formEmployee, workStartTime: e.target.value})} className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 outline-none focus:bg-white/80 transition-all" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-600 block mb-1">نهاية الدوام</label>
                                <input type="time" value={formEmployee.workEndTime} onChange={e => setFormEmployee({...formEmployee, workEndTime: e.target.value})} className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 outline-none focus:bg-white/80 transition-all" />
                            </div>
                        </div>
                        <div className="pt-2 flex gap-3">
                            <button onClick={handleSubmitEmployee} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">حفظ</button>
                            <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* --- MODAL: ADVANCE --- */}
        {isAdvanceModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsAdvanceModalOpen(false)}></div>
                <div className="relative w-full max-w-sm bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
                    <div className="p-5 border-b border-white/20 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-slate-900">تسجيل سلفة</h3>
                        <button onClick={() => setIsAdvanceModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-4">
                        <input type="number" autoFocus value={newAdvance.amount} onChange={e => setNewAdvance({...newAdvance, amount: e.target.value})} className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 outline-none focus:bg-white/80 transition-all placeholder-slate-600" placeholder="المبلغ (د.أ)" />
                        <input type="text" value={newAdvance.reason} onChange={e => setNewAdvance({...newAdvance, reason: e.target.value})} className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 outline-none focus:bg-white/80 transition-all placeholder-slate-600" placeholder="سبب السلفة" />
                        <div className="pt-2 flex gap-3">
                            <button onClick={handleAddAdvance} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">تأكيد</button>
                            <button onClick={() => setIsAdvanceModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default EmployeeManagement;
