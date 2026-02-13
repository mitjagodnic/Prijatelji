import React, { useState, useEffect } from 'react';
import { Button } from '../ui/Button';
import { motion } from 'framer-motion';
import { Check, X, ArrowDown } from 'lucide-react';
import { Module } from '../../types';

interface Props {
  module: Module;
  onComplete: () => void;
}

export const LayerLearn: React.FC<Props> = ({ module, onComplete }) => {
  const [step, setStep] = useState(1);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  // Reset state when module changes
  useEffect(() => {
    setStep(1);
    setSelectedAnswer(null);
    setIsCorrect(null);
  }, [module.id]);

  const handleAnswerSelect = (id: number) => {
    setSelectedAnswer(id);
    setIsCorrect(id === 2); // Assuming option 2 is always correct for simplicity in this demo structure
  };

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2 && isCorrect) {
      onComplete();
    }
  };

  // --- CONTENT: Storydoing vs Storytelling (M1) ---
  const renderStorydoingContent = () => (
    <>
      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <div className="prose prose-slate bg-slate-50 p-8 rounded-lg border border-slate-200">
            <p className="font-serif text-xl text-slate-900 leading-relaxed">Pravilo: Ne povej, da si dober. Pokaži, kaj si naredil.</p>
            <div className="my-8 space-y-4">
               <div className="bg-white p-5 rounded-lg border border-red-100 flex items-start space-x-4 shadow-sm">
                  <X className="w-5 h-5 text-red-600 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-red-900 text-xs uppercase tracking-wider mb-2">Večina marketinga</h4>
                    <p className="text-slate-600 italic text-lg font-serif">"Ponosni smo, da lahko napovemo našo novo ekološko embalažo."</p>
                  </div>
               </div>
               <div className="bg-slate-900 p-5 rounded-lg border border-slate-800 flex items-start space-x-4 shadow-lg">
                  <Check className="w-5 h-5 text-white mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-2">Storydoing</h4>
                    <p className="text-slate-300 italic text-lg font-serif">"Ugotovili smo, da stara embalaža ustvari 2 toni odpadkov. Zato smo jo prejšnji torek zamenjali. Tukaj je video dokaz."</p>
                  </div>
               </div>
            </div>
            <p className="text-slate-600">Ljudje ne verjamejo več "napovedim". Verjamejo dejanjem. Temu pravimo <span className="font-bold text-slate-900">"Filter 'In kaj potem?'"</span>.</p>
          </div>
          <Button onClick={handleNext} className="w-full" size="lg">Razumem, testiraj me</Button>
        </motion.div>
      )}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <div className="bg-white p-8 rounded-lg border border-slate-200 shadow-sm">
            <h3 className="text-xl font-serif font-bold text-slate-900 mb-8">Izziv: Klikni naslov, ki je 'Storydoing'.</h3>
            <div className="space-y-4">
              <div onClick={() => handleAnswerSelect(1)} className={`p-6 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${selectedAnswer === 1 ? 'border-red-500 bg-red-50' : 'border-slate-200 hover:border-slate-400 hover:bg-slate-50'}`}>
                <span className={`font-serif text-lg ${selectedAnswer === 1 ? 'text-red-900' : 'text-slate-800'}`}>"Smo vodilni v industriji na področju zadovoljstva strank."</span>
                {selectedAnswer === 1 && <X className="w-6 h-6 text-red-500" />}
              </div>
              <div onClick={() => handleAnswerSelect(2)} className={`p-6 rounded-lg border transition-all cursor-pointer flex items-center justify-between ${selectedAnswer === 2 ? 'border-green-600 bg-green-50' : 'border-slate-200 hover:border-slate-400 hover:bg-slate-50'}`}>
                <span className={`font-serif text-lg ${selectedAnswer === 2 ? 'text-green-900' : 'text-slate-800'}`}>"Stranki smo vrnili denar 2 leti po nakupu. Tukaj je razlog, zakaj."</span>
                {selectedAnswer === 2 && <Check className="w-6 h-6 text-green-600" />}
              </div>
            </div>
          </div>
          <Button onClick={handleNext} disabled={selectedAnswer === null} className="w-full" variant={isCorrect ? 'primary' : 'secondary'} size="lg">
            {isCorrect ? 'Odlično! Zberi 50 XP' : 'Izberi odgovor'}
          </Button>
        </motion.div>
      )}
    </>
  );

  // --- CONTENT: Hermetic vs Heretic (M4) ---
  const renderHermeticContent = () => (
    <>
      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <div className="prose prose-slate bg-slate-50 p-6 rounded-lg border border-slate-200">
            <p className="text-slate-600 mb-4 font-serif text-lg">V sodobnem strokovnem diskurzu se soočamo z izzivom, kako prenesti znanje na širšo javnost. Poznamo dva ekstrema:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
               <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
                  <h4 className="font-bold text-slate-900 mb-2 uppercase tracking-wide text-xs">1. Hermetična komunikacija</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">Namenjena ozkemu krogu strokovnjakov. Bogata s tehničnimi izrazi, zaprta za zunanje opazovalce.</p>
               </div>
               <div className="bg-slate-900 p-6 rounded-lg border border-slate-800 shadow-lg">
                  <h4 className="font-bold text-white mb-2 uppercase tracking-wide text-xs">2. Heretična komunikacija</h4>
                  <p className="text-sm text-slate-300 leading-relaxed">Usmerjena k širši javnosti. Poenostavlja kompleksne vsebine, da postanejo razumljive laikom.</p>
               </div>
            </div>
          </div>
          <Button onClick={handleNext} className="w-full">Razumem, naprej na kviz!</Button>
        </motion.div>
      )}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
            <h3 className="text-xl font-serif font-bold text-slate-900 mb-6">Kateri tip komunikacije je najbolj primeren za nagovarjanje splošne javnosti?</h3>
            <div className="space-y-3">
              <div onClick={() => handleAnswerSelect(1)} className={`p-5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${selectedAnswer === 1 ? 'border-slate-400 bg-slate-100 text-slate-900' : 'border-slate-200 hover:border-slate-400 text-slate-600'}`}>
                <span className="font-medium">Hermetična komunikacija (strokovna, zaprta)</span>
                {selectedAnswer === 1 && <X className="w-5 h-5" />}
              </div>
              <div onClick={() => handleAnswerSelect(2)} className={`p-5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${selectedAnswer === 2 ? 'border-slate-900 bg-slate-50 text-slate-900' : 'border-slate-200 hover:border-slate-400 text-slate-600'}`}>
                <span className="font-medium">Heretična komunikacija (poljudna, odprta)</span>
                {selectedAnswer === 2 && <Check className="w-5 h-5 text-slate-900" />}
              </div>
            </div>
          </div>
          <Button onClick={handleNext} disabled={selectedAnswer === null} className="w-full">{isCorrect ? 'Končaj in zberi 50 XP' : 'Oddaj odgovor'}</Button>
        </motion.div>
      )}
    </>
  );

  // --- CONTENT: Be-Do-Say (M8) ---
  const renderBeDoSayContent = () => (
    <>
      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <div className="prose prose-slate bg-slate-50 p-6 rounded-lg border border-slate-200">
            <h3 className="text-2xl font-serif font-bold text-slate-900 mb-4">Obrnite lijak na glavo</h3>
            <p className="text-slate-600 text-lg mb-6">Tradicionalni marketing se začne z "Kaj rečemo?". Storydoing se začne z "Kdo smo?".</p>
            
            <div className="flex flex-col items-center space-y-3 my-8">
               <div className="w-full bg-slate-900 text-white p-5 rounded-lg text-center font-bold border border-slate-900 shadow-lg">
                  1. BODI (Being) - Tvoje poslanstvo
               </div>
               <ArrowDown className="text-slate-300" />
               <div className="w-full bg-white text-slate-900 p-5 rounded-lg text-center font-bold border border-slate-300">
                  2. NAREDI (Doing) - Tvoja dejanja
               </div>
               <ArrowDown className="text-slate-300" />
               <div className="w-full bg-slate-50 text-slate-500 p-5 rounded-lg text-center font-bold border border-slate-200 border-dashed">
                  3. POVEJ (Saying) - Tvoja komunikacija
               </div>
            </div>
            <p className="text-slate-500 text-sm italic border-t border-slate-200 pt-4">Primer: Red Bull ne dela samo oglasov (Povej). Red Bull organizira skok iz vesolja (Naredi), ker verjamejo v energijo in meje mogočega (Bodi).</p>
          </div>
          <Button onClick={handleNext} className="w-full">Razumem zaporedje!</Button>
        </motion.div>
      )}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
          <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
             <h3 className="text-xl font-serif font-bold text-slate-900 mb-6">Kaj je prvi korak v "Storydoing" strategiji?</h3>
             <div className="space-y-3">
              <div onClick={() => handleAnswerSelect(1)} className={`p-5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${selectedAnswer === 1 ? 'border-red-500 bg-red-50 text-red-900' : 'border-slate-200 hover:border-slate-400'}`}>
                <span>POVEJ: Napiši dobro sporočilo za javnost</span>
                {selectedAnswer === 1 && <X className="w-5 h-5 text-red-600" />}
              </div>
              <div onClick={() => handleAnswerSelect(2)} className={`p-5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${selectedAnswer === 2 ? 'border-green-600 bg-green-50 text-green-900' : 'border-slate-200 hover:border-slate-400'}`}>
                <span>BODI: Definiraj svoje poslanstvo in sovražnika</span>
                {selectedAnswer === 2 && <Check className="w-5 h-5 text-green-600" />}
              </div>
            </div>
          </div>
          <Button onClick={handleNext} disabled={selectedAnswer === null} className="w-full">{isCorrect ? 'Končaj in zberi 150 XP' : 'Preveri'}</Button>
        </motion.div>
      )}
    </>
  );

   // --- CONTENT: Laptop Revolution (M11) ---
  const renderLaptopRevolution = () => (
    <>
      {step === 1 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
           <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
              <h3 className="text-2xl font-serif font-bold text-slate-900 mb-4">Mit o opremi</h3>
              <p className="text-slate-600 mb-6 text-lg">Mislite, da potrebujete studio za 15.000 €? Podatki kažejo drugače. "Lo-Fi" (nizka produkcija) video vsebine imajo 40% večjo gledanost.</p>
              
              <div className="grid grid-cols-2 gap-6 my-6">
                 <div className="border border-slate-200 p-4 rounded-lg bg-white opacity-50">
                    <span className="block font-bold text-slate-400 mb-2 uppercase tracking-wide text-xs">Ne rabiš</span>
                    <ul className="text-sm text-slate-400 list-disc pl-4 space-y-1">
                       <li>DSLR kamere</li>
                       <li>Boom mikrofona</li>
                       <li>Studijskih luči</li>
                    </ul>
                 </div>
                 <div className="border border-slate-900 bg-white p-4 rounded-lg shadow-md">
                    <span className="block font-bold text-slate-900 mb-2 uppercase tracking-wide text-xs">Rabiš samo</span>
                    <ul className="text-sm text-slate-900 list-disc pl-4 space-y-1 font-medium">
                       <li>Prenosnik (Webcam)</li>
                       <li>Okno (Luč)</li>
                       <li>Slušalke (Zvok)</li>
                    </ul>
                 </div>
              </div>
              <p className="text-sm font-bold text-slate-900 border-l-4 border-slate-900 pl-4 py-2 bg-white">Zakaj? Ker visoka produkcija kriči "OGLAS!". Nizka produkcija pravi "RESNICA".</p>
           </div>
           <Button onClick={handleNext} className="w-full">Naprej</Button>
        </motion.div>
      )}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
           <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
             <h3 className="text-xl font-serif font-bold text-slate-900 mb-6">Katera nastavitev je boljša za zaupanje?</h3>
             <div className="space-y-3">
              <div onClick={() => handleAnswerSelect(1)} className={`p-5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${selectedAnswer === 1 ? 'border-red-500 bg-red-50 text-red-900' : 'border-slate-200 hover:border-slate-400'}`}>
                <span>Studio z zelenim ozadjem in makeup-om</span>
                {selectedAnswer === 1 && <X className="w-5 h-5 text-red-600" />}
              </div>
              <div onClick={() => handleAnswerSelect(2)} className={`p-5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${selectedAnswer === 2 ? 'border-green-600 bg-green-50 text-green-900' : 'border-slate-200 hover:border-slate-400'}`}>
                <span>Spletna kamera, naravna svetloba in domača pisarna</span>
                {selectedAnswer === 2 && <Check className="w-5 h-5 text-green-600" />}
              </div>
            </div>
          </div>
          <Button onClick={handleNext} disabled={selectedAnswer === null} className="w-full">{isCorrect ? 'Končaj in zberi 75 XP' : 'Preveri'}</Button>
        </motion.div>
      )}
    </>
  );

  return (
    <div className="max-w-2xl mx-auto py-6">
      <div className="mb-8 border-b border-slate-100 pb-6">
        <span className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2 block">Mikro-lekcija</span>
        <h2 className="text-3xl font-serif font-bold text-slate-900 mb-2">{module.title}</h2>
      </div>
      
      {/* Dynamic Content Switching */}
      {module.id === 'm1' && renderStorydoingContent()}
      {module.id === 'm4' && renderHermeticContent()}
      {module.id === 'm8' && renderBeDoSayContent()}
      {module.id === 'm11' && renderLaptopRevolution()}

      {/* Fallback for other modules */}
      {!['m1', 'm4', 'm8', 'm11'].includes(module.id) && (
         <div className="bg-slate-50 p-12 rounded-lg border border-slate-200 text-center">
            <h3 className="text-xl font-serif font-bold text-slate-900 mb-3">Vsebina v pripravi</h3>
            <p className="text-slate-600 mb-8">Uredništvo trenutno pripravlja gradivo za ta modul.</p>
            <Button onClick={onComplete} variant="outline">Označi kot prebrano (Demo)</Button>
         </div>
      )}
    </div>
  );
};