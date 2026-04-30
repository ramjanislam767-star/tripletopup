import { useState } from 'react';
import { auth, db } from '../lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Loader2, Chrome } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user profile exists
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        const isDev = user.email === 'ramjanislam767@gmail.com';
        // Create new profile
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || 'Player',
          role: isDev ? 'admin' : 'user',
          createdAt: serverTimestamp(),
        });
      } else if (user.email === 'ramjanislam767@gmail.com' && userSnap.data()?.role !== 'admin') {
        // Upgrade dev to admin if profile exists but not admin
        await setDoc(userRef, { role: 'admin' }, { merge: true });
      }

      navigate('/dashboard');
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || 'Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full glass-card p-10 rounded-3xl border-slate-200 shadow-xl"
      >
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-primary-green/5 rounded-2xl border border-primary-green/10 flex items-center justify-center mx-auto mb-6">
            <span className="text-primary-green font-black text-3xl italic">TTP</span>
          </div>
          <h1 className="text-3xl font-display font-black mb-2 uppercase tracking-tightest text-primary-green">Welcome Back</h1>
          <p className="text-slate-500 text-sm">Log in to track your orders and manage your account.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50/50 border border-red-200 text-red-600 text-sm rounded-lg">
            {error}
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-4 bg-white border border-slate-200 hover:border-primary-green hover:bg-slate-50 rounded-xl flex items-center justify-center gap-4 group transition-all disabled:opacity-50 shadow-sm"
        >
          {loading ? (
            <Loader2 className="animate-spin text-primary-green" />
          ) : (
            <>
              <div className="w-6 h-6 flex items-center justify-center">
                <Chrome size={20} className="text-slate-400 group-hover:text-primary-green transition-colors" />
              </div>
              <span className="font-bold uppercase tracking-widest text-xs text-slate-600">Continue with Google</span>
            </>
          )}
        </button>

        <div className="mt-10 pt-10 border-t border-slate-100 text-center">
            <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] leading-relaxed font-bold">
                By continuing, you agree to the <br/>
                <Link to="/terms" className="text-primary-green hover:underline">Terms of Service</Link> & <Link to="/terms" className="text-primary-green hover:underline">Privacy Policy</Link>
            </p>
        </div>
      </motion.div>
    </div>
  );
}
