/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db } from './lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { UserProfile } from './types';
import { 
  Loader2, Menu, X, User, ShoppingCart, ShieldCheck, 
  Home as HomeIcon, PlusSquare, History, QrCode, 
  UserCircle, Wallet, LogOut, MessageSquare, 
  Headphones, CreditCard, ChevronRight, Smartphone,
  Facebook, Instagram, Youtube, Mail, MessageCircle, Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import Home from './pages/Home';
import Login from './pages/Login';
import Checkout from './pages/Checkout';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Terms from './pages/Terms';
import AddMoney from './pages/AddMoney';
import MyCodes from './pages/MyCodes';
import GameCategory from './pages/GameCategory';

function App() {
  const [user, loading] = useAuthState(auth);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      if (user) {
        setProfileLoading(true);
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          }
        } catch (error) {
          console.error("Error fetching profile:", error);
        } finally {
          setProfileLoading(false);
        }
      } else {
        setProfile(null);
        setProfileLoading(false);
      }
    }
    fetchProfile();
  }, [user]);

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary-green animate-spin" />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen font-sans">
        <Navbar profile={profile} />
        <main className="pb-20 md:pb-0">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
            <Route path="/checkout/:packageId" element={user ? <Checkout /> : <Navigate to="/login" />} />
            <Route path="/game/:categoryId" element={<GameCategory />} />
            <Route path="/dashboard" element={user ? <Dashboard profile={profile} /> : <Navigate to="/login" />} />
            <Route path="/add-money" element={user ? <AddMoney /> : <Navigate to="/login" />} />
            <Route path="/my-codes" element={user ? <MyCodes /> : <Navigate to="/login" />} />
            <Route path="/admin" element={profile?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} />
            <Route path="/terms" element={<Terms />} />
          </Routes>
        </main>
        <BottomNav />
        <Footer />
      </div>
    </Router>
  );
}


function Navbar({ profile }: { profile: UserProfile | null }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <>
      <nav className="fixed w-full h-16 z-50 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-full">
          <div className="flex items-center justify-between h-full">
            <Link to="/" className="flex items-center gap-1">
              <span className="text-primary-red font-black text-2xl tracking-tighter italic">TRIPLE</span>
              <span className="text-primary-green font-black text-2xl tracking-tighter uppercase">TOP-UP</span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-xs font-bold uppercase tracking-widest text-primary-green hover:text-primary-red transition-colors font-display">Home</Link>
              <Link to="/terms" className="text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-primary-green transition-colors font-display">Terms</Link>
              {profile?.role === 'admin' && (
                <Link to="/admin" className="text-xs font-bold uppercase tracking-widest text-primary-red hover:text-red-700 transition-colors font-display">Admin</Link>
              )}
            </div>

            <div className="flex items-center gap-3">
              {profile && (
                <div className="bg-primary-green text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm">
                  <Wallet size={16} />
                  <span className="text-xs font-black uppercase tracking-widest">৳ {profile.walletBalance || 0}</span>
                </div>
              )}
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-400 hover:border-primary-green transition-all"
              >
                {auth.currentUser?.photoURL ? (
                  <img src={auth.currentUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User size={24} />
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isSidebarOpen && (
          <ProfileSidebar 
            isOpen={isSidebarOpen} 
            onClose={() => setIsSidebarOpen(false)} 
            profile={profile} 
          />
        )}
      </AnimatePresence>
    </>
  );
}

function ProfileSidebar({ isOpen, onClose, profile }: { isOpen: boolean, onClose: () => void, profile: UserProfile | null }) {
  if (!profile) return null;

  return (
    <>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/40 z-[60] backdrop-blur-sm"
      />
      <motion.div 
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 right-0 h-full w-[280px] bg-white z-[70] shadow-2xl flex flex-col pt-4"
      >
        <div className="p-6 border-b border-slate-50">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-slate-100 bg-slate-50 flex items-center justify-center shrink-0">
               {auth.currentUser?.photoURL ? (
                 <img src={auth.currentUser.photoURL} alt="Avatar" className="w-full h-full object-cover" />
               ) : (
                 <User size={28} className="text-slate-300" />
               )}
            </div>
            <div className="min-w-0">
               <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight truncate">Hi, {profile.displayName}</h3>
               <p className="text-[10px] font-bold text-slate-400 truncate uppercase tracking-widest">{profile.email}</p>
            </div>
          </div>
          
          <button 
            onClick={() => auth.signOut()}
            className="w-full bg-[#0051B5]/10 text-[#0051B5] py-2 rounded-lg flex items-center justify-center gap-2 font-black uppercase tracking-widest text-[10px] hover:bg-[#0051B5] hover:text-white transition-all transform active:scale-95"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-0.5">
           <SidebarLink to="/dashboard" icon={<UserCircle size={18} />} label="My Account" onClick={onClose} />
           <SidebarLink to="/dashboard" icon={<History size={18} />} label="My Orders" onClick={onClose} />
           <SidebarLink to="/my-codes" icon={<QrCode size={18} />} label="My Codes" onClick={onClose} />
           <SidebarLink to="/dashboard" icon={<CreditCard size={18} />} label="My Transaction" onClick={onClose} />
           <SidebarLink to="/add-money" icon={<PlusSquare size={18} />} label="Add Money" onClick={onClose} />
           {profile.role === 'admin' && (
             <SidebarLink to="/admin" icon={<ShieldCheck size={18} />} label="Admin Panel" onClick={onClose} />
           )}
           <SidebarLink to="#" icon={<MessageSquare size={18} />} label="Contact Us" onClick={onClose} />
        </div>

        <div className="p-6">
          <button className="w-full bg-[#0051B5] text-white py-4 rounded-xl flex items-center justify-center gap-3 font-black uppercase tracking-widest shadow-lg shadow-blue-900/20 hover:scale-[1.02] active:scale-95 transition-all">
             <Headphones size={20} />
             Support
          </button>
        </div>
      </motion.div>
    </>
  );
}

function SidebarLink({ to, icon, label, onClick }: { to: string, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <Link 
      to={to} 
      onClick={onClick}
      className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-primary-green transition-all group"
    >
      <div className="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-primary-green group-hover:bg-white border border-transparent group-hover:border-slate-100 shadow-sm transition-all">
        {icon}
      </div>
      <span className="text-[11px] font-black uppercase tracking-widest leading-none flex-1">{label}</span>
      <ChevronRight size={14} className="text-slate-300 group-hover:text-primary-green transition-all" />
    </Link>
  );
}

function BottomNav() {
  const { pathname } = useLocation();
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 h-16 z-50 flex items-center justify-around px-2">
      <BottomNavItem to="/" icon={<HomeIcon size={20} />} label="Home" active={pathname === '/'} />
      <BottomNavItem to="/add-money" icon={<PlusSquare size={20} />} label="Add Money" active={pathname === '/add-money'} />
      <BottomNavItem to="/dashboard" icon={<History size={20} />} label="My Orders" active={pathname === '/dashboard'} />
      <BottomNavItem to="/my-codes" icon={<QrCode size={20} />} label="My Codes" active={pathname === '/my-codes'} />
      <BottomNavItem to="/dashboard" icon={<UserCircle size={20} />} label="My Account" active={pathname === '/dashboard'} />
    </div>
  );
}

function BottomNavItem({ to, icon, label, active }: { to: string, icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <Link to={to} className={`flex flex-col items-center gap-1 ${active ? 'text-primary-green' : 'text-slate-400'}`}>
      {icon}
      <span className="text-[8px] font-bold uppercase tracking-wider">{label}</span>
    </Link>
  );
}


function Footer() {
  return (
    <footer className="mt-20">
      {/* Social and Support Center - Navy Section */}
      <div className="bg-[#0A163C] py-16 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            
            {/* Stay Connected */}
            <div>
               <h2 className="text-2xl font-black uppercase tracking-wider mb-4 font-display">Stay Connected</h2>
               <p className="text-slate-300 text-sm mb-8 font-medium">
                  কোন সমস্যায় পড়লে টেলিগ্রাম এ যোগাযোগ করবেন। তাহলে দ্রুত সমাধান পেয়ে যাবেন।
               </p>
               <div className="flex items-center gap-4">
                  <SocialIcon icon={<Facebook size={20} />} href="#" />
                  <SocialIcon icon={<Instagram size={20} />} href="#" />
                  <SocialIcon icon={<Youtube size={20} />} href="#" />
                  <SocialIcon icon={<Mail size={20} />} href="#" />
               </div>
            </div>

            {/* Support Center */}
            <div>
               <h2 className="text-2xl font-black uppercase tracking-wider mb-8 font-display">Support Center</h2>
               <div className="space-y-4">
                  <SupportCard 
                    icon={<MessageCircle className="text-white" size={28} />}
                    title="Help line [9AM-12PM]"
                    subtitle="Whatsapp HelpLine"
                    href="https://wa.me/8801400167310"
                  />
                  <SupportCard 
                    icon={<Send className="text-white" size={28} />}
                    title="Help line [9AM-12PM]"
                    subtitle="টেলিগ্রামে সাপোর্ট"
                    href="https://t.me/TripleTopUp"
                  />
               </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main Footer - Light Section */}
      <div className="bg-white border-t border-slate-200 pt-16 pb-24 md:pb-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <Link to="/" className="flex items-center gap-1 mb-6">
                <span className="text-primary-red font-black text-2xl tracking-tighter italic">TRIPLE</span>
                <span className="text-primary-green font-black text-2xl tracking-tighter uppercase">TOP-UP</span>
              </Link>
              <p className="text-slate-500 max-w-sm leading-relaxed text-sm">
                The fastest and most secure way to top up your Free Fire diamonds in Bangladesh. 
                Join thousands of gamers who trust us for instant delivery and 
                premium support.
              </p>
            </div>
            <div>
              <h4 className="font-bold uppercase tracking-widest text-xs mb-6 text-primary-green">Quick Links</h4>
              <div className="flex flex-col gap-3 text-slate-500 text-sm">
                <Link to="/" className="hover:text-primary-green">Home</Link>
                <Link to="/terms" className="hover:text-primary-green">Terms & Conditions</Link>
                <Link to="/dashboard" className="hover:text-primary-green">My Account</Link>
                <Link to="/admin" className="hover:text-primary-green opacity-30 hover:opacity-100">Admin Dashboard</Link>
              </div>
            </div>
            <div>
              <h4 className="font-bold uppercase tracking-widest text-xs mb-6 text-primary-green">Support</h4>
              <div className="flex flex-col gap-3 text-slate-500 text-sm">
                <a href="https://wa.me/8801400167310" className="hover:text-primary-green">WhatsApp Support</a>
                <a href="https://t.me/TripleTopUp" className="hover:text-primary-green">Telegram Channel</a>
                <div className="flex items-center gap-2 mt-4 text-green-600 font-bold">
                   <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
                   Live Now
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-400 text-[10px] uppercase tracking-widest font-bold">
              © 2026 TRIPLE TOP-UP. ALL RIGHTS RESERVED.
            </p>
            <div className="flex items-center gap-4 opacity-70">
               <div className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-[8px] font-bold text-slate-600 uppercase">bKash</div>
               <div className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-[8px] font-bold text-slate-600 uppercase">Nagad</div>
               <div className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-[8px] font-bold text-slate-600 uppercase">Rocket</div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ icon, href }: { icon: React.ReactNode, href: string }) {
  return (
    <a 
      href={href}
      className="w-12 h-12 rounded-xl border border-white/20 flex items-center justify-center hover:bg-white hover:text-[#0A163C] transition-all transform hover:-translate-y-1"
    >
      {icon}
    </a>
  );
}

function SupportCard({ icon, title, subtitle, href }: { icon: React.ReactNode, title: string, subtitle: string, href: string }) {
  return (
    <a 
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-6 p-6 rounded-xl border border-white/20 hover:bg-white/5 transition-all group"
    >
      <div className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <div>
        <div className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-1">{title}</div>
        <div className="text-lg font-black text-white group-hover:text-primary-green transition-colors">{subtitle}</div>
      </div>
    </a>
  );
}

export default App;

