import React from 'react';
import { Flame, Layers, Sparkles } from 'lucide-react';

interface KiroArchitectureChapterProps {
  pageThemeClass: string;
}

export const KiroArchitectureChapter: React.FC<KiroArchitectureChapterProps> = ({
  pageThemeClass,
}) => {
  return (
    <section className={`lg:col-span-12 p-6 sm:p-8 ${pageThemeClass}`}>
      <div className="max-w-4xl mx-auto space-y-5">
        <div>
          <span className="text-xs font-mono uppercase tracking-widest text-[#d4af37]">
            Chapter IV · Built with Kiro IDE for Kiroween 2026
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f0e2] mt-1">
            Spec-Driven Architecture &amp; `.kiro` Workflow
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-[#0d0b14]/90 border border-[#d4af37]/35">
            <div className="flex items-center gap-2 font-mono text-xs text-[#f5d061] mb-2">
              <Layers className="w-4 h-4" /> .kiro/specs/
            </div>
            <p className="font-serif text-base text-stone-300 leading-relaxed">
              Structured EARS requirements, Mermaid architecture design, and incremental tasks governing the pooled 3D WebGL stage, Tarjan bridge analyzer, and client-side SMILES engine.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0d0b14]/90 border border-[#d4af37]/35">
            <div className="flex items-center gap-2 font-mono text-xs text-[#f5d061] mb-2">
              <Sparkles className="w-4 h-4" /> .kiro/steering/
            </div>
            <p className="font-serif text-base text-stone-300 leading-relaxed">
              Enforces the Dark Baroque Grimoire color system (
              <code className="text-xs text-[#d4af37]">#09080d</code> obsidian,{' '}
              <code className="text-xs text-[#d4af37]">#d4af37</code> burnished gold), GPU memory disposal, and zero-backend resilience across every module.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0d0b14]/90 border border-[#d4af37]/35">
            <div className="flex items-center gap-2 font-mono text-xs text-[#f5d061] mb-2">
              <Flame className="w-4 h-4" /> .kiro/hooks/
            </div>
            <p className="font-serif text-base text-stone-300 leading-relaxed">
              Automated <code className="text-xs text-[#d4af37]">fileEdited</code> agent hook auditing TypeScript strictness, GPU cleanup, and Baroque palette compliance on every save.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0911]/90 border border-white/10 font-mono text-xs text-stone-300 leading-relaxed space-y-1">
          <div className="text-[#f5d061] mb-1">Category Alignment — Kiroween 2026:</div>
          <div>
            • <strong>Costume Contest:</strong> Transforms clinical cheminformatics into an illuminated 3D Baroque grimoire with directional golden stardust page flips, procedural Web Audio chimes, and glowing arcane circles.
          </div>
          <div>
            • <strong>Frankenstein:</strong> Fuses real medicinal chemistry descriptors (SMILES parsing, Tarjan-bridge rotatable bonds, Hill formulas, cLogP, Ertl TPSA, Lipinski RO5, structural alerts) with dark-fantasy divination.
          </div>
        </div>
      </div>
    </section>
  );
};
