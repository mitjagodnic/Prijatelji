import React from 'react';
import { Module } from '../types';
import { Lock, Play, CheckCircle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface Props {
  module: Module;
  onClick: () => void;
}

export const ModuleCard: React.FC<Props> = ({ module, onClick }) => {
  const isCompleted = module.progress === 100;
  
  // Translation Helper
  const getCategoryLabel = (cat: string) => {
    switch(cat) {
      case 'Mindset': return 'Miselnost';
      case 'Skill': return 'Veščina';
      case 'Execution': return 'Izvedba';
      case 'Strategy': return 'Strategija';
      default: return cat;
    }
  };

  const getDifficultyLabel = (diff: string) => {
    switch(diff) {
      case 'Beginner': return 'Začetnik';
      case 'Intermediate': return 'Nadaljevalni';
      case 'Advanced': return 'Napredni';
      default: return diff;
    }
  };
  
  return (
    <motion.div 
      whileHover={module.isLocked ? {} : { y: -4, transition: { duration: 0.2 } }}
      className={`relative p-6 rounded-xl border flex flex-col h-full transition-all cursor-pointer overflow-hidden group
        ${module.isLocked 
          ? 'bg-slate-50 border-slate-200 opacity-60 grayscale' 
          : 'bg-white border-slate-200 hover:border-slate-400 hover:shadow-md'
        }
      `}
      onClick={() => !module.isLocked && onClick()}
    >
      {/* Category Tag */}
      <div className="flex justify-between items-start mb-4">
        <span className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest border rounded
          ${module.category === 'Mindset' ? 'border-slate-300 text-slate-600 bg-slate-50' : 
            module.category === 'Skill' ? 'border-slate-300 text-slate-600 bg-slate-50' :
            module.category === 'Strategy' ? 'border-slate-300 text-slate-600 bg-slate-50' :
            'border-slate-300 text-slate-600 bg-slate-50'}
        `}>
          {getCategoryLabel(module.category)}
        </span>
        {module.isLocked ? (
          <Lock className="w-4 h-4 text-slate-400" />
        ) : isCompleted ? (
          <CheckCircle className="w-5 h-5 text-green-600" />
        ) : (
          <div className="w-6 h-6 rounded-full border border-slate-900 flex items-center justify-center group-hover:bg-slate-900 transition-colors">
            <ArrowRight className="w-3 h-3 text-slate-900 group-hover:text-white" />
          </div>
        )}
      </div>

      <h3 className="text-xl font-bold font-serif text-slate-900 mb-3 leading-tight">
        {module.title}
      </h3>
      <p className="text-sm text-slate-600 mb-6 flex-grow leading-relaxed font-sans">
        {module.description}
      </p>

      {/* Footer Info */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-100">
        <div className="flex items-center text-xs font-medium text-slate-500 space-x-2">
           <span className="uppercase tracking-wide">{getDifficultyLabel(module.difficulty)}</span>
        </div>
        {!module.isLocked && (
             <span className="text-xs font-bold text-slate-900 bg-yellow-100 px-2 py-1 rounded">
              +{module.xpReward} XP
            </span>
        )}
      </div>

       {/* Progress Bar Line */}
      {!module.isLocked && (
        <div className="absolute bottom-0 left-0 h-1 bg-slate-100 w-full">
          <motion.div 
            className="h-full bg-slate-900"
            initial={{ width: 0 }}
            animate={{ width: `${module.progress}%` }}
          />
        </div>
      )}
    </motion.div>
  );
};