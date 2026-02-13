import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, UploadCloud, Send, Calculator, Clock, CreditCard, Info } from 'lucide-react';
import { Module } from '../../types';
import { estimateAgencyTask } from '../../services/geminiService';

interface Props {
  module: Module;
  onComplete: () => void;
  onNotify: (title: string, message: string, type: 'success' | 'info' | 'reward') => void;
}

export const LayerDelegate: React.FC<Props> = ({ module, onComplete, onNotify }) => {
  const [brief, setBrief] = useState('');
  const [date, setDate] = useState('');
  const [step, setStep] = useState<'brief' | 'estimate' | 'success'>('brief');
  const [isCalculating, setIsCalculating] = useState(false);
  const [estimate, setEstimate] = useState<{ cost: string; time: string; reasoning: string } | null>(null);

  useEffect(() => {
    setBrief('');
    setDate('');
    setStep('brief');
    setEstimate(null);
  }, [module.id]);

  const handleCalculateEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCalculating(true);
    
    // Call Gemini to estimate
    const result = await estimateAgencyTask(brief);
    
    setEstimate(result);
    setIsCalculating(false);
    setStep('estimate');
  };

  const handleConfirmDelegation = () => {
    // Simulate final API submission
    setStep('success');
    
    // Notify the user
    onNotify(
      "Naloga sprejeta!", 
      `Vaš brief za "${module.title}" je bil uspešno posredovan uredništvu. Ocenjen čas: ${estimate?.time}.`,
      "success"
    );

    setTimeout(() => {
      onComplete();
    }, 1500);
  };

  if (step === 'success') {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-16 text-center"
      >
        <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mb-6 shadow-lg">
          <Send className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-serif font-bold text-slate-900 mb-4">Uspešno delegirano.</h2>
        <p className="text-slate-600 max-w-md mb-8 leading-relaxed">
          Uredništvo <strong>Dobre zgodbe</strong> je prejelo vaš brief. <br/>
          Začetek dela: Takoj.
        </p>
        <div className="text-slate-900 font-bold bg-yellow-100 px-6 py-3 rounded-lg border border-yellow-200 uppercase tracking-widest text-xs">
          +100 XP Prisluženo
        </div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-6">
      
      {/* Header Info */}
      <div className="bg-slate-900 text-white p-6 rounded-lg mb-10 flex items-start space-x-4 shadow-md">
        <div className="bg-white/10 p-2 rounded">
          <UploadCloud className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-lg font-serif mb-1">Premium Newsroom</h3>
          <p className="text-slate-300 text-sm">Delegirajte kompleksno nalogo (video, članek, strategija) naši ekipi. AI bo najprej ocenil obseg.</p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 'brief' && (
          <motion.form 
            key="brief-form"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            onSubmit={handleCalculateEstimate} 
            className="space-y-8"
          >
            <div>
              <label className="block text-sm font-bold uppercase tracking-wider text-slate-900 mb-2">Kontekst / Brief</label>
              <textarea 
                required
                className="w-full p-4 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none h-40 resize-none bg-white"
                placeholder="Kaj točno potrebujete? Npr. Montaža videa, pisanje članka, oblikovanje brošure..."
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-slate-900 mb-2">Želeni rok</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                  <input 
                    type="date"
                    className="w-full pl-10 p-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 outline-none"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wider text-slate-900 mb-2">Priloge</label>
                <div className="border border-slate-300 border-dashed rounded-lg p-3 flex flex-col items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer transition-colors text-sm h-[46px]">
                  <span className="flex items-center"><UploadCloud className="w-4 h-4 mr-2" /> Naloži datoteke</span>
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              isLoading={isCalculating}
              disabled={!brief}
              size="lg"
            >
              <Calculator className="w-4 h-4 mr-2" />
              Pridobi oceno stroška (AI)
            </Button>
          </motion.form>
        )}

        {step === 'estimate' && estimate && (
          <motion.div
            key="estimate-view"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-8"
          >
             <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-lg">
                <div className="bg-slate-50 px-8 py-5 border-b border-slate-200">
                  <h3 className="font-bold text-slate-900 flex items-center font-serif text-lg">
                    <Info className="w-5 h-5 mr-3" />
                    Ocena Uredništva
                  </h3>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="flex flex-col items-center justify-center p-6 bg-slate-50/50 rounded-lg border border-slate-200">
                      <CreditCard className="w-8 h-8 text-slate-400 mb-3" />
                      <span className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-1">Predviden strošek</span>
                      <span className="text-2xl font-serif font-bold text-slate-900">{estimate.cost}</span>
                   </div>
                   <div className="flex flex-col items-center justify-center p-6 bg-slate-50/50 rounded-lg border border-slate-200">
                      <Clock className="w-8 h-8 text-slate-400 mb-3" />
                      <span className="text-xs uppercase tracking-widest text-slate-500 font-bold mb-1">Čas izvedbe</span>
                      <span className="text-2xl font-serif font-bold text-slate-900">{estimate.time}</span>
                   </div>
                   <div className="md:col-span-2 bg-slate-50 p-6 rounded-lg text-slate-700 leading-relaxed font-serif border-l-4 border-slate-900">
                     <strong>Opomba urednika:</strong> {estimate.reasoning}
                   </div>
                </div>
             </div>

             <div className="flex space-x-4">
               <Button variant="outline" onClick={() => setStep('brief')} className="flex-1" size="lg">
                 Popravi Brief
               </Button>
               <Button onClick={handleConfirmDelegation} className="flex-[2]" size="lg">
                 Potrdi in Delegiraj
               </Button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};