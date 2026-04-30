import { useEffect, useState } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import { Order, UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useSearchParams } from 'react-router-dom';
import { Package, Clock, CheckCircle2, XCircle, ChevronRight, User as UserIcon, LogOut, ExternalLink, HelpCircle, X, ShieldCheck } from 'lucide-react';

export default function Dashboard({ profile }: { profile: UserProfile | null }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [showSuccessToast, setShowSuccessToast] = useState(searchParams.get('success') === 'true');

  useEffect(() => {
    if (showSuccessToast) {
      const timer = setTimeout(() => {
        setShowSuccessToast(false);
        // Clean URL
        searchParams.delete('success');
        searchParams.delete('orderId');
        setSearchParams(searchParams);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessToast]);
  useEffect(() => {
    async function fetchOrders() {
      if (!auth.currentUser) return;
      
      const path = 'orders';
      try {
        const q = query(
          collection(db, path), 
          where('userId', '==', auth.currentUser.uid),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const fetchedOrders = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: (doc.data().createdAt as Timestamp).toDate().toISOString(),
          updatedAt: (doc.data().updatedAt as Timestamp).toDate().toISOString(),
        })) as Order[];
        setOrders(fetchedOrders);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, path);
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      <AnimatePresence>
        {showSuccessToast && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm"
          >
            <div className="mx-4 p-4 bg-green-500 text-white rounded-xl shadow-[0_0_30px_rgba(34,197,94,0.4)] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={24} />
                <div>
                  <div className="font-black uppercase tracking-tight text-sm">Payment Successful!</div>
                  <div className="text-[10px] opacity-80 uppercase font-bold tracking-widest">Your order is being processed.</div>
                </div>
              </div>
              <button onClick={() => setShowSuccessToast(false)}>
                <X size={20} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Sidebar: Profile */}
        <div className="lg:col-span-1">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm sticky top-32"
          >
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="w-24 h-24 bg-primary-green/10 rounded-full border-2 border-primary-green p-1 transition-transform hover:scale-105">
                  <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center overflow-hidden">
                    <img 
                      src={auth.currentUser?.photoURL || ''} 
                      alt="Avatar" 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${profile?.displayName || 'User'}&background=064e3b&color=fff`;
                      }}
                    />
                  </div>
                </div>
                {profile?.isVerified && (
                  <div className="absolute bottom-0 right-0 bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                    <ShieldCheck size={12} />
                  </div>
                )}
              </div>
              <p className="text-slate-400 font-bold text-[10px] mb-1 uppercase tracking-[0.2em]">Hi, {profile?.displayName}</p>
              <h2 className="text-xl font-display font-black uppercase mb-1 text-primary-green italic tracking-tightest">Available Balance : {profile?.walletBalance || 0} Tk</h2>
              <button 
                onClick={() => auth.signOut()}
                className="mt-6 flex items-center gap-2 text-slate-400 hover:text-red-500 transition-colors uppercase font-black text-[9px] tracking-[0.2em]"
              >
                <LogOut size={12} /> Log Out
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-2 mt-8">
               <DashboardStat label="Support Pin" value={profile?.supportPin || '----'} color="text-primary-green" />
               <DashboardStat label="Weekly Spent" value={`${profile?.weeklySpent || 0} ৳`} color="text-slate-700" />
               <DashboardStat label="Total Spent" value={`${profile?.totalSpent || 0}`} color="text-primary-red" />
               <DashboardStat label="Total Order" value={`${profile?.totalOrders || 0}`} color="text-primary-green" />
            </div>

            <div className="mt-8 p-4 bg-slate-50 border border-slate-100 rounded-xl text-center">
               <div className="flex flex-col items-center gap-2">
                 <ShieldCheck size={24} className="text-blue-500" />
                 <h4 className="font-black text-slate-800 uppercase tracking-tight text-[11px]">Account Verified!</h4>
               </div>
            </div>
          </motion.div>
        </div>

        {/* Main Content: Orders */}
        <div className="lg:col-span-3">
          <div className="flex items-center justify-between mb-10">
            <h1 className="text-3xl font-display font-black uppercase tracking-tightest text-primary-green">Your <span className="text-primary-red">Orders</span></h1>
            <div className="px-4 py-2 glass-card rounded-full border-slate-200 flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-primary-green animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{orders.length} Total Orders</span>
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex justify-center">
              <div className="w-12 h-12 border-4 border-primary-green border-t-transparent rounded-full animate-spin" />
            </div>
          ) : orders.length === 0 ? (
            <div className="glass-card py-20 px-8 rounded-2xl border-dashed border-slate-200 text-center">
                <Package size={64} className="mx-auto mb-6 text-slate-200" />
                <h3 className="text-xl font-bold mb-2 text-slate-400 uppercase">No Orders Found</h3>
                <p className="text-slate-400 mb-8 max-w-xs mx-auto text-sm">You haven't made any diamond top-ups yet. Head over to the packages to start.</p>
                <Link to="/" className="px-8 py-3 bg-primary-green text-white font-bold uppercase tracking-widest text-xs rounded-lg shadow-lg inline-block">Explore Packages</Link>
            </div>
          ) : (
            <div className="space-y-4 text-left">
              {orders.map((order) => (
                <motion.div 
                  key={order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-card p-6 md:p-8 rounded-2xl border-slate-200 hover:border-primary-green/30 transition-all flex flex-col md:flex-row items-center gap-6 md:gap-8"
                >
                  <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center shrink-0 border border-slate-200">
                     <Package size={28} className="text-primary-green" />
                  </div>
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-4 flex-wrap">
                      <h4 className="text-lg font-bold text-slate-800">{order.packageName}</h4>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="flex items-center gap-4 text-[10px] uppercase font-bold tracking-[0.1em] text-slate-400">
                      <span>UID: <span className="font-mono text-primary-red">{order.ffUid}</span></span>
                      <span>•</span>
                      <span className="text-primary-green/60 font-black">{order.region}</span>
                      <span>•</span>
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="text-right md:min-w-[120px]">
                    <div className="text-xs uppercase font-black text-slate-400 mb-1">Amount</div>
                    <div className="text-2xl font-black text-primary-green font-display italic">৳ {order.amount}</div>
                  </div>

                  <div className="hidden md:block text-slate-300">
                    <ChevronRight size={24} />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DashboardStat({ label, value, color }: { label: string, value: string, color: string }) {
  return (
    <div className="bg-white border border-slate-100 p-3 rounded-xl text-center shadow-sm">
       <div className={`text-base font-black ${color} mb-0.5 italic`}>{value}</div>
       <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">{label}</div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    pending: 'bg-neon-gold/10 text-neon-gold border-neon-gold/20',
    completed: 'bg-green-500/10 text-green-500 border-green-500/20',
    cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  return (
    <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border ${styles[status as keyof typeof styles]}`}>
      {status === 'pending' && <Clock size={8} className="inline mr-1" />}
      {status === 'completed' && <CheckCircle2 size={8} className="inline mr-1" />}
      {status === 'cancelled' && <XCircle size={8} className="inline mr-1" />}
      {status}
    </div>
  );
}
