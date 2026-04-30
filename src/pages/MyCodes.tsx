import React from 'react';
import { motion } from 'motion/react';
import { QrCode, Copy, Gift, Clock, ShieldCheck } from 'lucide-react';

export default function MyCodes() {
  const codes = [
    { id: '1', name: 'Free Fire 115 Diamonds', code: 'FF-3849-2938-DKS', date: '2024-03-20', status: 'Active' },
    { id: '2', name: 'Free Fire 25 Diamonds', code: 'FF-9283-1029-XSL', date: '2024-03-15', status: 'Redeemed' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 pt-24 pb-20">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black uppercase text-slate-800 tracking-tight">My Codes & Vouchers</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Your purchased game codes</p>
        </div>
        <div className="w-12 h-12 bg-primary-green/10 rounded-2xl flex items-center justify-center text-primary-green">
           <QrCode size={24} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {codes.map((item, index) => (
          <motion.div 
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-white border rounded-2xl overflow-hidden shadow-sm relative ${item.status === 'Redeemed' ? 'border-slate-100 opacity-60' : 'border-slate-200'}`}
          >
            <div className={`p-4 border-b border-slate-50 flex items-center justify-between ${item.status === 'Redeemed' ? 'bg-slate-50' : 'bg-primary-green/5'}`}>
               <div className="flex items-center gap-3">
                  <Gift size={16} className={item.status === 'Redeemed' ? 'text-slate-400' : 'text-primary-green'} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-700">{item.name}</span>
               </div>
               <span className={`text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${item.status === 'Redeemed' ? 'bg-slate-200 text-slate-500' : 'bg-emerald-500 text-white'}`}>
                  {item.status}
               </span>
            </div>
            
            <div className="p-6">
               <div className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4">Voucher Code</div>
               <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center justify-between group cursor-pointer" onClick={() => navigator.clipboard.writeText(item.code)}>
                  <span className="text-sm font-mono font-black text-slate-800 tracking-widest">{item.code}</span>
                  <Copy size={14} className="text-slate-300 group-hover:text-primary-green transition-colors" />
               </div>
               
               <div className="mt-6 flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-slate-400">
                  <div className="flex items-center gap-1.5">
                     <Clock size={10} /> {item.date}
                  </div>
                  <div className="flex items-center gap-1.5">
                     <ShieldCheck size={10} /> Verified Purchase
                  </div>
               </div>
            </div>

            {item.status === 'Redeemed' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                 <div className="bg-slate-100/80 px-4 py-1.5 border border-slate-200 rounded-lg text-slate-400 font-black uppercase text-[10px] tracking-widest rotate-[-12deg]">Redeemed</div>
              </div>
            )}
          </motion.div>
        ))}

        {codes.length === 0 && (
          <div className="col-span-full py-20 text-center">
             <QrCode size={48} className="mx-auto text-slate-200 mb-4" />
             <h3 className="text-sm font-black uppercase text-slate-400 tracking-widest">No Codes Found</h3>
          </div>
        )}
      </div>
    </div>
  );
}
