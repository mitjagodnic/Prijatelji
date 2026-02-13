import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { generateLinkedInDraft } from '../../services/geminiService';
import { motion } from 'framer-motion';
import { Copy, RefreshCw, Wand2, ArrowRight, Image as ImageIcon, Type, Sparkles } from 'lucide-react';
import { Module } from '../../types';

interface Props {
  module: Module;
  onComplete: () => void;
}

export const LayerAssist: React.FC<Props> = ({ module, onComplete }) => {
  const [inputType, setInputType] = useState<'text' | 'image_prompt'>('text');
  const [inputSentences, setInputSentences] = useState('');
  const [generatedContent, setGeneratedContent] = useState('');
  const [loading, setLoading] = useState(false);

  // Reset when module changes
  useEffect(() => {
    setInputSentences('');
    setGeneratedContent('');
    setInputType('text');
  }, [module.id]);

  const getToolTitle = () => {
    if (module.id === 'm1') return 'Orodje: "Raz-korporativiziraj"';
    if (module.id === 'm4') return 'Orodje: "Prevajalec žargona"';
    if (module.id === 'm8') return 'Orodje: "Generator Misije (Quest)"';
    if (module.id === 'm11') return 'Orodje: "Video Skripta (Lo-Fi)"';
    return 'AI Urednik';
  };

  const getToolDescription = () => {
    if (inputType === 'image_prompt') return 'Opišite koncept, AI pa bo ustvaril detajlen opis za fotografa ali generator slik.';
    if (module.id === 'm1') return 'Vnesite dolgovezen, suhoparen stavek in AI ga bo spremenil v akcijo.';
    if (module.id === 'm4') return 'Prevedi zapleten strokovni tekst v preprost jezik.';
    if (module.id === 'm8') return 'Opišite kaj delate, AI pa bo definiral vašo "Misijo" in "Sovražnika".';
    if (module.id === 'm11') return 'Vnesite temo videa, AI pa bo napisal kratek, naraven skript za snemanje s prenosnikom.';
    return 'Vnesite besedilo in AI vam bo pomagal pri izboljšavi.';
  };

  const getPlaceholder = () => {
     if (inputType === 'image_prompt') return 'Npr: Želim sliko, ki prikazuje inovacijo...';
     if (module.id === 'm8') return 'Npr: Prodajamo zavarovanja za avtomobile...';
     if (module.id === 'm11') return 'Npr: Kako uporabljati našo novo funkcijo poročanja...';
     return 'Vnesite osnutek besedila...';
  };

  const handleGenerate = async () => {
    if (!inputSentences) return;
    setLoading(true);
    
    let promptTopic = "Content assistance";
    let promptTone = "Professional";
    let promptInstructions = inputSentences;

    // Custom prompts per module
    if (module.id === 'm1') {
      promptTopic = "Rewrite corporate speak to storydoing";
      promptTone = "Active, human, specific";
      promptInstructions = `Original: "${inputSentences}". Navodilo: Prepiši v akcijo (Storydoing).`;
    } else if (module.id === 'm4') {
      promptTopic = "Translate technical jargon to plain language";
      promptTone = "Simple, engaging";
      promptInstructions = `Original: "${inputSentences}". Navodilo: Poenostavi za laično javnost.`;
    } else if (module.id === 'm8') {
      promptTopic = "Define Brand Quest and Enemy";
      promptTone = "Inspirational, Bold";
      promptInstructions = `Context: "${inputSentences}". Navodilo: Definiraj 'Misijo' (več kot profit) in 'Sovražnika' (družbeni problem, ki ga rešujejo).`;
    } else if (module.id === 'm11') {
      promptTopic = "Write a Lo-Fi Video Script";
      promptTone = "Natural, Conversational, Unscripted feeling";
      promptInstructions = `Topic: "${inputSentences}". Navodilo: Napiši kratek skript (60s) za video posnet s prenosnikom. Brez 'Pozdravljeni vsi', samo direktno v vsebino.`;
    }

    const result = await generateLinkedInDraft(
      promptTopic,
      promptTone,
      promptInstructions,
      inputType
    );
    setGeneratedContent(result);
    setLoading(false);
    onComplete(); 
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedContent);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 py-6">
      {/* Input Side */}
      <div className="space-y-6">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Sparkles className="w-5 h-5 text-slate-900" />
            <h3 className="text-xl font-serif font-bold text-slate-900">{getToolTitle()}</h3>
          </div>
          <p className="text-sm text-slate-500 mb-6 font-sans">{getToolDescription()}</p>
          
          {/* Toggle Type */}
          <div className="flex space-x-1 mb-4 bg-slate-100 p-1 rounded-lg w-fit border border-slate-200">
            <button 
              onClick={() => setInputType('text')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${inputType === 'text' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <Type className="w-4 h-4" />
              <span>Besedilo</span>
            </button>
            <button 
              onClick={() => setInputType('image_prompt')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-bold transition-all ${inputType === 'image_prompt' ? 'bg-white text-slate-900 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-900'}`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Slika (Prompt)</span>
            </button>
          </div>
          
          <textarea 
            className="w-full p-4 rounded-lg border border-slate-300 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none h-40 resize-none bg-slate-50 font-sans text-slate-900 placeholder:text-slate-400"
            placeholder={getPlaceholder()}
            value={inputSentences}
            onChange={(e) => setInputSentences(e.target.value)}
          />
        </div>

        <Button 
          onClick={handleGenerate} 
          isLoading={loading}
          disabled={!inputSentences}
          className="w-full"
          variant="primary"
          size="lg"
        >
          <Wand2 className="w-4 h-4 mr-2" />
          {inputType === 'text' ? 'Generiraj predlog' : 'Generiraj opis slike'}
        </Button>
      </div>

      {/* Output Side */}
      <div className="relative flex flex-col justify-center">
        {generatedContent ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white p-8 rounded-lg border border-slate-200 shadow-lg h-full relative"
          >
            <div className="flex justify-between items-start mb-6 pb-4 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 font-serif">
                   Uredniški Predlog
                </h3>
                <span className="text-xs text-slate-400 uppercase tracking-wider">AI Generated</span>
              </div>
              <div className="flex space-x-2">
                 <button onClick={handleGenerate} className="p-2 hover:bg-slate-100 rounded text-slate-500 transition-colors" title="Regeneriraj">
                   <RefreshCw className="w-4 h-4" />
                 </button>
                 <button onClick={copyToClipboard} className="p-2 hover:bg-slate-100 rounded text-slate-500 transition-colors" title="Kopiraj">
                   <Copy className="w-4 h-4" />
                 </button>
              </div>
            </div>
            <div className="prose prose-slate text-slate-800 leading-relaxed whitespace-pre-line font-serif">
              {generatedContent}
            </div>
          </motion.div>
        ) : (
          <div className="hidden md:flex flex-col items-center justify-center text-slate-300 h-full border-2 border-dashed border-slate-200 rounded-lg bg-slate-50/50">
            {inputType === 'text' ? <Type className="w-12 h-12 mb-4 opacity-30" /> : <ImageIcon className="w-12 h-12 mb-4 opacity-30" />}
            <p className="font-serif italic text-slate-400">Čakam na vaš input...</p>
          </div>
        )}
      </div>
    </div>
  );
};