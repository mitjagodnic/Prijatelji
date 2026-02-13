import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Image as ImageIcon, FileOutput, Upload, Download, RefreshCw, Slider, Wand2 } from 'lucide-react';
import { Button } from './ui/Button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

type ToolTab = 'editor' | 'converter';

export const ToolsModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<ToolTab>('editor');

  // Editor State
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [filters, setFilters] = useState({ brightness: 100, contrast: 100, grayscale: 0, sepia: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Converter State
  const [convertFile, setConvertFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState('pdf');
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [conversionComplete, setConversionComplete] = useState(false);

  // --- EDITOR LOGIC ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setSelectedImage(url);
      setFilters({ brightness: 100, contrast: 100, grayscale: 0, sepia: 0 });
    }
  };

  const resetEditor = () => {
    setSelectedImage(null);
    setFilters({ brightness: 100, contrast: 100, grayscale: 0, sepia: 0 });
  };

  // --- CONVERTER LOGIC ---
  const handleConvertUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setConvertFile(e.target.files[0]);
      setConversionComplete(false);
      setProgress(0);
    }
  };

  const startConversion = () => {
    setIsConverting(true);
    setProgress(0);
    
    // Simulate progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsConverting(false);
          setConversionComplete(true);
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: -20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -20 }}
        className="relative w-full max-w-4xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col h-[80vh] max-h-[700px]"
      >
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center flex-shrink-0">
          <div className="flex items-center space-x-3">
             <div className="bg-white/10 p-2 rounded">
                <Wand2 className="w-5 h-5 text-white" />
             </div>
             <div>
                <h2 className="text-xl font-serif font-bold">Uredniška Orodja</h2>
                <p className="text-xs text-slate-400 uppercase tracking-widest">Freebies</p>
             </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs & Content Container */}
        <div className="flex flex-grow overflow-hidden">
          
          {/* Sidebar Tabs */}
          <div className="w-64 bg-slate-50 border-r border-slate-200 p-4 space-y-2 flex-shrink-0">
             <button 
                onClick={() => setActiveTab('editor')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-bold transition-all
                  ${activeTab === 'editor' ? 'bg-white shadow-sm text-slate-900 border border-slate-200' : 'text-slate-500 hover:bg-slate-100'}
                `}
             >
                <ImageIcon className="w-5 h-5" />
                <span>Mini Foto Studio</span>
             </button>
             <button 
                onClick={() => setActiveTab('converter')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-bold transition-all
                  ${activeTab === 'converter' ? 'bg-white shadow-sm text-slate-900 border border-slate-200' : 'text-slate-500 hover:bg-slate-100'}
                `}
             >
                <FileOutput className="w-5 h-5" />
                <span>Univerzalni Konverter</span>
             </button>

             <div className="mt-auto pt-8 px-2">
                <p className="text-xs text-slate-400 leading-relaxed font-serif italic">
                   "Dobre zgodbe potrebujejo dobra orodja. Uporabite jih za hitre popravke brez odpiranja Photoshopa."
                </p>
             </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-grow bg-white p-8 overflow-y-auto">
             
             {/* --- PHOTO EDITOR --- */}
             {activeTab === 'editor' && (
                <div className="h-full flex flex-col">
                   {!selectedImage ? (
                      <div className="flex-grow flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors">
                         <ImageIcon className="w-16 h-16 text-slate-300 mb-4" />
                         <h3 className="text-lg font-bold text-slate-900 mb-2 font-serif">Naložite fotografijo</h3>
                         <p className="text-slate-500 text-sm mb-6">Podpiramo JPG, PNG in WebP</p>
                         <Button onClick={() => fileInputRef.current?.click()}>
                            <Upload className="w-4 h-4 mr-2" />
                            Izberi datoteko
                         </Button>
                         <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleImageUpload} 
                            accept="image/*" 
                            className="hidden" 
                         />
                      </div>
                   ) : (
                      <div className="h-full flex flex-col">
                         <div className="flex justify-between items-center mb-4">
                            <h3 className="font-serif font-bold text-lg">Urejanje</h3>
                            <div className="flex space-x-2">
                               <Button variant="ghost" size="sm" onClick={resetEditor}>
                                  <RefreshCw className="w-4 h-4 mr-2" /> Ponastavi
                               </Button>
                               <Button size="sm" onClick={() => alert("Prenos slike (simulacija)")}>
                                  <Download className="w-4 h-4 mr-2" /> Shrani
                               </Button>
                            </div>
                         </div>
                         
                         <div className="flex-grow flex space-x-6 overflow-hidden">
                            {/* Image Preview */}
                            <div className="flex-grow bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden border border-slate-200 p-4">
                               <img 
                                  src={selectedImage} 
                                  alt="Preview" 
                                  className="max-h-full max-w-full object-contain shadow-lg"
                                  style={{
                                     filter: `brightness(${filters.brightness}%) contrast(${filters.contrast}%) grayscale(${filters.grayscale}%) sepia(${filters.sepia}%)`
                                  }}
                               />
                            </div>

                            {/* Controls */}
                            <div className="w-64 space-y-6 flex-shrink-0 pt-2">
                               <div>
                                  <label className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    Svetlost <span>{filters.brightness}%</span>
                                  </label>
                                  <input 
                                    type="range" min="0" max="200" 
                                    value={filters.brightness} 
                                    onChange={(e) => setFilters({...filters, brightness: Number(e.target.value)})}
                                    className="w-full accent-slate-900 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                  />
                               </div>
                               <div>
                                  <label className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    Kontrast <span>{filters.contrast}%</span>
                                  </label>
                                  <input 
                                    type="range" min="0" max="200" 
                                    value={filters.contrast} 
                                    onChange={(e) => setFilters({...filters, contrast: Number(e.target.value)})}
                                    className="w-full accent-slate-900 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                  />
                               </div>
                               <div>
                                  <label className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    Črno-Belo <span>{filters.grayscale}%</span>
                                  </label>
                                  <input 
                                    type="range" min="0" max="100" 
                                    value={filters.grayscale} 
                                    onChange={(e) => setFilters({...filters, grayscale: Number(e.target.value)})}
                                    className="w-full accent-slate-900 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                  />
                               </div>
                               <div>
                                  <label className="flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    Sepia <span>{filters.sepia}%</span>
                                  </label>
                                  <input 
                                    type="range" min="0" max="100" 
                                    value={filters.sepia} 
                                    onChange={(e) => setFilters({...filters, sepia: Number(e.target.value)})}
                                    className="w-full accent-slate-900 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                                  />
                               </div>
                            </div>
                         </div>
                      </div>
                   )}
                </div>
             )}

             {/* --- CONVERTER --- */}
             {activeTab === 'converter' && (
                <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto">
                   <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-8 text-center">
                      <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-200 shadow-sm">
                         <FileOutput className="w-8 h-8 text-slate-900" />
                      </div>
                      <h3 className="text-xl font-serif font-bold text-slate-900 mb-2">Konvertiraj datoteko</h3>
                      <p className="text-slate-500 text-sm mb-8">Podpiramo slike, dokumente in video.</p>
                      
                      {!convertFile ? (
                         <div className="space-y-4">
                            <label className="block w-full cursor-pointer bg-white border border-slate-300 hover:border-slate-900 text-slate-700 font-bold py-3 px-4 rounded-lg transition-all border-dashed border-2">
                               <span className="flex items-center justify-center">
                                  <Upload className="w-4 h-4 mr-2" /> Izberi datoteko
                               </span>
                               <input type="file" className="hidden" onChange={handleConvertUpload} />
                            </label>
                            <p className="text-xs text-slate-400">Max velikost: 50MB</p>
                         </div>
                      ) : (
                         <div className="space-y-6">
                            <div className="bg-white p-3 rounded border border-slate-200 flex items-center justify-between text-sm">
                               <span className="font-bold truncate max-w-[200px]">{convertFile.name}</span>
                               <span className="text-slate-400 text-xs">{(convertFile.size / 1024 / 1024).toFixed(2)} MB</span>
                            </div>

                            {!conversionComplete ? (
                               <>
                                 <div className="flex items-center justify-center space-x-3">
                                    <span className="text-sm font-bold text-slate-600">Pretvori v:</span>
                                    <select 
                                       className="p-2 border border-slate-300 rounded bg-white text-sm focus:ring-2 focus:ring-slate-900 outline-none"
                                       value={targetFormat}
                                       onChange={(e) => setTargetFormat(e.target.value)}
                                       disabled={isConverting}
                                    >
                                       <option value="pdf">PDF Dokument</option>
                                       <option value="jpg">JPG Slika</option>
                                       <option value="png">PNG Slika</option>
                                       <option value="mp4">MP4 Video</option>
                                       <option value="mp3">MP3 Avdio</option>
                                    </select>
                                 </div>

                                 {isConverting ? (
                                    <div className="space-y-2">
                                       <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                                          <motion.div 
                                             className="h-full bg-slate-900"
                                             initial={{ width: 0 }}
                                             animate={{ width: `${progress}%` }}
                                          />
                                       </div>
                                       <p className="text-xs text-slate-500 animate-pulse">Obdelujem...</p>
                                    </div>
                                 ) : (
                                    <Button onClick={startConversion} className="w-full">
                                       Začni pretvorbo
                                    </Button>
                                 )}
                               </>
                            ) : (
                               <div className="space-y-4">
                                  <div className="text-green-600 flex items-center justify-center space-x-2 bg-green-50 p-3 rounded-lg border border-green-100">
                                     <RefreshCw className="w-4 h-4" />
                                     <span className="font-bold text-sm">Uspešno pretvorjeno!</span>
                                  </div>
                                  <Button className="w-full" onClick={() => alert("Prenos datoteke (simulacija)")}>
                                     <Download className="w-4 h-4 mr-2" /> Prenesi {targetFormat.toUpperCase()}
                                  </Button>
                                  <button onClick={() => setConvertFile(null)} className="text-xs text-slate-400 hover:text-slate-900 underline">
                                     Pretvori drugo datoteko
                                  </button>
                               </div>
                            )}
                         </div>
                      )}
                   </div>
                </div>
             )}

          </div>
        </div>
      </motion.div>
    </div>
  );
};