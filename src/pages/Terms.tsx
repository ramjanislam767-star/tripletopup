import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

export default function Terms() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      <Link to="/" className="inline-flex items-center gap-2 text-white/40 hover:text-neon-cyan transition-colors mb-12 uppercase text-xs font-bold tracking-widest">
        <ChevronLeft size={16} /> Back to Home
      </Link>
      
      <div className="glass-card p-10 rounded-2xl border-white/5 prose prose-invert max-w-none">
        <h1 className="text-4xl font-display font-black uppercase tracking-tightest mb-8">Terms of <span className="text-neon-gold">Service</span></h1>
        
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 uppercase tracking-widest text-neon-cyan">Overview</h2>
          <p className="text-white/60 leading-relaxed">
            Welcome to TRIPLE TOP-UP. By using our website and services, you agree to comply with and be bound by the following terms and conditions.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 uppercase tracking-widest text-neon-cyan">Refund Policy</h2>
          <p className="text-white/60 leading-relaxed">
            Due to the nature of digital goods (Free Fire Diamonds), all sales are final. Once diamonds are credited to your UID, no refunds will be issued. 
            If you provide an incorrect UID, we are not responsible for the loss of diamonds.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 uppercase tracking-widest text-neon-cyan">Delivery Time</h2>
          <p className="text-white/60 leading-relaxed">
            Standard delivery time is 2-30 minutes. In case of server maintenance or high traffic, it may take up to 24 hours.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4 uppercase tracking-widest text-neon-cyan">Account Security</h2>
          <p className="text-white/60 leading-relaxed">
            We only require your Player UID for top-up. We will NEVER ask for your game password or login credentials. Protect your account by never sharing your password with anyone.
          </p>
        </section>

        <p className="text-[10px] text-white/20 uppercase tracking-[0.2em] pt-10 border-t border-white/5">
          Last Updated: April 30, 2026
        </p>
      </div>
    </div>
  );
}
