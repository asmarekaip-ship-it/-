
import React, { useState } from 'react';
import Button from './ui/Button';
import { Save, Building, Bell, Shield, Database, RefreshCcw, Trash2 } from 'lucide-react';

const Settings: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    galleryName: 'معرض أنتيكا للمفروشات',
    phone: '0791234567',
    address: 'عمان، خلدا',
    email: 'info@antika.jo',
    taxNumber: '100200300',
    notifications: true,
    darkMode: false,
  });

  const handleSave = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      alert('تم حفظ الإعدادات بنجاح!');
    }, 1000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleResetData = () => {
      if(window.confirm('تحذير: هذا الإجراء سيقوم بمسح جميع البيانات (موظفين، مبيعات، عملاء) وإعادة النظام لحالته الأصلية.\n\nهل أنت متأكد؟')) {
          localStorage.clear();
          window.location.reload();
      }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      
      {/* Company Information Section */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-stone-100 flex items-center gap-3">
            <div className="p-2 bg-slate-100 text-slate-600 rounded-lg">
                <Building size={20} />
            </div>
            <h3 className="text-lg font-bold text-slate-800">بيانات المعرض</h3>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">اسم المعرض</label>
                <input 
                    type="text" 
                    name="galleryName"
                    value={formData.galleryName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white text-slate-800 rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all placeholder-slate-400"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">الرقم الضريبي</label>
                <input 
                    type="text" 
                    name="taxNumber"
                    value={formData.taxNumber}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white text-slate-800 rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all placeholder-slate-400"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">رقم الهاتف</label>
                <input 
                    type="text" 
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white text-slate-800 rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all placeholder-slate-400"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">البريد الإلكتروني</label>
                <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white text-slate-800 rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all placeholder-slate-400"
                />
            </div>
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-2">العنوان</label>
                <input 
                    type="text" 
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-white text-slate-800 rounded-lg border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all placeholder-slate-400"
                />
            </div>
        </div>
      </div>

      {/* System Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden h-full">
            <div className="p-6 border-b border-stone-100 flex items-center gap-3">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                    <Bell size={20} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">التنبيهات والإشعارات</h3>
            </div>
            <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium text-slate-800">تنبيهات المخزون المنخفض</p>
                        <p className="text-xs text-slate-500">إشعار عند انخفاض كمية المواد عن الحد الأدنى</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={formData.notifications} onChange={handleChange} name="notifications" className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                    </label>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium text-slate-800">تنبيهات الدفعات المستحقة</p>
                        <p className="text-xs text-slate-500">تذكير بمواعيد سداد فواتير الموردين</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" checked={true} readOnly className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                    </label>
                </div>
            </div>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden h-full">
            <div className="p-6 border-b border-stone-100 flex items-center gap-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                    <Database size={20} />
                </div>
                <h3 className="text-lg font-bold text-slate-800">إدارة النظام والبيانات</h3>
            </div>
            <div className="p-6 space-y-4">
                 <button className="w-full flex items-center justify-between p-3 border border-stone-200 rounded-lg hover:bg-stone-50 transition-colors text-slate-700">
                    <div className="flex items-center gap-3">
                        <RefreshCcw size={18} className="text-blue-600"/>
                        <span className="text-sm font-medium">أخذ نسخة احتياطية (Backup)</span>
                    </div>
                 </button>
                 <button 
                    onClick={handleResetData}
                    className="w-full flex items-center justify-between p-3 border border-red-100 bg-red-50 rounded-lg hover:bg-red-100 transition-colors text-red-700"
                 >
                    <div className="flex items-center gap-3">
                        <Trash2 size={18} />
                        <span className="text-sm font-medium">إعادة تعيين البيانات (مسح الكل)</span>
                    </div>
                 </button>
            </div>
        </div>
      </div>

       <div className="flex justify-end pt-4">
            <Button 
                onClick={handleSave} 
                disabled={loading}
                className="w-full md:w-auto min-w-[150px]"
                icon={<Save size={18} />}
            >
                {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </Button>
       </div>
    </div>
  );
};

export default Settings;
