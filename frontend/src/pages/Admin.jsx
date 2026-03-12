import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Plus, Edit2, Trash2, Tag, Utensils, Users } from 'lucide-react';
import api from '../utils/api';

const MOCK_PRODUCTS = [
  { id: 1, name: 'Hamburguesa Clásica', price: 12.50, category_name: 'Principales', image_url: '🍔' },
  { id: 2, name: 'Pizza Margarita', price: 15.00, category_name: 'Principales', image_url: '🍕' },
  { id: 3, name: 'Refresco Cola', price: 3.50, category_name: 'Bebidas', image_url: '🥤' },
  { id: 4, name: 'Helado de Vainilla', price: 5.00, category_name: 'Postres', image_url: '🍨' },
  { id: 5, name: 'Papas Fritas', price: 4.50, category_name: 'Entradas', image_url: '🍟' },
  { id: 6, name: 'Café Espresso', price: 2.50, category_name: 'Bebidas', image_url: '☕' },
];

const Admin = () => {
  const [products, setProducts] = useState([]);
  const [metrics, setMetrics] = useState({
    totalSales: 450.00,
    activeOrders: 5,
    totalProducts: 12,
  });

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const res = await api.get('/products');
        setProducts(res.data.length ? res.data : MOCK_PRODUCTS);
      } catch {
        setProducts(MOCK_PRODUCTS);
      }
    };
    fetchAdminData();
  }, []);

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto h-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-4xl font-black text-slate-800 flex items-center gap-4">
          <LayoutDashboard size={40} className="text-white bg-brand-500 p-2 rounded-2xl shadow-lg ring-4 ring-brand-500/20" />
          Dashboard <span className="text-xl font-bold bg-slate-900 text-white px-3 py-1 rounded-lg">Admin</span>
        </h1>
        <button className="bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-brand-500/30 transition-all transform hover:-translate-y-1 active:scale-95">
          <Plus size={22} /> Nuevo Platillo
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-3xl flex items-center gap-6 border border-emerald-100 shadow-xl shadow-emerald-500/5 group hover:scale-105 transition-all">
          <div className="w-20 h-20 rounded-[1.5rem] bg-gradient-to-br from-emerald-400 to-emerald-500 flex items-center justify-center text-white shadow-inner shadow-black/20 group-hover:rotate-12 transition-transform">
            <Tag size={36} />
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Ventas Hoy</p>
            <p className="text-4xl font-black text-slate-800 tracking-tight">${metrics.totalSales.toFixed(2)}</p>
          </div>
        </div>
        
        <div className="glass p-6 rounded-3xl flex items-center gap-6 border border-brand-100 shadow-xl shadow-brand-500/5 group hover:scale-105 transition-all">
          <div className="w-20 h-20 rounded-[1.5rem] bg-gradient-to-br from-brand-400 to-brand-500 flex items-center justify-center text-white shadow-inner shadow-black/20 group-hover:rotate-12 transition-transform">
            <Utensils size={36} />
          </div>
          <div>
            <p className="text-xs font-bold text-brand-600 uppercase tracking-widest mb-1">Menú Activo</p>
            <p className="text-4xl font-black text-slate-800 tracking-tight">{products.length}</p>
          </div>
        </div>

        <div className="glass p-6 rounded-3xl flex items-center gap-6 border border-amber-100 shadow-xl shadow-amber-500/5 group hover:scale-105 transition-all">
          <div className="w-20 h-20 rounded-[1.5rem] bg-gradient-to-br from-amber-400 to-amber-500 flex items-center justify-center text-white shadow-inner shadow-black/20 group-hover:rotate-12 transition-transform">
            <Users size={36} />
          </div>
          <div>
            <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">Mesa Activas</p>
            <p className="text-4xl font-black text-slate-800 tracking-tight">{metrics.activeOrders}</p>
          </div>
        </div>
      </div>

      <div className="glass p-8 rounded-[2rem] flex-1 shadow-2xl ring-1 ring-slate-900/5 overflow-hidden flex flex-col relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-bl-full pointer-events-none"></div>
        <h2 className="text-2xl font-bold flex items-center gap-3 text-slate-700 mb-8 relative z-10">
          <span className="bg-slate-100 p-2 rounded-xl text-slate-600"><Utensils size={24} /></span>
          Catálogo de Productos
        </h2>
        
        <div className="overflow-x-auto overflow-y-auto custom-scrollbar flex-1 pb-4 pr-2 relative z-10">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-100 text-xs uppercase tracking-widest text-slate-400 font-black">
                <th className="pb-5 pl-4 w-20">Ítem</th>
                <th className="pb-5">Nombre del Platillo</th>
                <th className="pb-5">Categoría</th>
                <th className="pb-5">Precio</th>
                <th className="pb-5 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="py-4 pl-4 text-4xl filter drop-shadow-md group-hover:scale-110 transition-transform origin-left">{p.image_url}</td>
                  <td className="py-4 font-bold text-slate-800 text-lg">{p.name}</td>
                  <td className="py-4 font-semibold text-slate-500">
                    <span className="bg-slate-100/80 border border-slate-200 px-3 py-1.5 rounded-xl text-xs tracking-wider shadow-sm">{p.category_name}</span>
                  </td>
                  <td className="py-4 font-black text-brand-600 text-xl">${Number(p.price).toFixed(2)}</td>
                  <td className="py-4">
                    <div className="flex justify-center gap-3">
                      <button className="p-3 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all shadow-sm bg-white border border-slate-200 hover:border-brand-200 active:scale-95 text-sm font-bold flex gap-2">
                        <Edit2 size={18} /> <span className="hidden xl:block">Editar</span>
                      </button>
                      <button className="p-3 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all shadow-sm bg-white border border-slate-200 hover:border-rose-200 active:scale-95 text-sm font-bold flex gap-2">
                        <Trash2 size={18} /> <span className="hidden xl:block">Eliminar</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Admin;
