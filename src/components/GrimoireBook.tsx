import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Flame,
  FlaskConical,
  KeyRound,
  ShieldAlert,
  Sparkles,
  SunMedium,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CURATED_PHARMACOPEIA } from '../data/pharmacopeia';
import { GrimoireChapter, MoleculeEntry } from '../types/alchemy';
import { buildMoleculeFromSmiles } from '../utils/smilesEngine';
import { soundEngine } from '../utils/soundEngine';
import { ArcaneRadar } from './ArcaneRadar';
import { GrimoireCover } from './GrimoireCover';
import { KiroArchitectureChapter } from './KiroArchitectureChapter';
import { LedgerChapter } from './LedgerChapter';
import { MoleculeViewport } from './MoleculeViewport';
import { PageFlipParticles } from './PageFlipParticles';
import { PharmacopeiaChapter } from './PharmacopeiaChapter';

const CHAPTER_META = [
  { id: 0 as GrimoireChapter, roman: 'I', title: 'Transmutation Altar' },
  { id: 1 as GrimoireChapter, roman: 'II', title: 'Codex Pharmacopeia' },
  { id: 2 as GrimoireChapter, roman: 'III', title: 'Astrolabe Ledger' },
  { id: 3 as GrimoireChapter, roman: 'IV', title: 'Kiro Architecture' },
];

export const GrimoireBook: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [chapter, setChapter] = useState<GrimoireChapter>(0);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev'>('next');
  const [flipKey, setFlipKey] = useState(0);

  const [customMolecules, setCustomMolecules] = useState<MoleculeEntry[]>([]);
  const [activeMol, setActiveMol] = useState<MoleculeEntry>(CURATED_PHARMACOPEIA[0]);
  const [burstKey, setBurstKey] = useState(0);

  const [customName, setCustomName] = useState('');
  const [customSmiles, setCustomSmiles] = useState('CC(=O)Nc1ccc(O)cc1'); // Acetaminophen ready to forge
  const [candleMode, setCandleMode] = useState(false);
  const [soundOn, setSoundOn] = useState(true);

  // Optional OpenAI-compatible Oracle enrichment with race-safe AbortController
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [isChanneling, setIsChanneling] = useState(false);
  const oracleAbortRef = useRef<AbortController | null>(null);

  const fullLibrary = [...customMolecules, ...CURATED_PHARMACOPEIA];

  useEffect(() => {
    return () => {
      oracleAbortRef.current?.abort();
    };
  }, []);

  const abortPendingOracle = () => {
    if (oracleAbortRef.current) {
      oracleAbortRef.current.abort();
      oracleAbortRef.current = null;
    }
    setIsChanneling(false);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.enabled = next;
  };

  const handleOpenBook = () => {
    soundEngine.playPageFlip();
    soundEngine.playTransmutation();
    setFlipDirection('next');
    setFlipKey((k) => k + 1);
    setIsOpen(true);
  };

  const goToChapter = (target: GrimoireChapter) => {
    if (target === chapter) return;
    setFlipDirection(target > chapter ? 'next' : 'prev');
    setFlipKey((k) => k + 1);
    setChapter(target);
    soundEngine.playPageFlip();
  };

  const selectMolecule = (mol: MoleculeEntry) => {
    abortPendingOracle();
    setActiveMol(mol);
    setAiNote(null);
    setBurstKey((b) => b + 1);
    soundEngine.playTransmutation();
    if (chapter !== 0) {
      goToChapter(0);
    }
  };

  const handleTransmuteSmiles = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSmiles.trim()) return;
    abortPendingOracle();
    const forged = buildMoleculeFromSmiles(
      customName.trim() || 'Transmuted Elixir',
      customSmiles.trim()
    );
    setCustomMolecules((prev) => [forged, ...prev]);
    setActiveMol(forged);
    setAiNote(null);
    setBurstKey((b) => b + 1);
    soundEngine.playTransmutation();
  };

  const invokeLiveOracle = async () => {
    if (!apiKey.trim()) {
      setShowKeyModal(true);
      return;
    }

    abortPendingOracle();
    const controller = new AbortController();
    oracleAbortRef.current = controller;
    setIsChanneling(true);

    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content:
                'You are an ancient Baroque medicinal alchemist. Give a 3-sentence ADMET & target mechanism prophecy for the provided molecule in dramatic illuminated manuscript prose.',
            },
            {
              role: 'user',
              content: `Molecule: ${activeMol.name}, Formula: ${activeMol.formula}, SMILES: ${activeMol.smiles}, MW: ${activeMol.descriptors.molecularWeight}, cLogP: ${activeMol.descriptors.logP}, TPSA: ${activeMol.descriptors.tpsa}, RotBonds: ${activeMol.descriptors.rotatableBonds}`,
            },
          ],
          max_tokens: 180,
        }),
      });

      if (!res.ok) {
        setAiNote(
          `The ethereal conduit rejected the rite (HTTP ${res.status}). Verify your API key or rely on the deterministic astrolabe below.`
        );
        return;
      }

      const data = await res.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text) {
        setAiNote(text);
        soundEngine.playTransmutation();
      } else {
        setAiNote(
          'The ethereal conduit returned silence. Rely on the deterministic cheminformatics oracle below.'
        );
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return;
      }
      setAiNote(
        'Aether network disrupted — deterministic cheminformatics readings remain active below.'
      );
    } finally {
      if (oracleAbortRef.current === controller) {
        oracleAbortRef.current = null;
        setIsChanneling(false);
      }
    }
  };

  const pageThemeClass = candleMode ? 'candle-page' : 'vellum-page';

  if (!isOpen) {
    return (
      <>
        <PageFlipParticles triggerKey={flipKey} direction={flipDirection} />
        <GrimoireCover onOpen={handleOpenBook} />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between px-3 sm:px-6 py-4 max-w-[1440px] mx-auto">
      {/* Directional Golden Stardust Overlay on Page Flips */}
      <PageFlipParticles triggerKey={flipKey} direction={flipDirection} />

      {/* Top Ritual Control Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-[#d4af37]/25">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              abortPendingOracle();
              setIsOpen(false);
            }}
            className="flex items-center gap-2 text-left group cursor-pointer"
            title="Close Grimoire Cover"
          >
            <div className="w-9 h-9 rounded-lg border border-[#d4af37]/60 bg-[#17131e] flex items-center justify-center group-hover:shadow-goldGlow transition">
              <FlaskConical className="w-5 h-5 text-[#f5d061]" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-wider text-[#f5d061] block leading-none">
                AlchemiKiro
              </span>
              <span className="text-[11px] font-mono text-stone-400">
                Baroque Molecular Grimoire
              </span>
            </div>
          </button>
        </div>

        {/* Chapter Bookmark Tabs */}
        <nav className="flex flex-wrap items-center gap-1.5">
          {CHAPTER_META.map((item) => {
            const active = chapter === item.id;
            return (
              <button
                key={item.id}
                onClick={() => goToChapter(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-display tracking-wider transition cursor-pointer border ${
                  active
                    ? 'bg-[#d4af37]/20 border-[#f5d061] text-[#f5d061] shadow-goldGlow'
                    : 'bg-[#17131e]/80 border-[#3b2f4a] text-stone-300 hover:border-[#d4af37]/50'
                }`}
              >
                <span className="text-[#d4af37] mr-1.5">{item.roman}.</span>
                {item.title}
              </button>
            );
          })}
        </nav>

        {/* Atmosphere & API Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowKeyModal(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono border border-[#3b2f4a] bg-[#17131e] text-stone-300 hover:border-[#d4af37]/60 cursor-pointer"
            title="Configure Optional LLM Oracle Key"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#d4af37]" />
            {apiKey ? 'Oracle Linked' : 'API Key'}
          </button>
          <button
            onClick={() => setCandleMode((c) => !c)}
            className="p-2 rounded-lg border border-[#3b2f4a] bg-[#17131e] text-[#f5d061] hover:border-[#d4af37]/60 cursor-pointer"
            title="Toggle Candlelight / Obsidian Vellum"
          >
            <SunMedium className="w-4 h-4" />
          </button>
          <button
            onClick={toggleSound}
            className="p-2 rounded-lg border border-[#3b2f4a] bg-[#17131e] text-[#f5d061] hover:border-[#d4af37]/60 cursor-pointer"
            title="Toggle Procedural Web Audio"
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4 text-stone-500" />
            )}
          </button>
        </div>
      </header>

      {/* Main 3D Open Tome Spread */}
      <main className="grimoire-stage flex-1 flex items-stretch">
        <div
          key={flipKey}
          className={`w-full rounded-2xl border-2 border-[#d4af37]/50 shadow-grimoire overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative ${
            flipDirection === 'next' ? 'animate-page-next' : 'animate-page-prev'
          }`}
        >
          {/* Central Book Spine Shadow Divider (Desktop) */}
          <div className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 bg-gradient-to-r from-transparent via-black/80 to-transparent z-20" />

          {/* CHAPTER I: TRANSMUTATION ALTAR */}
          {chapter === 0 && (
            <>
              {/* LEFT FOLIO: 3D Molecular Stage & SMILES Forge */}
              <section
                className={`lg:col-span-6 p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-[#d4af37]/25 flex flex-col justify-between ${pageThemeClass}`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-widest text-[#d4af37]">
                        Folio I · {activeMol.latinSubtitle}
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f0e2]">
                        {activeMol.name}
                      </h2>
                    </div>
                    <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#d4af37]/15 border border-[#d4af37]/40 text-[#f5d061]">
                      QED {activeMol.descriptors.qedScore}
                    </span>
                  </div>

                  <p className="font-serif italic text-base text-[#cfc3b0] mb-4">
                    {activeMol.lore}
                  </p>

                  {/* Interactive Pooled Three.js Molecule & Arcane Circle */}
                  <MoleculeViewport molecule={activeMol} burstKey={burstKey} />

                  {/* Curated Pharmacopeia Pills (Never displaced by custom transmutations) */}
                  <div className="mt-4 space-y-2">
                    <div>
                      <div className="text-[11px] font-mono uppercase tracking-wider text-stone-400 mb-1.5">
                        Curated Pharmacopeia:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {CURATED_PHARMACOPEIA.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => selectMolecule(item)}
                            className={`px-2.5 py-1 rounded text-xs font-serif font-semibold transition cursor-pointer border ${
                              activeMol.id === item.id
                                ? 'bg-[#d4af37] text-[#09080d] border-[#f5d061]'
                                : 'bg-[#0e0b14]/80 text-[#e5dccb] border-[#3b2f4a] hover:border-[#d4af37]/60'
                            }`}
                          >
                            {item.name.split(' (')[0]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {customMolecules.length > 0 && (
                      <div>
                        <div className="text-[11px] font-mono uppercase tracking-wider text-[#d4af37]/80 mb-1.5">
                          Forged Elixirs ({customMolecules.length}):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {customMolecules.slice(0, 6).map((item) => (
                            <button
                              key={item.id}
                              onClick={() => selectMolecule(item)}
                              className={`px-2.5 py-1 rounded text-xs font-serif font-semibold transition cursor-pointer border ${
                                activeMol.id === item.id
                                  ? 'bg-[#10b981] text-[#09080d] border-[#34d399]'
                                  : 'bg-[#071f17]/70 text-[#d7f5ea] border-[#10b981]/40 hover:border-[#34d399]'
                              }`}
                            >
                              {item.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Custom SMILES Transmutation Forge */}
                <form
                  onSubmit={handleTransmuteSmiles}
                  className="mt-5 pt-4 border-t border-[#d4af37]/25 grid grid-cols-1 sm:grid-cols-12 gap-2"
                >
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Elixir Name (e.g. Paracetamol)"
                    className="sm:col-span-4 px-3 py-2 rounded-lg bg-[#09080d]/90 border border-[#3b2f4a] text-xs font-serif text-[#f3ece0] focus:outline-none focus:border-[#d4af37]"
                  />
                  <input
                    type="text"
                    value={customSmiles}
                    onChange={(e) => setCustomSmiles(e.target.value)}
                    placeholder="Enter SMILES (e.g. CC(=O)Nc1ccc(O)cc1)"
                    className="sm:col-span-5 px-3 py-2 rounded-lg bg-[#09080d]/90 border border-[#3b2f4a] text-xs font-mono text-[#f5d061] focus:outline-none focus:border-[#d4af37]"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-[#b88924] to-[#d4af37] text-[#09080d] font-display font-bold text-xs uppercase tracking-wider hover:brightness-110 cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    Transmute
                  </button>
                </form>
              </section>

              {/* RIGHT FOLIO: ADMET Oracle (Blessings & Curses + Radar) */}
              <section
                className={`lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between ${pageThemeClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-widest text-[#d4af37]">
                        Folio II · Divinatio Pharmacokinetica
                      </span>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-[#f7f0e2]">
                        {activeMol.oracle.alchemicalTitle}
                      </h3>
                    </div>
                    <button
                      onClick={invokeLiveOracle}
                      disabled={isChanneling}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#d4af37]/50 bg-[#d4af37]/10 text-[#f5d061] text-xs font-mono hover:bg-[#d4af37]/20 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isChanneling ? 'Channeling...' : 'AI Prophecy'}
                    </button>
                  </div>

                  {/* Physicochemical KPI Grid + Astrolabe Radar */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-4 items-center">
                    <div className="sm:col-span-7 grid grid-cols-2 gap-2">
                      {[
                        { label: 'Mol. Weight', val: `${activeMol.descriptors.molecularWeight} Da` },
                        { label: 'cLogP', val: activeMol.descriptors.logP },
                        { label: 'TPSA', val: `${activeMol.descriptors.tpsa} Å²` },
                        {
                          label: 'HBD / HBA',
                          val: `${activeMol.descriptors.hbd} / ${activeMol.descriptors.hba}`,
                        },
                        {
                          label: 'Rot. Bonds / Rings',
                          val: `${activeMol.descriptors.rotatableBonds} / ${activeMol.descriptors.ringCount}`,
                        },
                        {
                          label: 'BBB Sanctum',
                          val: activeMol.descriptors.bbbPermeable ? 'Permeable' : 'Restricted',
                        },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="p-2.5 rounded-lg bg-[#0b0911]/85 border border-[#3b2f4a]/80"
                        >
                          <div className="text-[10px] font-mono uppercase text-stone-400">
                            {stat.label}
                          </div>
                          <div className="text-sm font-mono font-semibold text-[#f5d061] mt-0.5">
                            {stat.val}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="sm:col-span-5">
                      <ArcaneRadar descriptors={activeMol.descriptors} />
                    </div>
                  </div>

                  {/* Optional Live LLM Prophecy Banner */}
                  {aiNote && (
                    <div className="mb-4 p-3 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/40 font-serif italic text-base text-[#f9edd2]">
                      “{aiNote}”
                    </div>
                  )}

                  {/* ARCANE BLESSINGS */}
                  <div className="mb-3.5 p-3.5 rounded-xl bg-[#071f17]/75 border border-[#10b981]/40">
                    <div className="flex items-center gap-2 font-display text-xs uppercase tracking-widest text-[#34d399] mb-2">
                      <Sparkles className="w-4 h-4" />
                      Arcane Blessings · Favorable ADMET
                    </div>
                    <ul className="space-y-1.5 font-serif text-base text-[#d7f5ea] leading-snug">
                      {activeMol.oracle.blessings.map((b, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#10b981] font-bold">✦</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* ABYSSAL CURSES */}
                  <div className="p-3.5 rounded-xl bg-[#24090c]/80 border border-[#b91c1c]/50">
                    <div className="flex items-center gap-2 font-display text-xs uppercase tracking-widest text-[#f87171] mb-2">
                      <ShieldAlert className="w-4 h-4" />
                      Abyssal Curses · Structural &amp; Metabolic Alerts
                    </div>
                    <ul className="space-y-1.5 font-serif text-base text-[#fad7d7] leading-snug">
                      {activeMol.oracle.curses.map((c, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#ef4444] font-bold">❖</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Active SMILES Footer */}
                <div className="mt-4 pt-3 border-t border-[#d4af37]/20 flex items-center justify-between text-[11px] font-mono text-stone-400">
                  <span className="truncate max-w-[75%]">SMILES: {activeMol.smiles}</span>
                  <span className="text-[#d4af37]">{activeMol.therapeuticClass.split(' ')[0]}</span>
                </div>
              </section>
            </>
          )}

          {chapter === 1 && (
            <PharmacopeiaChapter
              library={fullLibrary}
              pageThemeClass={pageThemeClass}
              onSelect={selectMolecule}
            />
          )}

          {chapter === 2 && (
            <LedgerChapter
              library={fullLibrary}
              pageThemeClass={pageThemeClass}
              onSelect={selectMolecule}
            />
          )}

          {chapter === 3 && <KiroArchitectureChapter pageThemeClass={pageThemeClass} />}
        </div>
      </main>

      {/* Bottom Page-Turn Navigation Footer */}
      <footer className="pt-3 mt-3 border-t border-[#d4af37]/20 flex items-center justify-between text-xs font-mono text-stone-400">
        <button
          onClick={() => goToChapter(Math.max(0, chapter - 1) as GrimoireChapter)}
          disabled={chapter === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#3b2f4a] bg-[#17131e] text-[#f5d061] disabled:opacity-35 hover:border-[#d4af37] cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous Folio
        </button>

        <div className="hidden sm:block text-stone-400">
          AlchemiKiro v2 · Forged with Kiro IDE · MIT Open Source
        </div>

        <button
          onClick={() => goToChapter(Math.min(3, chapter + 1) as GrimoireChapter)}
          disabled={chapter === 3}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#3b2f4a] bg-[#17131e] text-[#f5d061] disabled:opacity-35 hover:border-[#d4af37] cursor-pointer"
        >
          Turn Folio
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>

      {/* Optional OpenAI-Compatible API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl border border-[#d4af37]/60 bg-[#17131e] p-6 shadow-grimoire">
            <h4 className="font-display text-lg font-bold text-[#f5d061] mb-2">
              Link Live AI Oracle (Optional)
            </h4>
            <p className="font-serif text-base text-stone-300 mb-4">
              AlchemiKiro runs 100% client-side out of the box. Optionally provide an OpenAI-compatible API key to summon bespoke LLM prophecies for custom molecules.
            </p>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="w-full px-3 py-2 rounded-lg bg-[#09080d] border border-[#3b2f4a] text-xs font-mono text-[#f5d061] mb-4 focus:outline-none focus:border-[#d4af37]"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-1.5 rounded-lg border border-white/15 text-xs font-mono text-stone-300 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-1.5 rounded-lg bg-[#d4af37] text-[#09080d] font-display font-bold text-xs uppercase cursor-pointer"
              >
                Seal Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
