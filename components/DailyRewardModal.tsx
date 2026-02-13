import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Check, X } from 'lucide-react';
import { Button } from './ui/Button';

interface Props {
  isOpen: boolean;
  streakDays: number;
  onClaim: () => void;
}

export const DailyRewardModal: React.FC<Props> = ({ isOpen, streakDays, onClaim }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: 50 }}
        className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden text-center p-8"
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-400 to-red-600" />
        
        <div className="mx-auto w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mb-6 relative">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <Flame className="w-12 h-12 text-orange-600 fill-orange-600" />
          </motion.div>
          <div className="absolute -bottom-2 bg-slate-900 text-white text-xs font-bold px-3 py-1 rounded-full border-2 border-white">
            DAN {streakDays}
          </div>
        </div>

        <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">Ogenj gori! 🔥</h2>
        <p className="text-slate-600 mb-8 leading-relaxed">
          Tvoj "Streak" je živ. Prijavil/a si se {streakDays} dni zapored.
          <br/>
          <span className="font-bold text-slate-900">+10 XP Bonus</span>
        </p>

        <Button onClick={onClaim} className="w-full py-4 text-lg shadow-xl shadow-orange-200" size="lg">
          Prevzemi nagrado
        </Button>
        
        <p className="text-[10px] text-slate-400 mt-4 uppercase tracking-widest">
          Vrni se jutri za večji bonus
        </p>
      </motion.div>
    </div>
  );
};