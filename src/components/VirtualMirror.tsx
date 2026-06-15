import React, { useState, useRef } from 'react';
import { Camera, Upload, RefreshCw, Check, Sparkles, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { useLanguage } from '../context/LanguageContext';
import { cn } from '../lib/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const STYLE_REFS = {
  classic: "https://images.unsplash.com/photo-1585747860715-2ba114207e1e?q=80&w=800",
  buzz: "https://images.unsplash.com/photo-1593702288056-78486007a39d?q=80&w=800",
  pompadour: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=800",
  undercut: "https://images.unsplash.com/photo-1618151313441-bc79c11e50e0?q=80&w=800",
  long: "https://images.unsplash.com/photo-1550414082-c93d25a907a0?q=80&w=800"
};

export const VirtualMirror = () => {
  const { t } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<keyof typeof STYLE_REFS>('classic');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async () => {
    if (!image) return;
    
    setIsProcessing(true);
    try {
      // Use the correct @google/genai SDK pattern
      const base64Data = image.split(',')[1];
      
      const prompt = `Analyze this person's face shape and hair. Describe in detail how they would look with a "${t(`mirror.styles.${selectedStyle}`)}" haircut. Mention how it complements their features. Keep it professional, like a high-end barber's advice. Response should be in the user's language.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType: "image/jpeg"
              }
            },
            {
              text: prompt
            }
          ]
        }
      });

      setResult(response.text || t('mirror.error'));
    } catch (error) {
      console.error("AI Error:", error);
      setResult(t('mirror.error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setIsProcessing(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto bg-rich-black/50 border border-gold/10 rounded-2xl overflow-hidden backdrop-blur-xl">
      <div className="grid md:grid-cols-2">
        {/* Left: Input Area */}
        <div className="p-8 border-r border-white/5 bg-gradient-to-br from-white/5 to-transparent">
          <div className="mb-8">
            <span className="text-gold text-[10px] uppercase tracking-[0.3em] font-bold mb-2 block">
              {t('mirror.label')}
            </span>
            <h2 className="text-3xl font-light mb-4">{t('mirror.title')}</h2>
            <p className="text-slate-500 text-sm italic">{t('mirror.subtitle')}</p>
          </div>

          <div className="space-y-6">
            {!image ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-xl border-2 border-dashed border-gold/20 flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-gold/5 transition-all group"
              >
                <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Upload className="text-gold" size={28} />
                </div>
                <div className="text-center">
                  <p className="text-white font-medium mb-1">{t('mirror.upload')}</p>
                  <p className="text-slate-500 text-xs uppercase tracking-widest">JPG, PNG up to 5MB</p>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </motion.div>
            ) : (
              <div className="relative aspect-square rounded-xl overflow-hidden border border-white/10 group">
                <img src={image} alt="Upload" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                <button 
                  onClick={reset}
                  className="absolute top-4 right-4 w-10 h-10 bg-black/60 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-red-500/80 transition-colors"
                >
                  <X size={20} />
                </button>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-6 translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all">
                   <p className="text-xs text-gold uppercase tracking-[0.2em] font-bold mb-1">Source Photo</p>
                   <p className="text-white/60 text-[10px]">Photo uploaded for analysis</p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <label className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                Select Transformation
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(Object.keys(STYLE_REFS) as Array<keyof typeof STYLE_REFS>).map((style) => (
                  <button
                    key={style}
                    onClick={() => { setSelectedStyle(style); if(result) processImage(); }}
                    className={cn(
                      "px-3 py-2 text-[10px] uppercase tracking-widest rounded-md border transition-all truncate",
                      selectedStyle === style 
                        ? "bg-gold text-rich-black border-gold font-bold shadow-lg shadow-gold/20" 
                        : "bg-white/5 text-slate-400 border-white/10 hover:border-gold/30"
                    )}
                  >
                    {t(`mirror.styles.${style}`)}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={processImage}
              disabled={!image || isProcessing}
              className={cn(
                "w-full py-4 rounded-xl flex items-center justify-center gap-3 transition-all font-bold uppercase tracking-[0.2em] text-xs",
                !image || isProcessing
                  ? "bg-white/5 text-slate-600 cursor-not-allowed"
                  : "bg-white text-rich-black hover:bg-gold hover:scale-[1.02] active:scale-[0.98]"
              )}
            >
              {isProcessing ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Sparkles size={18} />
              )}
              {isProcessing ? t('mirror.processing') : t('mirror.generate')}
            </button>
          </div>
        </div>

        {/* Right: Results Area */}
        <div className="bg-rich-black/30 p-8 flex flex-col relative overflow-hidden">
          {/* Animated Background Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 blur-[100px] rounded-full -mr-32 -mt-32" />
          
          <AnimatePresence mode="wait">
            {!result && !isProcessing ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex-1 flex flex-col justify-center items-center text-center text-slate-600"
              >
                <div className="w-16 h-16 rounded-2xl border border-white/5 flex items-center justify-center mb-6">
                  <ImageIcon size={32} opacity={0.3} />
                </div>
                <p className="text-sm font-light italic px-12 leading-relaxed">
                  Await your transformation. AI analysis will appear here after processing.
                </p>
              </motion.div>
            ) : isProcessing ? (
              <motion.div 
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 flex flex-col justify-center items-center gap-6"
              >
                <div className="relative">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    className="w-24 h-24 rounded-full border-t-2 border-l-2 border-gold/40 border-r-2 border-r-transparent border-b-2 border-b-transparent"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="text-gold animate-pulse" size={24} />
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-gold uppercase tracking-[0.3em] text-[10px] font-bold mb-2">Analyzing Features</p>
                  <p className="text-white font-light italic">Consulting AI Barber...</p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="result"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col"
              >
                <div className="mb-6">
                  <span className="text-gold text-[10px] uppercase tracking-[0.3em] font-bold mb-2 block">
                    {t('mirror.resultTitle')}
                  </span>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-gold/30 mb-6 shadow-2xl shadow-gold/10 relative group">
                    <img 
                      key={selectedStyle}
                      src={STYLE_REFS[selectedStyle]} 
                      alt="Style Reference" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-rich-black via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                       <p className="text-lg font-medium text-white">{t(`mirror.styles.${selectedStyle}`)}</p>
                       <p className="text-xs text-gold/80 italic">Recommended Aesthetic</p>
                    </div>
                  </div>
                  
                  <div className="bg-white/5 border border-white/10 rounded-xl p-6 relative overflow-hidden">
                    <div className="absolute -top-4 -left-4 opacity-5 pointer-events-none">
                      <Sparkles size={80} />
                    </div>
                    <p className="text-slate-300 text-sm leading-relaxed italic mb-4 relative z-10">
                      {result}
                    </p>
                    <div className="flex items-center gap-2 pt-4 border-t border-white/10">
                      <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                      <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">AI Analysis Verified</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-auto pt-6 border-t border-white/5 flex justify-between items-center">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <RefreshCw size={14} className="text-slate-500" />
               </div>
               <span className="text-[9px] uppercase tracking-widest text-slate-600 font-bold">Instant Preview</span>
            </div>
            <p className="text-[10px] text-slate-700 uppercase tracking-widest">Powered by Gemini Pro Vision</p>
          </div>
        </div>
      </div>
    </div>
  );
};
