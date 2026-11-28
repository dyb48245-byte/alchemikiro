import React from 'react';
import { BookOpen, FlaskConical, Sparkles } from 'lucide-react';

interface GrimoireCoverProps {
  onOpen: () => void;
}

export const GrimoireCover: React.FC<GrimoireCoverProps> = ({ onOpen }) => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative">
      <div className="max-w-xl w-full rounded-2xl border-2 border-[#d4af37]/60 bg-gradient-to-b from-[#1a1424] via-[#100c17] to-[#09080d] p-8 sm:p-12 shadow-grimoire relative overflow-hidden text-center">
        {/* Ornate Gold Corner Brackets */}
        <div className="absolute top-3 left-3 w-10 h-10 border-t-2 border-l-2 border-[#d4af37]" />
        <div className="absolute top-3 right-3 w-10 h-10 border-t-2 border-r-2 border-[#d4af37]" />
        <div className="absolute bottom-3 left-3 w-10 h-10 border-b-2 border-l-2 border-[#d4af37]" />
        <div className="absolute bottom-3 right-3 w-10 h-10 border-b-2 border-r-2 border-[#d4af37]" />

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 text-[#f5d061] text-xs font-mono tracking-widest uppercase mb-6">
          <Sparkles className="w-3.5 h-3.5" /> Kiroween 2026 · Spec-Driven Grimoire
        </div>

        {/* Rotating Astrolabe Emblem */}
        <div className="relative w-36 h-36 mx-auto mb-7 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#d4af37]/60 animate-spin-slow" />
          <div className="absolute inset-3 rounded-full border border-[#f5d061]/50 animate-spin-reverse-slow" />
          <div className="w-20 h-20 rounded-full bg-[#1b1526] border border-[#d4af37] flex items-center justify-center shadow-goldGlow">
            <FlaskConical className="w-9 h-9 text-[#f5d061]" />
          </div>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] via-[#fff1b8] to-[#d4af37] mb-3">
          AlchemiKiro
        </h1>
        <p className="font-serif italic text-lg sm:text-xl text-[#d8ccb8] max-w-md mx-auto mb-8 leading-relaxed">
          “Ars Cheminformatica &amp; Divinatio ADMET” — An Illuminated Baroque Tome of 3D Molecular Conformation and Drug-Likeness Prophecy.
        </p>

        <button
          onClick={onOpen}
          className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-[#b88924] via-[#d4af37] to-[#b88924] text-[#09080d] font-display font-bold tracking-widest uppercase text-sm sm:text-base shadow-goldGlow hover:brightness-110 transition-all cursor-pointer"
        >
          <BookOpen className="w-5 h-5 transition-transform group-hover:scale-110" />
          Unseal the Grimoire
        </button>

        <div className="mt-8 pt-5 border-t border-[#d4af37]/20 flex items-center justify-center gap-6 text-xs font-mono text-stone-400">
          <span>3D WebGL Conformer</span>
          <span>•</span>
          <span>Client SMILES Engine</span>
          <span>•</span>
          <span>ADMET Oracle</span>
        </div>
      </div>
    </div>
  );
};
