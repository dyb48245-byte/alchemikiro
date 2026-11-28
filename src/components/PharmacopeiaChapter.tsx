import React from 'react';
import { MoleculeEntry } from '../types/alchemy';

interface PharmacopeiaChapterProps {
  library: MoleculeEntry[];
  pageThemeClass: string;
  onSelect: (mol: MoleculeEntry) => void;
}

export const PharmacopeiaChapter: React.FC<PharmacopeiaChapterProps> = ({
  library,
  pageThemeClass,
  onSelect,
}) => {
  return (
    <section className={`lg:col-span-12 p-6 sm:p-8 ${pageThemeClass}`}>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-6">
          <span className="text-xs font-mono uppercase tracking-widest text-[#d4af37]">
            Chapter II · Illuminated Materia Medica
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f0e2] mt-1">
            The Grand Pharmacopeia Codex
          </h2>
          <p className="font-serif italic text-lg text-stone-300 mt-1">
            Select any inscribed therapeutic specimen to summon its 3D conformation onto the Transmutation Altar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {library.map((mol) => (
            <div
              key={mol.id}
              onClick={() => onSelect(mol)}
              className="group p-4 rounded-xl bg-[#0d0b14]/90 border border-[#3b2f4a] hover:border-[#f5d061] transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[#d4af37] mb-1">
                  <span>{mol.formula}</span>
                  <span>QED {mol.descriptors.qedScore}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#f7f0e2] group-hover:text-[#f5d061]">
                  {mol.name}
                </h3>
                <div className="text-xs font-mono text-stone-400 mb-2">
                  {mol.therapeuticClass}
                </div>
                <p className="font-serif text-base text-stone-300 leading-snug mb-3">
                  {mol.lore}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-stone-400">
                <span>MW: {mol.descriptors.molecularWeight}</span>
                <span>cLogP: {mol.descriptors.logP}</span>
                <span className="text-[#f5d061] group-hover:underline">Summon →</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
