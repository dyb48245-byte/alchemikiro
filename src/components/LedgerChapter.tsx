import React from 'react';
import { MoleculeEntry } from '../types/alchemy';

interface LedgerChapterProps {
  library: MoleculeEntry[];
  pageThemeClass: string;
  onSelect: (mol: MoleculeEntry) => void;
}

export const LedgerChapter: React.FC<LedgerChapterProps> = ({
  library,
  pageThemeClass,
  onSelect,
}) => {
  return (
    <section className={`lg:col-span-12 p-6 sm:p-8 ${pageThemeClass}`}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <span className="text-xs font-mono uppercase tracking-widest text-[#d4af37]">
            Chapter III · Comparative Physicochemical Ledger
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f0e2] mt-1">
            Lipinski &amp; ADMET Astrolabe Matrix
          </h2>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#d4af37]/30 bg-[#0b0911]/90">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-[#d4af37]/30 text-[#f5d061] bg-[#17131e]">
                <th className="p-3.5">Compound</th>
                <th className="p-3.5">Formula</th>
                <th className="p-3.5">MW (Da)</th>
                <th className="p-3.5">cLogP</th>
                <th className="p-3.5">TPSA (Å²)</th>
                <th className="p-3.5">RotB</th>
                <th className="p-3.5">HBD/HBA</th>
                <th className="p-3.5">BBB</th>
                <th className="p-3.5">QED</th>
                <th className="p-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-stone-200">
              {library.map((m) => (
                <tr key={m.id} className="hover:bg-[#d4af37]/10 transition">
                  <td className="p-3.5 font-serif text-base font-semibold text-[#f7f0e2]">
                    {m.name}
                  </td>
                  <td className="p-3.5 text-[#d4af37]">{m.formula}</td>
                  <td className="p-3.5">{m.descriptors.molecularWeight}</td>
                  <td className="p-3.5">{m.descriptors.logP}</td>
                  <td className="p-3.5">{m.descriptors.tpsa}</td>
                  <td className="p-3.5">{m.descriptors.rotatableBonds}</td>
                  <td className="p-3.5">
                    {m.descriptors.hbd} / {m.descriptors.hba}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2 py-0.5 rounded ${
                        m.descriptors.bbbPermeable
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-600/40'
                          : 'bg-zinc-900 text-stone-400 border border-white/10'
                      }`}
                    >
                      {m.descriptors.bbbPermeable ? 'YES' : 'NO'}
                    </span>
                  </td>
                  <td className="p-3.5 text-[#f5d061] font-bold">{m.descriptors.qedScore}</td>
                  <td className="p-3.5">
                    <button
                      onClick={() => onSelect(m)}
                      className="px-2.5 py-1 rounded bg-[#d4af37]/20 border border-[#d4af37]/50 text-[#f5d061] hover:bg-[#d4af37] hover:text-[#09080d] transition cursor-pointer"
                    >
                      Inspect 3D
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
