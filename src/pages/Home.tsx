import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DEFAULT_PACKAGES } from '../constants';
import { X, ArrowRight, User, ShoppingCart, Zap, MessageCircle, AlertCircle, Volume2, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DiamondPackage } from '../types';
import { db } from '../lib/firebase';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';

export default function Home() {
  const [showNotice, setShowNotice] = useState(true);
  const [latestOrders, setLatestOrders] = useState<any[]>([]);
  const [lastUpdated, setLastUpdated] = useState<string>('Just now');

  useEffect(() => {
    const q = query(
      collection(db, 'orders'),
      where('status', '==', 'completed'),
      orderBy('updatedAt', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setLatestOrders(orders);
      setLastUpdated('Just now');
    }, (error) => {
      console.error("Error fetching latest orders:", error);
    });

    return () => unsubscribe();
  }, []);

  // Update "last updated" time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setLastUpdated('Updated recently');
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const categoryGroups = [
    {
      title: "Special Offers",
      items: [
        { id: 'free-fire-like', name: 'Free Fire Like', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=200&auto=format&fit=crop', category: 'special' },
        { id: 'weekly-offer', name: 'Weekly Offer', image: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?q=80&w=200&auto=format&fit=crop', category: 'weekly-offer' },
      ]
    },
    {
      title: "Free Fire",
      items: [
        { id: 'diamonds', name: 'Free Fire TopUp Bd', image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=200&auto=format&fit=crop', category: 'diamonds' },
        { id: 'unipin-bd', name: 'Unipin Voucher BD', image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=200&auto=format&fit=crop', category: 'unipin' },
        { id: 'weekly-lite', name: 'Weekly Lite (BD Server)', image: 'https://images.unsplash.com/photo-1551103782-8ab07afd45c1?q=80&w=200&auto=format&fit=crop', category: 'special' },
        { id: 'membership', name: 'Weekly/Monthly Offer', image: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?q=80&w=200&auto=format&fit=crop', category: 'membership' },
        { id: 'evo-access', name: 'Evo Access (BD Server)', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=200&auto=format&fit=crop', category: 'special' },
        { id: 'indonesia-uid', name: 'Indonesia Server [UID]', image: 'https://images.unsplash.com/photo-1611996575749-79a3a250f948?q=80&w=200&auto=format&fit=crop', category: 'special' },
        { id: 'level-up', name: 'LEVEL UP PASS', image: 'https://images.unsplash.com/photo-1580234811497-9bd7fd3f563b?q=80&w=200&auto=format&fit=crop', category: 'level-up' },
      ]
    }
  ];

  return (
    <div className="pt-16 bg-slate-50 min-h-screen">
      {/* Notice Banner */}
      <AnimatePresence>
        {showNotice && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-primary-green text-white overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-start gap-3 relative">
              <div className="shrink-0 mt-1">
                <Volume2 size={18} className="animate-pulse" />
              </div>
              <div className="flex-1">
                 <h4 className="text-[10px] uppercase font-black tracking-widest mb-1 font-display">Administrative Notice:</h4>
                 <p className="text-[11px] leading-relaxed font-medium opacity-90">
                   ১৮ বছরের নিচে কেউ অর্ডার করবেন না।। এবং বাবা/মা বা ফ্যামিলির টাকা চুরি করে অর্ডার করলে তার বিরুদ্ধে আইনগত ব্যবস্থা নেওয়া হবে।
                 </p>
              </div>
              <button 
                onClick={() => setShowNotice(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors shrink-0"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Container */}
      <section className="px-4 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="aspect-[21/9] w-full rounded-2xl overflow-hidden relative shadow-md group">
            <img 
              src="https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1200" 
              alt="Promo Banner"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex flex-col justify-center px-10">
               <div className="bg-primary-red text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded w-fit mb-4">
                 Official Store
               </div>
               <h2 className="text-3xl md:text-5xl font-black text-white italic uppercase tracking-tighter leading-none mb-4">
                 TRIPLE <br/> TOP-UP
               </h2>
            </div>
          </div>
        </div>
      </section>

      {/* Category Groups */}
      <div className="max-w-4xl mx-auto px-4 pb-20 mt-4">
        {categoryGroups.map((group, gIdx) => (
          <section key={gIdx} className="mb-12">
             <h2 className="text-2xl md:text-3xl font-display font-black text-slate-800 text-center uppercase tracking-tightest mb-8 italic">
               {group.title.split(' ').map((word, i) => (
                 <span key={i} className={i % 2 !== 0 ? 'text-primary-green' : ''}>{word} </span>
               ))}
             </h2>
             
             <div className="grid grid-cols-2 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-3 gap-6 sm:gap-8">
                {group.items.map((item) => (
                  <Link 
                    key={item.id} 
                    to={`/game/${item.category}`}
                    className="flex flex-col items-center group mb-4"
                  >
                    <div className="w-full aspect-square rounded-2xl overflow-hidden border border-slate-200 shadow-sm transition-all group-hover:shadow-md group-hover:scale-[1.02] relative mb-4">
                       <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                       />
                       <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-black text-slate-700 uppercase tracking-tight text-center leading-tight transition-colors group-hover:text-primary-green px-2">
                      {item.name}
                    </h3>
                  </Link>
                ))}
             </div>
          </section>
        ))}

        {/* Latest Orders in Home */}
        <div className="mt-12 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
           <div className="p-4 border-b border-slate-100 flex flex-col items-center">
              <h2 className="text-base font-black uppercase tracking-tight text-slate-800">Latest Orders</h2>
              <div className="text-[9px] uppercase font-bold text-slate-400 mt-1 flex items-center gap-2">
                 সর্বশেষ আপডেট করা হয়েছে <span className="text-primary-green">{lastUpdated}</span>
              </div>
           </div>
           
           <div className="divide-y divide-slate-100 min-h-[100px]">
             <AnimatePresence mode="popLayout">
              {latestOrders.length > 0 ? (
                 latestOrders.map((order) => (
                   <motion.div
                     key={order.id}
                     initial={{ opacity: 0, x: -20 }}
                     animate={{ opacity: 1, x: 0 }}
                     exit={{ opacity: 0, scale: 0.95 }}
                     layout
                   >
                     <OrderListItem 
                      name={order.userDisplayName || 'Anonymous'} 
                      package={order.packageName} 
                      amount={order.amount} 
                      status="Completed" 
                      initial={(order.userDisplayName || 'A')[0]} 
                    />
                   </motion.div>
                 ))
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                  No recent completed orders
                </div>
              )}
             </AnimatePresence>
           </div>
        </div>
      </div>
    </div>
  );
}

function OrderListItem({ name, package: pkgName, amount, status, initial }: { name: string, package: string, amount: string, status: string, initial: string }) {
  return (
    <div className="p-4 flex items-center justify-between group hover:bg-slate-50 transition-all">
       <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold overflow-hidden">
            <span className="text-sm font-black uppercase">{initial}</span>
          </div>
          <div>
            <div className="text-xs font-bold text-slate-800">{name}</div>
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{pkgName} - ৳{amount}</div>
          </div>
       </div>
       <div className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-sm ${status === 'Completed' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
          {status}
       </div>
    </div>
  );
}

