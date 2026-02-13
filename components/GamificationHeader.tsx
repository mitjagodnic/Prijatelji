import React, { useState, useRef, useEffect } from 'react';
import { User, Notification } from '../types';
import { Flame, Trophy, Star, Bell, Feather, Briefcase, X, Check, Info, Gift } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  user: User;
  notifications: Notification[];
  onOpenTools: () => void;
  onMarkAllRead: () => void;
  onClearNotification: (id: string) => void;
}

export const GamificationHeader: React.FC<Props> = ({ 
  user, 
  notifications, 
  onOpenTools, 
  onMarkAllRead,
  onClearNotification 
}) => {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleNotifications = () => {
    if (!isNotifOpen) {
      onMarkAllRead();
    }
    setIsNotifOpen(!isNotifOpen);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'success': return <Check className="w-4 h-4 text-green-600" />;
      case 'reward': return <Gift className="w-4 h-4 text-purple-600" />;
      case 'warning': return <Info className="w-4 h-4 text-orange-600" />;
      default: return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  const getBgColor = (type: string) => {
    switch (type) {
      case 'success': return 'bg-green-50';
      case 'reward': return 'bg-purple-50';
      case 'warning': return 'bg-orange-50';
      default: return 'bg-blue-50';
    }
  };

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
        
        {/* TOOLS BUTTON */}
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

        {/* User Profile & Notifications */}
        <div className="flex items-center space-x-3 pl-4 border-l border-slate-200" ref={notifRef}>
           
           {/* Notification Bell */}
           <div className="relative group">
             <button 
                onClick={toggleNotifications}
                className={`p-2 rounded-full transition-colors ${isNotifOpen ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-900'}`}
             >
                <Bell className="w-5 h-5" />
             </button>
             {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-600 rounded-full ring-2 ring-white animate-pulse pointer-events-none"></span>
             )}

             {/* Dropdown */}
             <AnimatePresence>
               {isNotifOpen && (
                 <motion.div 
                   initial={{ opacity: 0, y: 10, scale: 0.95 }}
                   animate={{ opacity: 1, y: 0, scale: 1 }}
                   exit={{ opacity: 0, y: 10, scale: 0.95 }}
                   className="absolute right-0 top-full mt-3 w-80 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 origin-top-right"
                 >
                    <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                       <span className="font-bold text-slate-900 text-sm font-serif">Obvestila</span>
                       <span className="text-xs text-slate-400">{notifications.length} skupaj</span>
                    </div>
                    
                    <div className="max-h-[300px] overflow-y-auto">
                       {notifications.length === 0 ? (
                         <div className="p-8 text-center text-slate-400 text-sm">
                            <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                            Ni novih obvestil.
                         </div>
                       ) : (
                         <ul className="divide-y divide-slate-50">
                            {notifications.map((notif) => (
                              <li key={notif.id} className="p-4 hover:bg-slate-50 transition-colors relative group">
                                 <div className="flex items-start space-x-3">
                                    <div className={`mt-0.5 p-1.5 rounded-full flex-shrink-0 ${getBgColor(notif.type)}`}>
                                       {getIcon(notif.type)}
                                    </div>
                                    <div className="flex-grow min-w-0">
                                       <p className="text-sm font-bold text-slate-900 leading-tight mb-1">{notif.title}</p>
                                       <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{notif.message}</p>
                                       <span className="text-[10px] text-slate-300 mt-1 block">
                                          {notif.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                       </span>
                                    </div>
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); onClearNotification(notif.id); }}
                                      className="text-slate-300 hover:text-slate-900 opacity-0 group-hover:opacity-100 transition-all p-1"
                                    >
                                       <X className="w-3 h-3" />
                                    </button>
                                 </div>
                                 {!notif.isRead && (
                                    <div className="absolute top-4 right-4 w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                                 )}
                              </li>
                            ))}
                         </ul>
                       )}
                    </div>
                 </motion.div>
               )}
             </AnimatePresence>
           </div>

           <div className="h-9 w-9 rounded-full bg-slate-900 flex items-center justify-center text-white font-serif font-bold border-2 border-slate-100">
             {user.name.charAt(0)}
           </div>
        </div>
      </div>
    </header>
  );
};