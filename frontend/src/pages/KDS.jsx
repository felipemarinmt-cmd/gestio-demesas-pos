import React, { useState, useEffect } from 'react';
import { ChefHat, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import { socket } from '../utils/socket';

const MOCK_KDS_ORDERS = [
  {
    id: 101,
    table_number: 2,
    timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    items: [
      { id: 1, product_name: 'Hamburguesa Clásica', quantity: 2, notes: 'Sin cebolla', status: 'pendiente' },
      { id: 2, product_name: 'Papas Fritas', quantity: 1, notes: '', status: 'preparando' }
    ]
  },
  {
    id: 102,
    table_number: 5,
    timestamp: new Date(Date.now() - 1000 * 60 * 16).toISOString(),
    items: [
      { id: 3, product_name: 'Pizza Margarita', quantity: 1, notes: 'Extra queso', status: 'pendiente' }
    ]
  }
];

const KDS = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders?status=abierto');
        setOrders(res.data.length ? res.data : MOCK_KDS_ORDERS);
      } catch (error) {
        setOrders(MOCK_KDS_ORDERS);
      }
    };
    fetchOrders();

    socket.on('new_order', (newOrder) => {
      setOrders(prev => [...prev, newOrder]);
    });

    socket.on('order_item_updated', (updatedItem) => {
      setOrders(prev => prev.map(order => ({
        ...order,
        items: order.items.map(i => i.id === updatedItem.id ? { ...i, status: updatedItem.status } : i)
      })));
    });

    return () => {
      socket.off('new_order');
      socket.off('order_item_updated');
    };
  }, []);

  const updateItemStatus = async (orderId, itemId, currentStatus) => {
    const nextStatus = currentStatus === 'pendiente' ? 'preparando' : 'listo';
    try {
      await api.put(`/orders/items/${itemId}/status`, { status: nextStatus }).catch(() => console.log('Simulando update KDS...'));
      
      setOrders(prev => prev.map(order => ({
        ...order,
        items: order.items.map(i => i.id === itemId ? { ...i, status: nextStatus } : i)
      })));
    } catch (err) {
      console.error(err);
    }
  };

  const getElapsedTime = (isoString) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    return Math.floor(diffMs / 60000); 
  };

  const getUrgencyColor = (minutes) => {
    if (minutes > 15) return 'bg-gradient-to-br from-rose-500 to-rose-600 shadow-rose-500/40 ring-rose-500';
    if (minutes > 10) return 'bg-gradient-to-br from-amber-500 to-amber-600 shadow-amber-500/40 ring-amber-500';
    return 'bg-gradient-to-br from-brand-500 to-brand-600 shadow-brand-500/40 ring-brand-500';
  };

  return (
    <div className="h-[75vh] flex flex-col">
      <div className="flex justify-between items-center mb-6 px-2">
        <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
          <ChefHat size={36} className="text-white bg-slate-900 p-2 rounded-xl shadow-lg ring-4 ring-slate-900/10" />
          KDS <span className="text-lg font-bold text-brand-500 tracking-tight">C O C I N A</span>
        </h1>
        <div className="glass px-5 py-2.5 rounded-2xl flex gap-6 text-sm font-bold shadow-sm">
          <span className="flex items-center gap-2 text-slate-600"><span className="w-3 h-3 rounded-full bg-brand-500 shadow-inner"></span> &lt; 10 min</span>
          <span className="flex items-center gap-2 text-slate-600"><span className="w-3 h-3 rounded-full bg-amber-500 shadow-inner"></span> &gt; 10 min</span>
          <span className="flex items-center gap-2 text-rose-600"><span className="w-3 h-3 rounded-full bg-rose-500 shadow-inner animate-pulse ring-4 ring-rose-500/20"></span> URGENTE</span>
        </div>
      </div>

      <div className="flex-1 overflow-x-auto flex gap-6 pb-6 custom-scrollbar px-2">
        {orders.length === 0 ? (
          <div className="m-auto flex flex-col items-center justify-center text-slate-400 p-16 glass rounded-[3rem] opacity-80 shadow-inner">
            <CheckCircle2 size={80} className="text-emerald-400 mb-6 drop-shadow-sm" />
            <p className="text-2xl font-black text-slate-600">¡Cocina al día!</p>
            <p className="text-md mt-2 font-medium">No hay pedidos pendientes en este momento.</p>
          </div>
        ) : (
          orders.map((order, index) => {
            const minutes = getElapsedTime(order.timestamp || order.created_at || new Date().toISOString());
            const activeItems = order.items.filter(i => i.status !== 'listo');
            
            if (activeItems.length === 0) return null; 
            
            return (
              <div key={index} className="shrink-0 w-[22rem] glass rounded-[2.5rem] flex flex-col overflow-hidden shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] border border-white/60 transition-all transform hover:-translate-y-2 group">
                <div className={`p-6 flex justify-between items-center text-white ${getUrgencyColor(minutes)} transition-colors duration-500`}>
                  <div className="flex flex-col">
                    <span className="text-3xl font-black drop-shadow-md tracking-tight">Mesa {order.table_number || order.table_id || 'X'}</span>
                    <span className="text-xs font-bold uppercase tracking-widest opacity-90 mt-1 flex items-center gap-1">
                      Ticket #{order.id}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-black/25 px-4 py-2 rounded-2xl backdrop-blur-md shadow-inner border border-white/10">
                    <Clock size={18} className={minutes > 15 ? "animate-spin-slow" : ""} />
                    <span className="font-black text-xl">{minutes}m</span>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 bg-gradient-to-b from-slate-50 to-white/50 space-y-3 custom-scrollbar">
                  {activeItems.map((item, iIdx) => (
                    <button 
                      key={iIdx}
                      onClick={() => updateItemStatus(order.id, item.id, item.status)}
                      className={`w-full text-left p-5 rounded-[1.5rem] flex flex-col gap-3 transition-all duration-300 shadow-sm border ${
                        item.status === 'preparando' 
                          ? 'bg-amber-50 border-amber-200/60 hover:bg-amber-100 hover:shadow-amber-100/50 hover:-translate-y-1' 
                          : 'bg-white border-slate-200/60 hover:shadow-xl hover:border-brand-200 hover:-translate-y-1'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <span className={`font-bold text-xl leading-tight inline-flex items-start ${item.status === 'preparando' ? 'text-amber-900' : 'text-slate-800'}`}>
                          <span className="bg-slate-800 text-white rounded-xl px-3 py-1 text-sm mr-3 font-black shadow-inner shadow-black/50 border border-slate-700">{item.quantity}</span>
                          <span className="mt-0.5">{item.product_name}</span>
                        </span>
                      </div>
                      
                      {item.notes && (
                        <div className="flex items-start gap-2 text-rose-700 bg-rose-50 px-3 py-2 rounded-xl text-sm font-bold border border-rose-100/80 shadow-inner">
                          <AlertCircle size={18} className="mt-0.5 shrink-0" />
                          <span className="leading-snug">{item.notes}</span>
                        </div>
                      )}
                      
                      <div className="flex justify-end mt-1">
                        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${
                          item.status === 'preparando' 
                            ? 'bg-amber-100/80 text-amber-800 border-amber-200 shadow-inner' 
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}>
                          {item.status === 'preparando' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>}
                          {item.status}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default KDS;
