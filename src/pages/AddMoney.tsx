import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wallet, Plus, ArrowRight, Info, Smartphone, CheckCircle, Loader2 } from 'lucide-react';
import { auth, db } from '../lib/firebase';
import { doc, updateDoc, increment, serverTimestamp, addDoc, collection } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

const GATEWAYS = [
  { id: 'bkash', name: 'bKash', logo: 'https://www.logo.wine/a/logo/BKash/BKash-Icon-Logo.wine.svg', color: 'bg-[#D12053]', number: '01400167310' },
  { id: 'nagad', name: 'Nagad', logo: 'https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png', color: 'bg-[#ED1C24]', number: '01400167310' },
];

export default function AddMoney() {
  const [amount, setAmount] = useState('');
  const [selectedGateway, setSelectedGateway] = useState('bkash');
  const [step, setStep] = useState(1);
  const [trxId, setTrxId] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleNext = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) < 10) {
      alert("Please enter a valid amount (minimum 10 Tk)");
      return;
    }
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!trxId) return;
    setLoading(true);
    
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Not logged in");

      // In a real app, this would be verified by the admin
      // For this demo, we'll create a deposit request
      await addDoc(collection(db, 'deposits'), {
        userId: user.uid,
        amount: Number(amount),
        gateway: selectedGateway,
        transactionId: trxId,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      alert("Deposit request submitted! It will be reviewed by admin.");
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 pt-24 pb-20">
      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-lg"
          >
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
               <h1 className="text-base font-black uppercase text-slate-800 tracking-tight">Add Money to Wallet</h1>
               <Wallet className="text-primary-green" size={20} />
            </div>
            
            <div className="p-8 space-y-8">
               <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 block">Select Gateway</label>
                  <div className="grid grid-cols-2 gap-4">
                     {GATEWAYS.map(g => (
                       <button
                         key={g.id}
                         onClick={() => setSelectedGateway(g.id)}
                         className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                           selectedGateway === g.id ? 'border-primary-green bg-primary-green/5' : 'border-slate-100 hover:border-slate-200 bg-white'
                         }`}
                       >
                         <img src={g.logo} alt={g.name} className="h-10 object-contain" />
                         <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{g.name}</span>
                       </button>
                     ))}
                  </div>
               </div>

               <div>
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 block">Amount (Min ৳10)</label>
                 <div className="relative">
                   <input
                     type="number"
                     value={amount}
                     onChange={(e) => setAmount(e.target.value)}
                     placeholder="0.00"
                     className="w-full bg-slate-50 border border-slate-200 rounded-xl py-5 px-6 outline-none focus:bg-white focus:border-primary-green transition-all font-black text-3xl text-slate-800 italic"
                   />
                   <div className="absolute right-6 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300">৳</div>
                 </div>
               </div>
               
               <button
                 onClick={handleNext}
                 disabled={!amount}
                 className="w-full py-5 bg-primary-green text-white rounded-xl font-black uppercase tracking-widest shadow-xl shadow-primary-green/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
               >
                 Next Step <ArrowRight size={20} />
               </button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-lg"
          >
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
               <button onClick={() => setStep(1)} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
                  <ArrowRight size={18} className="rotate-180" />
               </button>
               <h1 className="text-base font-black uppercase text-slate-800 tracking-tight">Payment Details</h1>
            </div>

            <div className="p-8 space-y-6">
               <div className={`${GATEWAYS.find(g => g.id === selectedGateway)?.color || 'bg-slate-800'} text-white p-6 rounded-2xl transition-colors`}>
                  <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">Send Money ({selectedGateway === 'bkash' ? 'bKash' : 'Nagad'} Personal)</div>
                  <div className="text-2xl font-mono font-black tracking-widest mb-4">01400167310</div>
                  <div className="flex justify-between items-center text-sm border-t border-white/10 pt-4">
                     <span className="opacity-60 font-bold uppercase text-[10px] tracking-widest">Amount</span>
                     <span className="text-xl font-black">৳{amount}</span>
                  </div>
               </div>

               <div>
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Transaction ID (TrxID)</label>
                 <input 
                   type="text" 
                   value={trxId}
                   onChange={(e) => setTrxId(e.target.value)}
                   placeholder="Enter TrxID"
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 px-5 outline-none focus:bg-white focus:border-primary-green transition-all font-bold text-slate-700"
                 />
               </div>

               <button
                 onClick={handleSubmit}
                 disabled={!trxId || loading}
                 className="w-full py-5 bg-primary-green text-white rounded-xl font-black uppercase tracking-widest shadow-xl shadow-primary-green/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
               >
                 {loading ? <Loader2 className="animate-spin" /> : <>Confirm Deposit <CheckCircle size={20} /></>}
               </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
