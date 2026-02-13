import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Calendar, Video, MapPin, Check, ChevronRight, ArrowLeft, CreditCard } from 'lucide-react';
import { Button } from './ui/Button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
}

type DurationOption = {
  id: string;
  label: string;
  minutes: number;
  price: number;
  description: string;
};

const DURATIONS: DurationOption[] = [
  { id: '15min', label: 'Hitri posvet', minutes: 15, price: 0, description: 'Spoznavni klic ali hitro vprašanje.' },
  { id: '30min', label: 'Analiza stanja', minutes: 30, price: 0, description: 'Pregled vaših trenutnih izzivov.' },
  { id: '60min', label: 'Strateška ura', minutes: 60, price: 165, description: 'Poglobljeno svetovanje (165 €/h).' },
  { id: '4h', label: 'Pol delovnega dne', minutes: 240, price: 660, description: 'Delavnica ali intenzivno delo.' },
  { id: '8h', label: 'Cel delovni dan', minutes: 480, price: 1320, description: 'Hackathon ali "Done-for-you" dan.' },
];

const TIME_SLOTS = ['09:00', '11:00', '13:00', '15:00'];

// Helper to get next 14 weekdays
const getAvailableDays = () => {
  const days = [];
  let current = new Date();
  let count = 0;
  while (count < 10) {
    current.setDate(current.getDate() + 1);
    // 0 = Sun, 6 = Sat
    if (current.getDay() !== 0 && current.getDay() !== 6) {
      days.push(new Date(current));
      count++;
    }
  }
  return days;
};

export const BookingModal: React.FC<Props> = ({ isOpen, onClose, userEmail }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedDuration, setSelectedDuration] = useState<DurationOption | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [meetingType, setMeetingType] = useState<'video' | 'live'>('video');
  const [locationType, setLocationType] = useState<'hq' | 'custom'>('hq');
  const [customLocation, setCustomLocation] = useState('');

  const availableDays = getAvailableDays();

  const handleClose = () => {
    setStep(1);
    setSelectedDuration(null);
    setSelectedDate(null);
    setSelectedTime(null);
    onClose();
  };

  const handleConfirm = () => {
    // Here you would normally send data to API/Calendar
    setStep(4); // Success view
    setTimeout(() => {
        handleClose();
    }, 3000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-serif font-bold">Rezervacija termina</h2>
            <p className="text-xs text-slate-400 uppercase tracking-widest">Svetovanje & Produkcija</p>
          </div>
          <button onClick={handleClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-grow">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: DURATION */}
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h3 className="text-lg font-bold text-slate-900 mb-4 font-serif">1. Izberite obseg sodelovanja</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {DURATIONS.map((opt) => (
                    <div 
                      key={opt.id}
                      onClick={() => { setSelectedDuration(opt); setStep(2); }}
                      className="border border-slate-200 rounded-lg p-5 cursor-pointer hover:border-slate-900 hover:bg-slate-50 transition-all group relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-slate-900 group-hover:text-black">{opt.label}</span>
                        {opt.price === 0 ? (
                          <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide">Brezplačno</span>
                        ) : (
                          <span className="bg-slate-100 text-slate-900 text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide">{opt.price} €</span>
                        )}
                      </div>
                      <div className="flex items-center text-sm text-slate-500 mb-2">
                        <Clock className="w-4 h-4 mr-1.5" />
                        {opt.minutes} min
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{opt.description}</p>
                      
                      {/* Selection Arrow */}
                      <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                        <ChevronRight className="w-5 h-5 text-slate-900" />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* STEP 2: DATE & TIME */}
            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center space-x-2 mb-4">
                  <button onClick={() => setStep(1)} className="text-slate-400 hover:text-slate-900"><ArrowLeft className="w-5 h-5" /></button>
                  <h3 className="text-lg font-bold text-slate-900 font-serif">2. Izberite termin</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Days Column */}
                  <div className="md:col-span-2">
                     <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Datum</label>
                     <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {availableDays.map((date) => {
                          const isSelected = selectedDate?.toDateString() === date.toDateString();
                          return (
                            <button
                              key={date.toISOString()}
                              onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                              className={`p-2 rounded border text-center text-sm transition-all
                                ${isSelected 
                                  ? 'bg-slate-900 text-white border-slate-900' 
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                                }
                              `}
                            >
                              <span className="block text-[10px] uppercase font-bold opacity-60">
                                {date.toLocaleDateString('sl-SI', { weekday: 'short' })}
                              </span>
                              <span className="block font-bold text-lg">
                                {date.getDate()}
                              </span>
                            </button>
                          );
                        })}
                     </div>
                  </div>

                  {/* Hours Column */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Ura</label>
                    <div className="space-y-2">
                       {TIME_SLOTS.map((time) => {
                         const isSelected = selectedTime === time;
                         return (
                           <button
                              key={time}
                              disabled={!selectedDate}
                              onClick={() => setSelectedTime(time)}
                              className={`w-full p-3 rounded border text-center text-sm font-bold transition-all flex items-center justify-center
                                ${!selectedDate ? 'opacity-30 cursor-not-allowed bg-slate-50 border-slate-100' :
                                  isSelected 
                                  ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                                  : 'bg-white text-slate-900 border-slate-200 hover:border-slate-400'
                                }
                              `}
                           >
                             <Clock className="w-4 h-4 mr-2" />
                             {time}
                           </button>
                         )
                       })}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                   <Button 
                      disabled={!selectedDate || !selectedTime} 
                      onClick={() => setStep(3)}
                   >
                     Naprej: Lokacija
                   </Button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: LOCATION & REVIEW */}
            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center space-x-2 mb-4">
                  <button onClick={() => setStep(2)} className="text-slate-400 hover:text-slate-900"><ArrowLeft className="w-5 h-5" /></button>
                  <h3 className="text-lg font-bold text-slate-900 font-serif">3. Lokacija in Potrditev</h3>
                </div>

                {/* Location Toggles */}
                <div className="grid grid-cols-2 gap-4">
                   <div 
                      onClick={() => setMeetingType('video')}
                      className={`p-4 rounded-lg border-2 cursor-pointer flex flex-col items-center justify-center space-y-2 transition-all
                        ${meetingType === 'video' ? 'border-slate-900 bg-slate-50' : 'border-slate-100 hover:border-slate-300'}
                      `}
                   >
                      <Video className={`w-8 h-8 ${meetingType === 'video' ? 'text-slate-900' : 'text-slate-400'}`} />
                      <span className="font-bold text-sm">Video klic</span>
                      <span className="text-xs text-slate-500">Google Meet</span>
                   </div>

                   <div 
                      onClick={() => setMeetingType('live')}
                      className={`p-4 rounded-lg border-2 cursor-pointer flex flex-col items-center justify-center space-y-2 transition-all
                        ${meetingType === 'live' ? 'border-slate-900 bg-slate-50' : 'border-slate-100 hover:border-slate-300'}
                      `}
                   >
                      <MapPin className={`w-8 h-8 ${meetingType === 'live' ? 'text-slate-900' : 'text-slate-400'}`} />
                      <span className="font-bold text-sm">V živo</span>
                      <span className="text-xs text-slate-500">Osebno srečanje</span>
                   </div>
                </div>

                {/* Custom Location Input if Live */}
                {meetingType === 'live' && (
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 space-y-3">
                     <label className="flex items-center space-x-3 cursor-pointer">
                        <input 
                          type="radio" 
                          name="loc" 
                          checked={locationType === 'hq'} 
                          onChange={() => setLocationType('hq')} 
                          className="accent-slate-900 w-4 h-4"
                        />
                        <span className="text-sm font-medium">Naša pisarna (Dobre zgodbe, Ljubljana)</span>
                     </label>
                     <label className="flex items-center space-x-3 cursor-pointer">
                        <input 
                          type="radio" 
                          name="loc" 
                          checked={locationType === 'custom'} 
                          onChange={() => setLocationType('custom')}
                          className="accent-slate-900 w-4 h-4"
                        />
                        <span className="text-sm font-medium">Vaša lokacija</span>
                     </label>
                     {locationType === 'custom' && (
                       <input 
                          type="text" 
                          placeholder="Vnesite naslov..."
                          className="w-full p-2 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                          value={customLocation}
                          onChange={(e) => setCustomLocation(e.target.value)}
                       />
                     )}
                  </div>
                )}

                {/* Summary Card */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-5">
                   <h4 className="font-bold font-serif text-slate-900 mb-4 border-b border-yellow-200 pb-2">Povzetek rezervacije</h4>
                   <div className="space-y-2 text-sm text-slate-800">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Storitev:</span>
                        <span className="font-bold">{selectedDuration?.label} ({selectedDuration?.minutes} min)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Termin:</span>
                        <span className="font-bold">
                          {selectedDate?.toLocaleDateString('sl-SI')} ob {selectedTime}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Lokacija:</span>
                        <span>
                          {meetingType === 'video' ? 'Video klic' : locationType === 'hq' ? 'Dobre zgodbe HQ' : customLocation || 'Vaša lokacija'}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-yellow-200 mt-2">
                        <span className="font-bold text-slate-900">Cena:</span>
                        <span className="font-bold text-slate-900">
                           {selectedDuration?.price === 0 ? 'Brezplačno' : `${selectedDuration?.price} € + DDV`}
                        </span>
                      </div>
                   </div>
                </div>

                <Button onClick={handleConfirm} className="w-full" size="lg">
                  Potrdi rezervacijo
                </Button>
              </motion.div>
            )}

            {/* STEP 4: SUCCESS */}
            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-10 text-center space-y-4"
              >
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
                  <Check className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-slate-900">Rezervirano!</h3>
                <p className="text-slate-600 max-w-xs mx-auto">
                  Potrditev smo poslali na <strong>{userEmail}</strong>. Vabilo za koledar bo prispelo v kratkem.
                </p>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};