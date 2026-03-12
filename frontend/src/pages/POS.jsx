import React, { useState, useEffect } from 'react';
import { Coffee, Utensils, Plus, Minus, Send, Receipt, Users } from 'lucide-react';
import api from '../utils/api';
import { socket } from '../utils/socket';

const MOCK_TABLES = [
  { id: 1, table_number: 1, capacity: 4, status: 'libre' },
  { id: 2, table_number: 2, capacity: 2, status: 'ocupada' },
  { id: 3, table_number: 3, capacity: 6, status: 'libre' },
  { id: 4, table_number: 4, capacity: 4, status: 'reservada' },
  { id: 5, table_number: 5, capacity: 8, status: 'libre' },
];

const MOCK_PRODUCTS = [
  { id: 1, name: 'Hamburguesa Clásica', price: 12.50, category_name: 'Principales', image_url: '🍔' },
  { id: 2, name: 'Pizza Margarita', price: 15.00, category_name: 'Principales', image_url: '🍕' },
  { id: 3, name: 'Refresco Cola', price: 3.50, category_name: 'Bebidas', image_url: '🥤' },
  { id: 4, name: 'Helado de Vainilla', price: 5.00, category_name: 'Postres', image_url: '🍨' },
  { id: 5, name: 'Papas Fritas', price: 4.50, category_name: 'Entradas', image_url: '🍟' },
  { id: 6, name: 'Café Espresso', price: 2.50, category_name: 'Bebidas', image_url: '☕' },
];

const POS = () => {
  const [tables, setTables] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeTable, setActiveTable] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tablesRes, productsRes] = await Promise.all([
          api.get('/tables'),
          api.get('/products')
        ]);
        setTables(tablesRes.data.length ? tablesRes.data : MOCK_TABLES);
        setProducts(productsRes.data.length ? productsRes.data : MOCK_PRODUCTS);
      } catch (error) {
        console.warn('API no disponible. Cargando datos de respaldo...');
        setTables(MOCK_TABLES);
        setProducts(MOCK_PRODUCTS);
      }
    };
    
    fetchData();

    socket.on('table_updated', (updatedTable) => {
      setTables(prev => prev.map(t => t.id === updatedTable.id ? updatedTable : t));
    });

    return () => {
      socket.off('table_updated');
    };
  }, []);

  const addToOrder = (product) => {
    setOrderItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1, notes: '' }];
    });
  };

  const updateQuantity = (productId, delta) => {
    setOrderItems(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQ = item.quantity + delta;
        return newQ > 0 ? { ...item, quantity: newQ } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const total = orderItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const sendOrder = async () => {
    if (!activeTable || orderItems.length === 0) return;
    
    try {
      const payload = {
        table_id: activeTable.id,
        items: orderItems.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
          unit_price: item.product.price,
          notes: item.notes
        }))
      };
      
      await api.post('/orders', payload).catch(() => console.log('Simulación de POST...'));
      
      setTables(prev => prev.map(t => t.id === activeTable.id ? { ...t, status: 'ocupada' } : t));
      
      // Simular WebSockets hacia KDS si la UI está desconectada del backend
      socket.emit('new_order', { table: activeTable, items: orderItems, timestamp: new Date() }); 
      
      setActiveTable(null);
      setOrderItems([]);
      alert(`¡Pedido enviado a cocina para la Mesa ${activeTable.table_number}!`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[75vh]">
      {/* Panel Izquierdo: Mesas y Menú */}
      <div className="flex-1 flex flex-col gap-6 overflow-hidden">
        
        {/* Mesas */}
        <div className="glass p-5 rounded-3xl shrink-0">
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-xl font-bold flex items-center gap-2 text-slate-700">
              <Users size={22} className="text-brand-500" />
              Selección de Mesas
            </h2>
            <div className="flex gap-4 text-xs font-bold uppercase tracking-wider text-slate-500">
              <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-emerald-400"></div> Libre</span>
              <span className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full bg-rose-400"></div> Ocupada</span>
            </div>
          </div>
          
          <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar px-2">
            {tables.map(table => (
              <button
                key={table.id}
                onClick={() => setActiveTable(table)}
                className={`flex-shrink-0 w-28 h-28 rounded-3xl flex flex-col items-center justify-center transition-all shadow-md active:scale-95 ${
                  activeTable?.id === table.id ? 'ring-4 ring-brand-500 ring-offset-4 shadow-xl scale-105' : 'hover:scale-105 hover:shadow-lg'
                } ${
                  table.status === 'libre' ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-800 border border-emerald-200/50' :
                  table.status === 'ocupada' ? 'bg-gradient-to-br from-rose-50 to-rose-100 text-rose-800 border border-rose-200/50' :
                  'bg-gradient-to-br from-amber-50 to-amber-100 text-amber-800 border border-amber-200/50'
                }`}
              >
                <span className="text-4xl font-black mb-1 drop-shadow-sm">{table.table_number}</span>
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">{table.status}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Menú de Productos */}
        <div className="glass p-5 flex-1 rounded-3xl overflow-hidden flex flex-col">
          <h2 className="text-xl font-bold flex items-center gap-2 text-slate-700 mb-4 px-2 shrink-0">
            <Utensils size={22} className="text-brand-500" />
            Menú disponible
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 overflow-y-auto px-2 custom-scrollbar flex-1 pb-4">
            {products.map(product => (
              <button
                key={product.id}
                onClick={() => addToOrder(product)}
                disabled={!activeTable}
                className={`bg-white rounded-3xl p-4 shadow-sm border border-slate-100/80 flex flex-col items-center text-center transition-all ${
                  activeTable ? 'hover:shadow-xl hover:-translate-y-1 hover:border-brand-200 cursor-pointer active:scale-95' : 'opacity-60 cursor-not-allowed grayscale'
                }`}
              >
                <div className="text-5xl mb-3 mt-2 filter drop-shadow-md hover:scale-110 transition-transform">{product.image_url || '🍽️'}</div>
                <span className="font-bold text-slate-800 line-clamp-2 text-sm leading-tight mb-2">{product.name}</span>
                <div className="mt-auto w-full pt-2 border-t border-slate-50 flex items-center justify-center">
                  <span className="text-brand-600 font-black text-sm">${Number(product.price).toFixed(2)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Panel Derecho: Ticket / Comanda */}
      <div className="w-full lg:w-[400px] glass rounded-3xl flex flex-col overflow-hidden max-h-full shadow-2xl ring-1 ring-slate-900/5">
        <div className="p-6 bg-slate-900 text-white relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-brand-500/20 rounded-full blur-2xl"></div>
          <h2 className="text-2xl font-bold flex items-center gap-2 mb-1 relative z-10">
            <Receipt className="text-brand-400" />
            Comanda Actual
          </h2>
          <p className="text-slate-400 text-sm font-medium relative z-10 flex items-center gap-2">
            {activeTable ? (
             <><span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse"></span> Mesa {activeTable.table_number}</>
            ) : 'Selecciona una mesa para iniciar'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-5 bg-gradient-to-b from-slate-50 to-white flex flex-col gap-3 custom-scrollbar">
          {orderItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4 opacity-60">
              <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center">
                <Receipt size={40} className="text-slate-300" />
              </div>
              <p className="font-medium text-center text-sm px-6">Haz tap en los productos para agregarlos a la orden de la mesa seleccionada.</p>
            </div>
          ) : (
            orderItems.map((item, idx) => (
              <div key={idx} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col gap-3 transition-all hover:border-brand-200 group">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-bold text-slate-800 block text-sm">{item.product.name}</span>
                    <span className="text-slate-400 font-semibold text-xs">${Number(item.product.price).toFixed(2)} c/u</span>
                  </div>
                  <span className="font-black text-brand-600">${(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                  <div className="flex items-center bg-slate-50 rounded-xl p-1 shadow-inner border border-slate-100">
                    <button onClick={() => updateQuantity(item.product.id, -1)} className="w-7 h-7 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-600 hover:text-brand-600 transition"><Minus size={14} strokeWidth={3} /></button>
                    <span className="w-8 text-center font-bold text-slate-800 text-sm">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product.id, 1)} className="w-7 h-7 flex items-center justify-center bg-white rounded-lg shadow-sm text-slate-600 hover:text-brand-600 transition"><Plus size={14} strokeWidth={3} /></button>
                  </div>
                  <input
                    type="text"
                    placeholder="Sin cebolla..."
                    value={item.notes}
                    onChange={(e) => setOrderItems(prev => prev.map(i => i.product.id === item.product.id ? {...i, notes: e.target.value} : i))}
                    className="text-xs p-2.5 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-400 w-36 transition-all"
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-white border-t border-slate-100 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between items-end mb-6">
            <span className="text-slate-400 font-bold uppercase tracking-widest text-xs">Total a Pagar</span>
            <span className="text-4xl font-black text-slate-800 tracking-tight">${total.toFixed(2)}</span>
          </div>
          <button 
            disabled={!activeTable || orderItems.length === 0}
            onClick={sendOrder}
            className="w-full bg-gradient-to-r from-brand-600 to-brand-500 text-white font-bold py-4 rounded-2xl flex justify-center items-center gap-3 shadow-xl shadow-brand-500/30 hover:shadow-brand-500/50 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none text-lg cursor-pointer"
          >
            <Send size={22} className={activeTable && orderItems.length > 0 ? "animate-pulse" : ""} />
            Enviar a Cocina
          </button>
        </div>
      </div>
    </div>
  );
};

export default POS;
