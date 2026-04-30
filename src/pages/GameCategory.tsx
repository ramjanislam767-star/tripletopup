import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { DEFAULT_PACKAGES } from '../constants';
import { DiamondPackage } from '../types';
import { ChevronRight, ArrowLeft } from 'lucide-react';

export default function GameCategory() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const [packages, setPackages] = useState<DiamondPackage[]>([]);
  
  const categoryNames: Record<string, string> = {
    'diamonds': 'Free Fire TopUp Bd',
    'membership': 'Weekly/Monthly Offer',
    'level-up': 'LEVEL UP PASS',
    'weekly-offer': 'Weekly Offer',
    'unipin': 'Unipin Voucher BD',
    'special': 'Special Offer',
  };

  useEffect(() => {
    if (categoryId) {
      const filtered = DEFAULT_PACKAGES.filter(p => p.category === categoryId);
      setPackages(filtered);
    }
  }, [categoryId]);

  return (
    <div className="max-w-4xl mx-auto px-4 pt-24 pb-20">
      <div className="mb-6 flex items-center gap-4">
        <Link to="/" className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-600 hover:text-primary-green transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-black uppercase text-slate-800 tracking-tight">{categoryNames[categoryId || ''] || 'TopUp'}</h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Game / Top up</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
           <div className="w-1.5 h-6 bg-primary-green rounded-full" />
           <h2 className="text-sm font-black uppercase text-slate-700 tracking-tight">Select Package</h2>
        </div>
        
        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {packages.map((pkg) => (
            <Link 
              key={pkg.id} 
              to={`/checkout/${pkg.id}`}
              className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:border-primary-green hover:shadow-md transition-all group"
            >
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                   {pkg.category === 'diamonds' ? '💎' : '🌟'}
                 </div>
                 <div className="text-sm font-bold text-slate-700 group-hover:text-primary-green transition-colors">{pkg.name}</div>
              </div>
              <div className="text-sm font-black text-primary-red italic whitespace-nowrap">৳ {pkg.priceBDT}</div>
            </Link>
          ))}
          
          {packages.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400 font-bold uppercase text-xs">
              No packages found for this category.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
