import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { DEFAULT_PACKAGES } from '../constants';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Loader2, Smartphone, ShieldCheck, Copy, Clock, AlertCircle, Wallet, Zap, ArrowRight, User } from 'lucide-react';

const PAYMENT_METHODS = [
  { id: 'wallet', name: 'Wallet Pay', icon: <Wallet size={20} />, color: 'bg-primary-green', description: 'Pay from your account balance' },
  { id: 'instant', name: 'Mobile Banking', icon: <Smartphone size={20} />, color: 'bg-[#0051B5]', description: 'Pay with Nagad, bKash, etc', isInstant: true },
];

const INSTANT_GATEWAYS = [
  { id: 'bkash', name: 'bKash', logo: 'https://www.logo.wine/a/logo/BKash/BKash-Icon-Logo.wine.svg', color: 'bg-[#D12053]', number: '01400167310' },
  { id: 'nagad', name: 'Nagad', logo: 'https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png', color: 'bg-[#F7941D]', number: '01400167310' },
];

export default function Checkout() {
  const { packageId } = useParams();
  const navigate = useNavigate();
  
  const [selectedPkgId, setSelectedPkgId] = useState(packageId || DEFAULT_PACKAGES[0].id);
  const pkg = DEFAULT_PACKAGES.find(p => p.id === selectedPkgId) || DEFAULT_PACKAGES[0];

  const [ffUid, setFfUid] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('instant');
  const [instantGateway, setInstantGateway] = useState('bkash');
  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
  const [trxId, setTrxId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (packageId) setSelectedPkgId(packageId);
  }, [packageId]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (auth.currentUser) {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
        if (userDoc.exists()) {
          setUserProfile(userDoc.data());
        }
      }
    };
    fetchProfile();
  }, []);

  const handleSubmit = async () => {
    if (!ffUid) {
      setError("Please enter your Player ID.");
      return;
    }

    if (paymentMethod === 'wallet' && (userProfile?.walletBalance || 0) < pkg.priceBDT) {
      setError("Insufficient balance in your wallet. Please add money first.");
      return;
    }

    setLoading(true);
    setError(null);

    const user = auth.currentUser;
    if (user) {
      const orderData = {
        userId: user.uid,
        userDisplayName: userProfile?.displayName || 'User',
        ffUid: ffUid,
        packageId: pkg.id,
        packageName: pkg.name,
        amount: pkg.priceBDT,
        status: 'pending',
        paymentMethod: paymentMethod,
        instantGateway: paymentMethod === 'instant' ? instantGateway : null,
        transactionId: '', 
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        const orderRef = await addDoc(collection(db, 'orders'), orderData);
        setCurrentOrderId(orderRef.id);
        
        if (paymentMethod === 'wallet') {
           // Handle wallet payment
           const userRef = doc(db, 'users', user.uid);
           await updateDoc(userRef, {
             walletBalance: (userProfile.walletBalance || 0) - pkg.priceBDT,
             totalSpent: (userProfile.totalSpent || 0) + pkg.priceBDT,
             totalOrders: (userProfile.totalOrders || 0) + 1,
             updatedAt: serverTimestamp()
           });
           
           await updateDoc(orderRef, {
             status: 'completed',
             transactionId: `WALLET-${orderRef.id.substring(0, 8).toUpperCase()}`,
             updatedAt: serverTimestamp()
           });
           
           navigate('/dashboard?success=true');
        } else {
          setOrderComplete(true);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'orders');
      } finally {
        setLoading(false);
      }
    } else {
      navigate('/login');
    }
  };

  const handleManualTrxSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trxId || !currentOrderId) return;

    setLoading(true);
    try {
      const orderRef = doc(db, 'orders', currentOrderId);
      await updateDoc(orderRef, {
        transactionId: trxId,
        updatedAt: serverTimestamp(),
        status: 'waiting_verification'
      });
      navigate('/dashboard');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${currentOrderId}`);
    } finally {
      setLoading(false);
    }
  };

  if (orderComplete && currentOrderId) {
    const gateway = INSTANT_GATEWAYS.find(g => g.id === instantGateway) || INSTANT_GATEWAYS[0];
    
    if (instantGateway === 'nagad') {
       return (
         <div className="min-h-screen bg-[#f1f2f6] pt-12 pb-20 px-4">
           <div className="max-w-[400px] mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
              {/* Header */}
              <div className="p-6 flex flex-col items-center border-b border-slate-50">
                 <div className="flex items-center gap-2 mb-4">
                    <img src="https://download.logo.wine/logo/Nagad/Nagad-Logo.wine.png" alt="Nagad" className="h-10 object-contain" />
                    <span className="text-[#ED1C24] font-black text-xl">নগদ</span>
                 </div>
                 
                 <div className="w-full bg-slate-50 rounded-xl p-4 flex items-center gap-3 border border-slate-100 mb-4">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 overflow-hidden">
                       <img src="/logo.png" alt="BD" className="w-6 h-6 object-contain" onError={(e) => (e.currentTarget.src = 'https://ui-avatars.com/api/?name=BD&background=random')} />
                    </div>
                    <span className="font-bold text-slate-700">Triple Top-Up</span>
                 </div>

                 <div className="w-full bg-slate-50 rounded-xl p-4 flex items-center justify-center border border-slate-100">
                    <span className="text-2xl font-black text-slate-800">৳ {pkg.priceBDT}</span>
                 </div>
              </div>

              {/* Instructions Box */}
              <div className="bg-[#ED1C24] p-6">
                 <h3 className="text-white text-center font-bold text-sm mb-4 uppercase tracking-tighter">ট্রানজেকশন আইডি দিন</h3>
                 
                 <form onSubmit={handleManualTrxSubmit} className="space-y-6">
                    <input 
                      type="text"
                      required
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="ট্রানজেকশন আইডি দিন"
                      className="w-full bg-white rounded-md px-4 py-3 outline-none text-slate-800 font-bold placeholder:text-slate-300 shadow-inner"
                    />

                    <ul className="space-y-4 text-[11px] text-white font-medium">
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>*167# ডায়াল করে আপনার Nagad মোবাইল মেনুতে যান অথবা Nagad অ্যাপে যান।</span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>"Send Money" -এ ক্লিক করুন।</span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <div className="flex-1">
                             <p>প্রাপক নম্বর হিসেবে এই নম্বরটি লিখুনঃ <span className="font-black tracking-wider text-yellow-300">{gateway.number}</span></p>
                             <button 
                               type="button"
                               onClick={() => navigator.clipboard.writeText(gateway.number)}
                               className="mt-2 bg-black/20 px-3 py-1 rounded flex items-center gap-2 hover:bg-black/30 transition-all border border-white/20"
                             >
                                <Copy size={12} /> Copy
                             </button>
                          </div>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>টাকার পরিমাণঃ <span className="font-black text-yellow-300">{pkg.priceBDT}</span></span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>নিশ্চিত করতে এখন আপনার Nagad মোবাইল মেনু পিন লিখুন।</span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>সবকিছু ঠিক থাকলে, আপনি Nagad থেকে একটি নিশ্চিতকরণ বার্তা পাবেন।</span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>এখন উপরের বক্সে আপনার Transaction ID দিন এবং নিচের VERIFY বাটনে ক্লিক করুন।</span>
                       </li>
                    </ul>

                    <button 
                      type="submit"
                      disabled={loading || !trxId}
                      className="w-full py-3 bg-[#ED1C24] border-2 border-white text-white rounded-md font-black uppercase tracking-widest hover:bg-white hover:text-[#ED1C24] transition-all disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="animate-spin mx-auto" /> : 'VERIFY'}
                    </button>
                 </form>
              </div>
           </div>
         </div>
       );
    }

    if (instantGateway === 'bkash') {
       return (
         <div className="min-h-screen bg-[#f1f2f6] pt-12 pb-20 px-4">
           <div className="max-w-[400px] mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
              {/* Header */}
              <div className="p-6 flex flex-col items-center border-b border-slate-50">
                 <div className="flex items-center gap-2 mb-4">
                    <img src="https://www.logo.wine/a/logo/BKash/BKash-Icon-Logo.wine.svg" alt="bKash" className="h-10 object-contain" />
                    <span className="text-[#D12053] font-black text-xl italic">bKash</span>
                 </div>
                 
                 <div className="w-full bg-slate-50 rounded-xl p-4 flex items-center gap-3 border border-slate-100 mb-4">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-slate-200 overflow-hidden">
                       <img src="/logo.png" alt="BD" className="w-6 h-6 object-contain" onError={(e) => (e.currentTarget.src = 'https://ui-avatars.com/api/?name=BD&background=random')} />
                    </div>
                    <span className="font-bold text-slate-700">Triple Top-Up</span>
                 </div>

                 <div className="w-full bg-slate-50 rounded-xl p-4 flex items-center justify-center border border-slate-100">
                    <span className="text-2xl font-black text-slate-800">৳ {pkg.priceBDT}</span>
                 </div>
              </div>

              {/* Instructions Box */}
              <div className="bg-[#D12053] p-6 text-white">
                 <h3 className="text-center font-bold text-sm mb-4 uppercase tracking-tighter">Enter Transaction ID</h3>
                 
                 <form onSubmit={handleManualTrxSubmit} className="space-y-6">
                    <input 
                      type="text"
                      required
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder="Transaction ID (TrxID)"
                      className="w-full bg-white rounded-md px-4 py-3 outline-none text-slate-800 font-bold placeholder:text-slate-300 shadow-inner"
                    />

                    <ul className="space-y-4 text-[11px] font-medium">
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>*247# ডায়াল করে আপনার bKash মোবাইল মেনুতে যান অথবা bKash অ্যাপে যান।</span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>"Send Money" -এ ক্লিক করুন।</span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <div className="flex-1">
                             <p>প্রাপক নম্বর হিসেবে এই নম্বরটি লিখুনঃ <span className="font-black tracking-wider text-yellow-300">{gateway.number}</span></p>
                             <button 
                               type="button"
                               onClick={() => navigator.clipboard.writeText(gateway.number)}
                               className="mt-2 bg-black/20 px-3 py-1 rounded flex items-center gap-2 hover:bg-black/30 transition-all border border-white/20"
                             >
                                <Copy size={12} /> Copy
                             </button>
                          </div>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>টাকার পরিমাণঃ <span className="font-black text-yellow-300">{pkg.priceBDT}</span></span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>নিশ্চিত করতে এখন আপনার bKash মোবাইল মেনু পিন লিখুন।</span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>সবকিছু ঠিক থাকলে, আপনি bKash থেকে একটি নিশ্চিতকরণ বার্তা পাবেন।</span>
                       </li>
                       <li className="flex gap-2">
                          <span className="shrink-0">•</span>
                          <span>এখন উপরের বক্সে আপনার Transaction ID দিন এবং নিচের VERIFY বাটনে ক্লিক করুন।</span>
                       </li>
                    </ul>

                    <button 
                      type="submit"
                      disabled={loading || !trxId}
                      className="w-full py-3 bg-[#D12053] border-2 border-white text-white rounded-md font-black uppercase tracking-widest hover:bg-white hover:text-[#D12053] transition-all disabled:opacity-50"
                    >
                      {loading ? <Loader2 className="animate-spin mx-auto" /> : 'VERIFY'}
                    </button>
                 </form>
              </div>
           </div>
         </div>
       );
    }

    return (
      <div className="max-w-md mx-auto px-4 pt-32 pb-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#ED1153] text-white rounded-3xl overflow-hidden shadow-2xl"
        >
          <div className="p-8 text-center border-b border-white/10">
             <div className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70 mb-4">Payment Verification</div>
             <img src="https://www.logo.wine/a/logo/BKash/BKash-Icon-Logo.wine.svg" alt="bKash" className="w-16 h-16 mx-auto brightness-0 invert" />
             <h2 className="text-2xl font-black italic uppercase mt-4 tracking-tighter">Instant Payment</h2>
          </div>

          <div className="p-8 space-y-6">
             <div className="bg-white/10 rounded-2xl p-5 border border-white/10">
                <div className="flex justify-between items-center mb-4">
                   <div className="text-[10px] font-black uppercase tracking-widest opacity-60">Send Money to:</div>
                   <button 
                     type="button"
                     onClick={() => navigator.clipboard.writeText(gateway.number)}
                     className="text-[10px] font-black uppercase bg-white/20 px-3 py-1 rounded-full hover:bg-white/30 transition-all"
                   >
                     Copy Number
                   </button>
                </div>
                <div className="text-2xl font-mono font-black tracking-widest text-center">{gateway.number}</div>
                <div className="text-center text-[10px] font-bold opacity-60 mt-2 uppercase tracking-widest">({gateway.name} Personal)</div>
             </div>

             <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                   <span className="opacity-60 font-bold uppercase text-[10px] tracking-widest">Amount to Send</span>
                   <span className="text-xl font-black">৳ {pkg.priceBDT}</span>
                </div>
                
                <form onSubmit={handleManualTrxSubmit} className="space-y-4">
                   <div>
                     <label className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2 block">Enter Transaction ID (TrxID)</label>
                     <input 
                       type="text"
                       required
                       value={trxId}
                       onChange={(e) => setTrxId(e.target.value)}
                       placeholder="Ex: 8X384DKS"
                       className="w-full bg-white/20 border border-white/20 rounded-xl px-5 py-4 outline-none focus:bg-white/30 transition-all font-mono text-lg text-white placeholder:text-white/30"
                     />
                   </div>
                   <button 
                     type="submit"
                     disabled={loading || !trxId}
                     className="w-full py-4 bg-white text-[#ED1153] rounded-xl font-black uppercase tracking-widest shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                   >
                     {loading ? <Loader2 className="animate-spin" /> : 'Verify Payment'}
                   </button>
                </form>
             </div>

             <div className="text-[9px] font-medium leading-relaxed opacity-60 text-center uppercase tracking-widest pt-4">
                By clicking verify, you confirm that you have sent the exact amount mentioned above.
             </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 pt-24 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Checkout Area */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Step 1: Select Recharge */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-primary-green flex items-center justify-center text-white font-black text-xs">1</div>
               <h2 className="text-sm font-black uppercase text-slate-700 tracking-tight">Select Recharge</h2>
            </div>
            <div className="p-6">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DEFAULT_PACKAGES.filter(p => p.category === pkg.category).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setSelectedPkgId(p.id)}
                      className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                        selectedPkgId === p.id 
                          ? 'border-primary-green bg-primary-green/5' 
                          : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <span className={`text-xs font-bold ${selectedPkgId === p.id ? 'text-primary-green' : 'text-slate-600'}`}>{p.name}</span>
                      <span className="text-primary-red font-black text-xs italic">৳{p.priceBDT}</span>
                    </button>
                  ))}
               </div>
            </div>
          </section>

          {/* Step 2: Account Info */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-primary-green flex items-center justify-center text-white font-black text-xs">2</div>
               <h2 className="text-sm font-black uppercase text-slate-700 tracking-tight">Account Info</h2>
            </div>
            <div className="p-6">
               <div className="max-w-md">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Player Id</label>
                 <div className="relative">
                   <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                   <input 
                     type="text" 
                     value={ffUid}
                     onChange={(e) => setFfUid(e.target.value)}
                     placeholder="Enter Player Id"
                     className="w-full bg-slate-50 border border-slate-200 rounded-xl py-4 pl-12 pr-4 focus:bg-white focus:border-primary-green outline-none transition-all font-bold text-slate-700"
                   />
                 </div>
               </div>
            </div>
          </section>

          {/* Step 3: Payment Method */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-primary-green flex items-center justify-center text-white font-black text-xs">3</div>
               <h2 className="text-sm font-black uppercase text-slate-700 tracking-tight">Select one option</h2>
            </div>
            <div className="p-6">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id)}
                      className={`relative flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${
                        paymentMethod === m.id 
                          ? 'border-primary-green bg-primary-green/5' 
                          : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${m.color} shadow-lg shrink-0`}>
                        {m.icon}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-black uppercase tracking-tight text-slate-800">{m.name}</div>
                        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{m.description}</div>
                      </div>
                      {paymentMethod === m.id && (
                        <div className="absolute top-3 right-3 w-4 h-4 bg-primary-green rounded-full flex items-center justify-center text-white">
                           <CheckCircle2 size={10} />
                        </div>
                      )}
                    </button>
                  ))}
               </div>

               {paymentMethod === 'instant' && (
                 <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-8 pt-8 border-t border-slate-100"
                 >
                    <div className="bg-[#0051B5] text-white py-2 px-4 rounded-lg text-center text-xs font-black uppercase tracking-widest mb-6">
                      মোবাইল ব্যাংকিং
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       {INSTANT_GATEWAYS.map(g => (
                         <button
                           key={g.id}
                           onClick={() => setInstantGateway(g.id)}
                           className={`aspect-[4/3] rounded-2xl border-2 p-4 transition-all flex items-center justify-center overflow-hidden bg-white shadow-sm ${
                             instantGateway === g.id ? 'border-[#0051B5] shadow-md scale-[1.02]' : 'border-slate-100 hover:border-slate-200'
                           }`}
                         >
                           <img src={g.logo} alt={g.name} className="w-full h-full object-contain" />
                         </button>
                       ))}
                    </div>
                 </motion.div>
               )}
            </div>
          </section>
        </div>

        {/* Sidebar Order Summary */}
        <div className="lg:col-span-1">
           <div className="sticky top-32 space-y-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm overflow-hidden relative">
                 <div className="absolute top-0 right-0 w-32 h-32 bg-primary-green/5 rounded-bl-full -mr-16 -mt-16" />
                 
                 <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-6">Order Summary</h3>
                 
                 <div className="space-y-4 mb-8">
                    <div className="flex justify-between items-start">
                       <div>
                         <div className="text-sm font-black uppercase text-slate-800 leading-tight">Free Fire</div>
                         <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{pkg.name}</div>
                       </div>
                       <div className="text-xs font-black text-slate-800 italic">৳ {pkg.priceBDT}</div>
                    </div>
                    
                    <div className="flex justify-between items-center py-4 border-y border-slate-50 border-dashed">
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Player ID</span>
                       <span className="text-xs font-black text-primary-green truncate max-w-[120px]">{ffUid || 'Not Entered'}</span>
                    </div>

                    <div className="flex justify-between items-center pt-2">
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Total</span>
                       <span className="text-2xl font-black text-primary-red italic">৳ {pkg.priceBDT}</span>
                    </div>
                 </div>

                 {error && (
                   <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 text-[10px] font-bold rounded-lg flex items-start gap-2">
                      <AlertCircle size={14} className="shrink-0" />
                      {error}
                   </div>
                 )}

                 <button 
                   onClick={handleSubmit}
                   disabled={loading || !ffUid}
                   className="w-full py-4 bg-primary-green text-white rounded-xl font-black uppercase tracking-widest shadow-xl shadow-primary-green/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                 >
                   {loading ? <Loader2 className="animate-spin" /> : <>Complete Order <Zap size={18} /></>}
                 </button>

                 <div className="mt-6 flex items-center justify-center gap-4 opacity-40">
                    <ShieldCheck size={16} />
                    <span className="text-[8px] font-black uppercase tracking-widest">SSL Secure Payment</span>
                 </div>
              </div>

              <div className="bg-primary-green/5 border border-primary-green/10 rounded-2xl p-6 text-center">
                 <div className="flex flex-col items-center gap-2">
                    <Clock size={20} className="text-primary-green" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-green">Fast Delivery</h4>
                    <p className="text-[10px] text-slate-500 font-medium italic">Usually arrives in 2-10 mins after payment verification</p>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
