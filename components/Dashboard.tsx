import React, { useState } from 'react';
import { Module, LeaderboardEntry, User, ResourceLink } from '../types';
import { ModuleCard } from './ModuleCard';
import { Trophy, BookOpen, Clock, Calendar, Hand, Sparkles, Medal, Newspaper, Youtube, ExternalLink, Headphones, Bookmark } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  user: User;
  modules: Module[];
  leaderboard: LeaderboardEntry[];
  resources: ResourceLink[];
  onModuleSelect: (moduleId: string) => void;
  onBookConsultation: () => void;
}

export const Dashboard: React.FC<Props> = ({ user, modules, leaderboard: initialLeaderboard, resources, onModuleSelect, onBookConsultation }) => {
  const [leaderboard, setLeaderboard] = useState(initialLeaderboard);
  const [animatingId, setAnimatingId] = useState<string | null>(null);

  const handleHighFive = (id: string) => {
    // Optimistic UI update
    setLeaderboard(prev => prev.map(entry => 
      entry.id === id ? { ...entry, highFives: entry.highFives + 1 } : entry
    ));
    
    // Trigger animation
    setAnimatingId(id);
    setTimeout(() => setAnimatingId(null), 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
      
      {/* Left Col: Skill Tree (Modules) */}
      <div className="lg:col-span-8 flex flex-col">
        <div className="mb-8">
           <h2 className="text-3xl font-bold font-serif text-slate-900 mb-2">Uredništvo</h2>
           <p className="text-slate-600">Izberite svoj naslednji "Beat" in začnite ustvarjati zgodbe.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
           {modules.map((module) => (
             <ModuleCard 
               key={module.id} 
               module={module} 
               onClick={() => onModuleSelect(module.id)} 
             />
           ))}
        </div>

        {/* New Daily Lesson Footer */}
        <div className="mt-auto bg-slate-900 text-white rounded-xl p-8 text-center relative overflow-hidden">
           <div className="relative z-10 flex flex-col items-center">
             <div className="bg-white/10 p-3 rounded-full mb-4">
                <Calendar className="w-6 h-6 text-white" />
             </div>
             <h3 className="text-xl font-serif font-bold mb-2">Sveže vsebine vsak dan</h3>
             <p className="text-slate-300 max-w-md mx-auto mb-6">
               V Storydoing Akademiji vsak dan dodamo eno novo lekcijo, ki temelji na aktualnih trendih v B2B marketingu in novinarstvu.
             </p>
             <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
               Jutri: "Kako napisati LinkedIn objavo, ki je nihče ne sovraži"
             </span>
           </div>
           {/* Background decorative elements */}
           <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full blur-3xl"></div>
              <div className="absolute bottom-10 right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
           </div>
        </div>

        <div className="mt-12 text-center border-t border-slate-200 pt-8">
            <p className="font-serif text-slate-400 italic mb-2">Knowledge Partner</p>
            <h4 className="text-xl font-bold text-slate-900 tracking-tight">Dobre zgodbe.</h4>
            <p className="text-xs text-slate-500 mt-2">© 2025 Storydoing Academy by Dobre zgodbe</p>
        </div>
      </div>

      {/* Right Col: Engagement & Stats */}
      <div className="lg:col-span-4 space-y-8">
        
        {/* Leaderboard with High Fives */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
            <h3 className="font-bold font-serif text-slate-900 flex items-center">
              <Trophy className="w-4 h-4 mr-2 text-slate-900" />
              Lestvica
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">High Fives</span>
          </div>
          
          <div className="space-y-4">
            {leaderboard.map((entry, index) => (
              <div key={entry.id} className="flex items-center justify-between group cursor-default">
                <div className="flex items-center space-x-3">
                  <span className={`w-5 text-center font-serif font-bold text-sm 
                    ${index === 0 ? 'text-yellow-600' : 
                      index === 1 ? 'text-slate-400' : 
                      index === 2 ? 'text-orange-600' : 'text-slate-300'}`}>
                    {index + 1}.
                  </span>
                  <div className="w-8 h-8 rounded-full bg-slate-100 overflow-hidden border border-slate-100 relative">
                    <img src={entry.avatar} alt={entry.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col">
                    <span className={`text-sm font-medium leading-none ${entry.id === user.id ? 'text-slate-900 font-bold' : 'text-slate-600'}`}>
                        {entry.name} {entry.id === user.id && '(Ti)'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono mt-1">{entry.xp} XP</span>
                  </div>
                </div>

                {/* High Five Button */}
                <motion.button 
                    whileTap={{ scale: 0.8 }}
                    onClick={() => handleHighFive(entry.id)}
                    className={`flex items-center space-x-1 px-2 py-1 rounded-full transition-colors relative
                        ${entry.id === user.id ? 'opacity-50 cursor-default' : 'hover:bg-slate-50 cursor-pointer'}
                    `}
                    disabled={entry.id === user.id}
                >
                    <Hand className={`w-4 h-4 ${animatingId === entry.id ? 'text-yellow-500 fill-yellow-500' : 'text-slate-300'}`} />
                    <span className="text-xs font-bold text-slate-500">{entry.highFives}</span>
                    
                    {/* Pop animation */}
                    {animatingId === entry.id && (
                        <motion.div 
                            initial={{ opacity: 1, y: 0 }}
                            animate={{ opacity: 0, y: -20 }}
                            className="absolute -top-4 right-0 text-yellow-500 font-bold text-xs"
                        >
                            +1
                        </motion.div>
                    )}
                </motion.button>
              </div>
            ))}
          </div>
        </div>

        {/* Badges / Profile Box */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold font-serif text-slate-900 flex items-center">
                    <Medal className="w-4 h-4 mr-2 text-slate-900" />
                    Moje Značke
                </h3>
                <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-600">{user.badges.length} / 5</span>
            </div>
            
            <div className="grid grid-cols-4 gap-2">
                {/* Simulated Badge Grid */}
                {user.badges.map((badge, i) => (
                    <div key={i} className="aspect-square rounded-lg bg-yellow-50 border border-yellow-100 flex items-center justify-center relative group cursor-help">
                        <span className="text-xl">🏅</span>
                        <div className="absolute bottom-full mb-2 hidden group-hover:block bg-slate-900 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap z-10">
                            {badge}
                        </div>
                    </div>
                ))}
                {Array.from({ length: 5 - user.badges.length }).map((_, i) => (
                    <div key={`locked-${i}`} className="aspect-square rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center opacity-40 grayscale">
                        <span className="text-xl">🔒</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Curated Resources (NEW) */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold font-serif text-slate-900 flex items-center">
                    <Bookmark className="w-4 h-4 mr-2 text-slate-900" />
                    Uredniški izbor
                </h3>
            </div>
            
            <div className="space-y-4">
               {resources.map((res) => (
                  <a 
                    key={res.id} 
                    href={res.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-start space-x-3 group cursor-pointer"
                  >
                     <div className="mt-1 flex-shrink-0">
                        {res.type === 'video' ? (
                           <div className="w-8 h-8 rounded bg-red-50 flex items-center justify-center group-hover:bg-red-100 transition-colors">
                              <Youtube className="w-4 h-4 text-red-600" />
                           </div>
                        ) : res.type === 'podcast' ? (
                            <div className="w-8 h-8 rounded bg-purple-50 flex items-center justify-center group-hover:bg-purple-100 transition-colors">
                              <Headphones className="w-4 h-4 text-purple-600" />
                           </div>
                        ) : (
                           <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                              <Newspaper className="w-4 h-4 text-slate-600" />
                           </div>
                        )}
                     </div>
                     <div className="flex-grow min-w-0">
                        <div className="flex items-center justify-between">
                           <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{res.source}</span>
                           {res.isNew && <span className="text-[9px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">NOVO</span>}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 leading-tight group-hover:underline decoration-slate-900 truncate pr-2">
                           {res.title}
                        </h4>
                        <div className="flex items-center mt-1 text-xs text-slate-500">
                           <Clock className="w-3 h-3 mr-1" />
                           {res.duration}
                           <ExternalLink className="w-3 h-3 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                     </div>
                  </a>
               ))}
            </div>
            
            <button className="w-full mt-4 text-xs font-bold text-slate-500 hover:text-slate-900 py-2 border border-dashed border-slate-300 rounded hover:border-slate-400 transition-all">
               Poglej arhiv
            </button>
        </div>

        {/* Promo Box */}
        <div className="bg-slate-100 rounded-xl p-6 border border-slate-200 relative">
          <div className="relative z-10">
            <h3 className="font-bold font-serif text-lg mb-2 text-slate-900">Potrebujete urednika?</h3>
            <p className="text-slate-600 text-sm mb-4 leading-relaxed">
              Ekipa "Dobre zgodbe" lahko prevzame vašo produkcijo vsebin. Od blogov do video reportaž.
            </p>
            <button 
              onClick={onBookConsultation}
              className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold text-sm hover:bg-slate-800 transition-all shadow-sm"
            >
              Rezerviraj posvet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};