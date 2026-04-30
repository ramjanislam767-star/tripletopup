import React, { useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, orderBy, getDocs, doc, updateDoc, serverTimestamp, Timestamp, where, addDoc, limit, onSnapshot } from 'firebase/firestore';
import { Order } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, ShoppingBag, Users, CheckCircle, Clock, XCircle, Search, Filter, MoreHorizontal, Check, RefreshCw, MessageCircle, Send, User } from 'lucide-react';

interface ChatSession {
  userId: string;
  lastMessage: string;
  timestamp: string;
}

export default function AdminDashboard() {
  const [view, setView] = useState<'orders' | 'chats'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Chat state
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [replyMessage, setReplyMessage] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    const path = 'orders';
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const fetchedOrders = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
        updatedAt: (doc.data().updatedAt as Timestamp)?.toDate().toISOString() || new Date().toISOString(),
      })) as Order[];
      setOrders(fetchedOrders);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setLoading(false);
    }
  };

  const fetchChats = async () => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(100));
    try {
      const querySnapshot = await getDocs(q);
      const msgs = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      const sessionsMap = new Map();
      msgs.forEach((m: any) => {
        const userId = m.senderId === 'admin' ? m.receiverId : m.senderId;
        if (!sessionsMap.has(userId)) {
          sessionsMap.set(userId, {
            userId,
            lastMessage: m.text,
            timestamp: m.createdAt && (m.createdAt as Timestamp).toDate ? (m.createdAt as Timestamp).toDate().toISOString() : new Date().toISOString()
          });
        }
      });
      setChats(Array.from(sessionsMap.values()));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchChats();
  }, []);

  useEffect(() => {
    if (selectedChat) {
      const q = query(
        collection(db, 'messages'),
        where('senderId', 'in', [selectedChat, 'admin']),
        where('receiverId', 'in', [selectedChat, 'admin']),
        orderBy('createdAt', 'asc')
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setChatMessages(snapshot.docs.map(doc => ({
          ...doc.data(),
          id: doc.id
        })));
      });
      return () => unsubscribe();
    }
  }, [selectedChat]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedChat) return;

    try {
      await addDoc(collection(db, 'messages'), {
        senderId: 'admin',
        receiverId: selectedChat,
        text: replyMessage.trim(),
        createdAt: serverTimestamp(),
        isAdmin: true
      });
      setReplyMessage('');
    } catch (error) {
      console.error(error);
    }
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus as any } : o));
    } catch (error) {
      console.error("Update error:", error);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesStatus = filterStatus === 'all' || o.status === filterStatus;
    const matchesRegion = filterRegion === 'all' || o.region === filterRegion;
    const matchesSearch = o.ffUid.includes(searchQuery) || o.id.includes(searchQuery) || o.packageName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesRegion && matchesSearch;
  });

  const stats = {
    total: orders.length,
    waiting: orders.filter(o => o.status === 'waiting_verification').length,
    completed: orders.filter(o => o.status === 'completed').length,
    revenue: orders.filter(o => o.status === 'completed').reduce((acc, o) => acc + o.amount, 0),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
           <h1 className="text-4xl md:text-5xl font-display font-black uppercase tracking-tightest mb-4">Admin <span className="text-neon-gold text-glow-gold">Control</span></h1>
           <div className="flex items-center gap-2">
             <button 
               onClick={() => setView('orders')}
               className={`px-6 py-2 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all border ${view === 'orders' ? 'bg-neon-cyan text-black border-neon-cyan neon-shadow-cyan shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'bg-transparent text-white/40 border-white/10 hover:border-white/30'}`}
             >
               Manage Orders
             </button>
             <button 
               onClick={() => setView('chats')}
               className={`px-6 py-2 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all border ${view === 'chats' ? 'bg-neon-cyan text-black border-neon-cyan neon-shadow-cyan shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'bg-transparent text-white/40 border-white/10 hover:border-white/30'}`}
             >
               Support Chats
             </button>
           </div>
        </div>
        <button 
          onClick={() => { fetchOrders(); fetchChats(); }}
          className="flex items-center gap-2 px-6 py-3 glass-card rounded-xl border-white/5 hover:border-neon-cyan transition-all text-xs font-bold uppercase tracking-widest"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Sync Data
        </button>
      </div>

      <AnimatePresence mode="wait">
        {view === 'orders' ? (
          <motion.div
            key="orders"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
              <AdminStatCard label="Live Orders" value={stats.total.toString()} icon={<ShoppingBag className="text-neon-cyan" />} />
              <AdminStatCard label="Wait verification" value={stats.waiting.toString()} icon={<Clock className="text-neon-gold" />} />
              <AdminStatCard label="Processed" value={stats.completed.toString()} icon={<CheckCircle className="text-green-500" />} />
              <AdminStatCard label="Total Income" value={`৳ ${stats.revenue.toLocaleString()}`} icon={<LayoutDashboard className="text-neon-cyan" />} />
            </div>

            <div className="glass-card rounded-3xl border-white/10 overflow-hidden">
              {/* Table Controls */}
              <div className="p-8 border-b border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-6 bg-white/5">
                 <div className="flex flex-wrap items-center gap-4">
                    <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
                      {['all', 'waiting_verification', 'completed', 'cancelled'].map((s) => (
                        <button 
                          key={s}
                          onClick={() => setFilterStatus(s)}
                          className={`px-4 py-2 rounded-lg text-[10px] uppercase font-black tracking-widest transition-all ${filterStatus === s ? 'bg-neon-cyan text-black' : 'bg-transparent text-white/40 hover:text-white'}`}
                        >
                          {s.replace('_', ' ')}
                        </button>
                      ))}
                    </div>

                    <select 
                      value={filterRegion}
                      onChange={(e) => setFilterRegion(e.target.value)}
                      className="bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-[10px] uppercase font-black tracking-widest outline-none focus:border-neon-cyan text-white/60"
                    >
                      <option value="all">All Regions</option>
                      <option value="bd">BD Server</option>
                      <option value="sg">SG Server</option>
                      <option value="global">Global</option>
                    </select>
                 </div>

                 <div className="relative">
                    <input 
                      type="text" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search UID or Package..."
                      className="bg-cyber-black border border-white/10 rounded-xl px-12 py-3 text-sm focus:border-neon-cyan outline-none transition-all w-full xl:w-80"
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                 </div>
              </div>

              {/* Orders Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/[0.02]">
                      <th className="px-8 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-white/40">Order Detils</th>
                      <th className="px-8 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-white/40">UID / Region</th>
                      <th className="px-8 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-white/40">Payment Info</th>
                      <th className="px-8 py-5 text-[10px] uppercase font-black tracking-[0.2em] text-white/40 text-right">Status & Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    <AnimatePresence>
                      {filteredOrders.map((order) => (
                        <motion.tr 
                          key={order.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="hover:bg-white/[0.03] transition-colors group"
                        >
                          <td className="px-8 py-6">
                            <div className="font-bold text-sm mb-1">{order.packageName}</div>
                            <div className="text-[10px] text-white/40 font-mono">ID: {order.id.slice(0, 10)}...</div>
                            <div className="text-[10px] text-white/20 mt-1 uppercase tracking-widest">{new Date(order.createdAt).toLocaleString()}</div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="text-neon-cyan font-mono font-bold tracking-widest mb-1 text-base">{order.ffUid}</div>
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] px-2 py-0.5 bg-neon-cyan/10 text-neon-cyan rounded uppercase font-black tracking-tighter border border-neon-cyan/20">{order.region}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                             <div className="font-black text-neon-gold mb-1 text-lg">৳ {order.amount}</div>
                             <div className="flex flex-col gap-1">
                               <div className="text-[10px] uppercase tracking-widest font-bold opacity-60 text-white/40">{order.paymentMethod}</div>
                               {order.transactionId && (
                                 <div className="text-[9px] font-mono text-cyan-400 bg-cyan-400/5 px-2 py-0.5 rounded border border-cyan-400/20 w-fit">
                                   {order.transactionId}
                                 </div>
                               )}
                             </div>
                          </td>
                          <td className="px-8 py-6 text-right">
                             <div className="flex flex-col items-end gap-3">
                               <StatusBadge status={order.status} />
                               <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                 {order.status !== 'completed' && (
                                   <button 
                                     onClick={() => updateStatus(order.id, 'completed')}
                                     disabled={updatingId === order.id}
                                     className="px-3 py-1.5 bg-green-500/10 text-green-500 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 hover:bg-green-500 hover:text-black transition-all border border-green-500/20"
                                   >
                                      <Check size={12} /> Confirm
                                   </button>
                                 )}
                                 {order.status !== 'cancelled' && (
                                   <button 
                                     onClick={() => updateStatus(order.id, 'cancelled')}
                                     disabled={updatingId === order.id}
                                     className="px-3 py-1.5 bg-red-500/10 text-red-500 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1 hover:bg-red-500 hover:text-black transition-all border border-red-500/20"
                                   >
                                      <XCircle size={12} /> Deny
                                   </button>
                                 )}
                               </div>
                             </div>
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="chats"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]"
          >
            {/* Chat List */}
            <div className="lg:col-span-1 glass-card rounded-3xl border-white/10 overflow-hidden flex flex-col">
              <div className="p-6 border-b border-white/10 bg-white/5 font-black uppercase text-[10px] tracking-widest text-white/60">Live Inquiries</div>
              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {chats.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-white/10 text-center p-8">
                    <MessageCircle size={48} className="mb-4" />
                    <div className="text-[10px] font-black uppercase">No active conversations</div>
                  </div>
                ) : (
                  chats.map((chat) => (
                    <button
                      key={chat.userId}
                      onClick={() => setSelectedChat(chat.userId)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all ${selectedChat === chat.userId ? 'bg-neon-cyan/10 border-neon-cyan font-bold text-white shadow-[0_0_15px_rgba(34,211,238,0.1)]' : 'border-white/5 hover:border-white/20 text-white/60'}`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-neon-cyan border border-white/10">
                          <User size={14} />
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <div className="text-[10px] uppercase font-black truncate">{chat.userId}</div>
                          <div className="text-[8px] text-white/30">{new Date(chat.timestamp).toLocaleTimeString()}</div>
                        </div>
                      </div>
                      <div className="text-[10px] line-clamp-1 opacity-50 italic">{chat.lastMessage}</div>
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="lg:col-span-2 glass-card rounded-3xl border-white/10 overflow-hidden flex flex-col">
              {selectedChat ? (
                <>
                  <div className="p-6 border-b border-white/10 bg-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-neon-cyan/10 flex items-center justify-center text-neon-cyan border border-neon-cyan/20">
                         <User size={20} />
                      </div>
                      <div>
                        <div className="text-[10px] font-black uppercase tracking-widest text-white/60">Responding to User</div>
                        <div className="text-[10px] text-neon-cyan font-mono">{selectedChat}</div>
                      </div>
                    </div>
                    <button onClick={() => setSelectedChat(null)} className="text-white/20 hover:text-white transition-colors">
                      <XCircle size={20} />
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-black/10">
                    {chatMessages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.senderId === 'admin' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 px-4 rounded-2xl text-[12px] leading-relaxed relative ${msg.senderId === 'admin' ? 'bg-neon-cyan text-black font-semibold shadow-[0_0_15px_rgba(34,211,238,0.2)]' : 'bg-white/5 border border-white/10 text-white'}`}>
                          {msg.text}
                          <div className={`text-[8px] mt-1 opacity-40 block ${msg.senderId === 'admin' ? 'text-black' : 'text-white'}`}>
                            {msg.createdAt && new Date((msg.createdAt as any).toDate ? (msg.createdAt as any).toDate() : msg.createdAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendReply} className="p-6 border-t border-white/10 bg-black/40 flex gap-4">
                    <input 
                      type="text" 
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder="Type your official reply..."
                      className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs outline-none focus:border-neon-cyan transition-all placeholder:text-white/20"
                    />
                    <button 
                      type="submit"
                      disabled={!replyMessage.trim()}
                      className="w-16 h-16 bg-neon-cyan text-black rounded-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-neon disabled:opacity-50"
                    >
                      <Send size={24} />
                    </button>
                  </form>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-white/5 text-center px-12">
                  <MessageCircle size={100} className="mb-6 opacity-10 animate-pulse text-neon-cyan" />
                  <h3 className="text-2xl font-black uppercase tracking-tightest text-white/20 mb-2">Support Portal</h3>
                  <p className="text-[10px] uppercase font-bold tracking-[0.2em] max-w-xs leading-relaxed text-white/20">Select a conversation from the sidebar to manage customer support requests.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AdminStatCard({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="glass-card p-8 rounded-2xl border-white/5 flex items-center justify-between group hover:border-white/20 transition-all cursor-default relative overflow-hidden">
       <div className="absolute top-0 right-0 w-32 h-32 bg-neon-cyan/5 blur-3xl -mr-16 -mt-16 group-hover:bg-neon-cyan/10 transition-all" />
       <div className="relative z-10">
          <div className="text-[10px] uppercase tracking-[0.2em] font-black text-white/40 mb-2">{label}</div>
          <div className="text-3xl font-display font-black tracking-tighter text-white">{value}</div>
       </div>
       <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:neon-shadow-cyan transition-all relative z-10">
         {icon}
       </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles = {
    pending: 'bg-white/5 text-white/30 border-white/5',
    waiting_verification: 'bg-neon-gold/10 text-neon-gold border-neon-gold/20 shadow-[0_0_10px_rgba(251,191,36,0.1)]',
    completed: 'bg-green-500/20 text-green-500 border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.1)]',
    cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
  };

  return (
    <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border inline-flex items-center gap-2 ${styles[status as keyof typeof styles]}`}>
      {(status === 'pending' || status === 'waiting_verification') && <Clock size={12} className="animate-pulse" />}
      {status === 'completed' && <CheckCircle size={12} />}
      {status === 'cancelled' && <XCircle size={12} />}
      {status.replace('_', ' ')}
    </div>
  );
}
