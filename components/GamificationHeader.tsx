import React from 'react';
import { User } from '../types';
import { Flame, Trophy, Star, Bell, Feather, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  user: User;
  onOpenTools: () => void;
}

export const GamificationHeader: React.FC<Props> = ({ user, onOpenTools }) => {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="flex items-center space-x-3">
        <div className="bg-slate-900 p-2 rounded-lg">
          <Feather className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold font-serif text-slate-900 leading-none">
            Storydoing Akademija
          </h1>
          <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">
            Powered by Dobre zgodbe
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-6">
        
        {/* TOOLS BUTTON (New) */}
        <button 
          onClick={onOpenTools}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 hover:border-slate-300 transition-all group"
        >
           <Briefcase className="w-4 h-4" />
           <span className="text-sm font-bold">Hitra orodja</span>
        </button>

        <div className="h-6 w-px bg-slate-200" />

        {/* Streak */}
        <motion.div 
          className="flex items-center space-x-1 text-slate-700 font-bold px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200"
          whileHover={{ scale: 1.05 }}
        >
          <Flame className="w-4 h-4 text-orange-500 fill-orange-500" />
          <span className="text-sm">{user.streakDays} dni</span>
        </motion.div>

        {/* XP */}
        <motion.div 
          className="flex items-center space-x-1 text-slate-700 font-bold px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200"
          whileHover={{ scale: 1.05 }}
        >
          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
          <span className="text-sm">{user.xp} XP</span>
        </motion.div>

        {/* Level */}
        <div className="flex items-center space-x-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Lvl {user.level}</div>
          <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-slate-900 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(user.xp % 1000) / 10}%` }}
            />
          </div>
        </div>

        {/* User Profile */}
        <div className="flex items-center space-x-3 pl-4 border-l border-slate-200">
           <div className="relative group">
             <Bell className="w-5 h-5 text-slate-400 group-hover:text-slate-900 cursor-pointer transition-colors" />
             <span className="absolute top-0 right-0 w-2 h-2 bg-red-600 rounded-full ring-2 ring-white"></span>
           </div>
           <div className="h-9 w-9 rounded-full bg-slate-900 flex items-center justify-center text-white font-serif font-bold border-2 border-slate-100">
             {user.name.charAt(0)}
           </div>
        </div>
      </div>
    </header>
  );
};