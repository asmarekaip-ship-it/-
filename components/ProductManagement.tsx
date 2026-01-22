
import React, { useState } from 'react';
import { Product } from '../types';
import Table from './ui/Table';
import Button from './ui/Button';
import { PlusCircle, Package, Trash2, Tag, X, DollarSign } from 'lucide-react';
import { useData } from '../context/DataContext';

const ProductManagement: React.FC = () => {
  const { products, addProduct, deleteProduct } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', description: '', price: '', cost: '' });

  const handleAddProduct = () => {
      if(!newProduct.name || !newProduct.price) return alert('اسم المنتج والسعر مطلوبين');
      addProduct({
          id: Date.now(),
          name: newProduct.name,
          description: newProduct.description,
          price: parseFloat(newProduct.price),
          cost: parseFloat(newProduct.cost) || 0
      });
      setIsModalOpen(false);
      setNewProduct({ name: '', description: '', price: '', cost: '' });
  };

  return (
    <div className="bg-white p-4 md:p-6 rounded-2xl border border-stone-200 shadow-sm animate-fadeIn">
      <div className="flex justify-between items-center mb-6">
         <h2 className="text-xl font-bold text-slate-800">المنتجات</h2>
         <Button icon={<PlusCircle size={16}/>} onClick={() => setIsModalOpen(true)}>إضافة منتج</Button>
      </div>
      
      {/* Desktop Table */}
      <div className="hidden md:block">
        <Table headers={['اسم المنتج', 'الوصف', 'التكلفة', 'سعر البيع', 'الربح المتوقع', 'إجراءات']}>
            {products.map((product) => (
                <tr key={product.id} className="hover:bg-stone-50">
                    <td className="px-6 py-4 font-bold text-slate-800">{product.name}</td>
                    <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{product.description || '-'}</td>
                    <td className="px-6 py-4 text-slate-500">{product.cost} د.أ</td>
                    <td className="px-6 py-4 font-bold text-emerald-700">{product.price} د.أ</td>
                    <td className="px-6 py-4 font-bold text-blue-600">{(product.price - product.cost).toFixed(2)} د.أ</td>
                    <td className="px-6 py-4">
                        <button onClick={() => deleteProduct(product.id)} className="p-2 text-red-400 hover:text-red-600 transition-colors"><Trash2 size={18}/></button>
                    </td>
                </tr>
            ))}
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
         {products.map((product) => (
             <div key={product.id} className="p-4 rounded-xl border border-stone-200 bg-stone-50 transition-transform">
                 <div className="flex justify-between items-start mb-2">
                     <div className="flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600"><Tag size={20}/></div>
                         <div>
                             <h3 className="font-bold text-slate-800">{product.name}</h3>
                             <p className="text-xs text-slate-500">{product.description}</p>
                         </div>
                     </div>
                 </div>
                 <div className="mt-3 grid grid-cols-2 gap-2 pt-3 border-t border-stone-200">
                     <div className="bg-white p-2 rounded border border-stone-100">
                         <span className="text-[10px] text-slate-400 block">التكلفة</span>
                         <span className="font-bold text-slate-600">{product.cost} د.أ</span>
                     </div>
                     <div className="bg-white p-2 rounded border border-stone-100">
                         <span className="text-[10px] text-slate-400 block">سعر البيع</span>
                         <span className="font-bold text-emerald-600">{product.price} د.أ</span>
                     </div>
                 </div>
                 <div className="mt-3 flex justify-end">
                    <button onClick={() => deleteProduct(product.id)} className="text-red-400 flex items-center gap-1 text-xs"><Trash2 size={14}/> حذف</button>
                 </div>
             </div>
         ))}
      </div>

      {/* --- MODAL: ADD PRODUCT --- */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
              <div className="relative w-full max-w-md bg-white/70 backdrop-blur-2xl border border-white/50 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
                  <div className="p-5 border-b border-white/20 flex justify-between items-center">
                      <h3 className="font-bold text-lg text-slate-900">منتج جديد</h3>
                      <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/30 rounded-full"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="اسم المنتج" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                      <input type="text" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" placeholder="وصف المنتج" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} />
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs font-bold text-slate-600 mb-1 block">سعر التكلفة</label>
                            <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" value={newProduct.cost} onChange={e => setNewProduct({...newProduct, cost: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-600 mb-1 block">سعر البيع</label>
                            <input type="number" className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-slate-900 focus:bg-white/80 outline-none placeholder-slate-600" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                        </div>
                      </div>
                      <div className="pt-2 flex gap-3">
                          <button onClick={handleAddProduct} className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-lg">حفظ</button>
                          <button onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-white/40 hover:bg-white/60 text-slate-900 border border-white/50 rounded-xl font-bold">إلغاء</button>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default ProductManagement;
