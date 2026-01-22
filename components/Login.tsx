
import React, { useState } from 'react';
import { Armchair, ArrowRight, Lock, User } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple check for demo purposes
    if (username === 'admin' && password === 'admin') {
      onLogin();
    } else {
      setError('اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4" dir="rtl">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-fadeIn">
        <div className="bg-slate-900 p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute top-10 left-10 w-20 h-20 bg-amber-500 rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 right-10 w-32 h-32 bg-blue-500 rounded-full blur-3xl"></div>
            </div>
            <div className="relative z-10">
                <div className="w-20 h-20 bg-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-amber-900/20 transform rotate-3">
                    <Armchair className="text-white" size={40} />
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">معرض أنتيكا للمفروشات</h1>
                <p className="text-slate-400 text-sm font-medium">نظام الإدارة المتكامل (ERP)</p>
            </div>
        </div>
        
        <div className="p-8 md:p-10">
            <div className="mb-6 text-center">
                <h2 className="text-xl font-bold text-slate-800">تسجيل الدخول (نسخة تجريبية)</h2>
                <p className="text-slate-500 text-sm mt-1">تم تعبئة البيانات تلقائياً للتجربة</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 mr-1">اسم المستخدم</label>
                    <div className="relative">
                        <div className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400">
                            <User size={18} />
                        </div>
                        <input 
                            type="text" 
                            className="w-full bg-stone-50 border border-stone-200 rounded-xl pr-10 pl-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-slate-800 font-bold placeholder-slate-400" 
                            dir="ltr" 
                            placeholder="admin"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 mr-1">كلمة المرور</label>
                    <div className="relative">
                        <div className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400">
                            <Lock size={18} />
                        </div>
                        <input 
                            type="password" 
                            className="w-full bg-stone-50 border border-stone-200 rounded-xl pr-10 pl-4 py-3 outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-slate-800 font-bold placeholder-slate-400" 
                            dir="ltr"
                            placeholder="••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                </div>
                
                {error && (
                    <div className="bg-red-50 border border-red-100 p-3 rounded-lg flex items-center justify-center text-red-600 text-sm font-bold">
                        {error}
                    </div>
                )}

                <button type="submit" className="w-full bg-slate-900 text-white font-bold py-4 rounded-xl hover:bg-slate-800 hover:shadow-lg hover:-translate-y-0.5 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group">
                    <span>دخول وتجربة النظام</span>
                    <ArrowRight size={18} className="rotate-180 group-hover:-translate-x-1 transition-transform"/>
                </button>
            </form>

            <div className="mt-8 pt-6 border-t border-stone-100 text-center">
                 <p className="text-xs text-slate-400">النظام جاهز للاستخدام الفوري</p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
