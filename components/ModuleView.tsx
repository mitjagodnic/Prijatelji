import React, { useState } from 'react';
import { Module, LayerType } from '../types';
import { LayerLearn } from './layers/LayerLearn';
import { LayerAssist } from './layers/LayerAssist';
import { LayerDelegate } from './layers/LayerDelegate';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, BookOpen, Bot, Briefcase, Lock } from 'lucide-react';
import { Confetti } from './ui/Confetti';

interface Props {
  module: Module;
  onBack: () => void;
  onCompleteLayer: (layer: LayerType, xp: number) => void;
  onNotify: (title: string, message: string, type: 'success' | 'info' | 'reward') => void;
}

export const ModuleView: React.FC<Props> = ({ module, onBack, onCompleteLayer, onNotify }) => {
  const [activeLayer, setActiveLayer] = useState<LayerType>(LayerType.LEARN);
  const [showConfetti, setShowConfetti] = useState(false);

  // Unlocking Logic
  const isUnlocked = module.progress > 0;

  const handleComplete = (layer: LayerType, xp: number) => {
    onCompleteLayer(layer, xp);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 5000);
  };

  const tabs = [
    { 
      id: LayerType.LEARN, 
      label: "1. Nauči se & Kviz", 
      icon: BookOpen, 
      // Editorial Green/Black theme
      activeColor: "text-slate-900 border-slate-900 bg-white",
      inactiveColor: "text-slate-400 border-slate-200 bg-white",
      locked: false 
    },
    { 
      id: LayerType.ASSIST, 
      label: "2. AI Pomočnik", 
      icon: Bot, 
      activeColor: "text-slate-900 border-slate-900 bg-white",
      inactiveColor: "text-slate-400 border-slate-200 bg-white",
      locked: !isUnlocked 
    },
    { 
      id: LayerType.DELEGATE, 
      label: "3. Delegiraj (Premium)", 
      icon: Briefcase, 
      activeColor: "text-slate-900 border-slate-900 bg-white",
      inactiveColor: "text-slate-400 border-slate-200 bg-white",
      locked: !isUnlocked 
    },
  ];

  return (
    <div className="min-h-screen bg-brand-paper flex flex-col">
      {showConfetti && <Confetti />}
      
      {/* Module Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <button 
          onClick={onBack}
          className="flex items-center text-slate-500 hover:text-slate-900 transition-colors font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Nazaj v uredništvo
        </button>
        <div className="text-center">
          <h2 className="text-lg font-bold font-serif text-slate-900">{module.title}</h2>
          <span className="text-[10px] uppercase tracking-widest text-slate-500">{module.category}</span>
        </div>
        <div className="w-20" /> 
      </div>

      <div className="max-w-4xl mx-auto w-full px-6 py-12 flex-grow flex flex-col">
        {/* Layer Toggles */}
        <div className="grid grid-cols-3 gap-6 mb-10">
          {tabs.map((tab) => {
            const isActive = activeLayer === tab.id;
            const Icon = tab.icon;
            
            return (
              <button
                key={tab.id}
                onClick={() => !tab.locked && setActiveLayer(tab.id)}
                disabled={tab.locked}
                className={`relative p-5 rounded-lg border transition-all duration-200 flex flex-col items-center justify-center space-y-3
                  ${isActive 
                    ? `${tab.activeColor} shadow-md` 
                    : tab.locked 
                      ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'
                      : `${tab.inactiveColor} hover:border-slate-300 hover:bg-slate-50`
                  }
                `}
              >
                {tab.locked ? <Lock className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                <span className="font-bold text-sm tracking-tight">{tab.label}</span>
                {isActive && (
                  <motion.div 
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 w-full h-1 bg-slate-900 rounded-b-sm"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 flex-grow min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLayer}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {activeLayer === LayerType.LEARN && (
                <LayerLearn module={module} onComplete={() => handleComplete(LayerType.LEARN, 50)} />
              )}
              {activeLayer === LayerType.ASSIST && (
                <LayerAssist module={module} onComplete={() => handleComplete(LayerType.ASSIST, 20)} />
              )}
              {activeLayer === LayerType.DELEGATE && (
                <LayerDelegate module={module} onComplete={() => handleComplete(LayerType.DELEGATE, 100)} onNotify={onNotify} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};