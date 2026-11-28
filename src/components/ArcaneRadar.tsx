import React from 'react';
import { AdmetDescriptors } from '../types/alchemy';

interface ArcaneRadarProps {
  descriptors: AdmetDescriptors;
}

export const ArcaneRadar: React.FC<ArcaneRadarProps> = ({ descriptors }) => {
  const size = 210;
  const center = size / 2;
  const maxR = 72;

  // Normalize 6 medicinal chemistry dimensions onto [0.15, 1.0]
  const axes = [
    { label: 'QED', val: Math.min(1, Math.max(0.15, descriptors.qedScore)) },
    {
      label: 'MW',
      val: Math.min(1, Math.max(0.15, 1 - Math.abs(descriptors.molecularWeight - 340) / 550)),
    },
    {
      label: 'cLogP',
      val: Math.min(1, Math.max(0.15, 1 - Math.abs(descriptors.logP - 2.3) / 5.5)),
    },
    {
      label: 'TPSA',
      val: Math.min(1, Math.max(0.15, 1 - Math.abs(descriptors.tpsa - 65) / 145)),
    },
    {
      label: 'H-Bond',
      val: Math.min(1, Math.max(0.15, 1 - (descriptors.hbd + descriptors.hba) / 20)),
    },
    {
      label: 'Rigidity',
      val: Math.min(1, Math.max(0.15, 1 - descriptors.rotatableBonds / 14)),
    },
  ];

  const getPoint = (index: number, ratio: number) => {
    const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
    return {
      x: center + Math.cos(angle) * maxR * ratio,
      y: center + Math.sin(angle) * maxR * ratio,
    };
  };

  const polygonPoints = axes
    .map((axis, idx) => {
      const p = getPoint(idx, axis.val);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="flex flex-col items-center justify-center p-2 rounded-lg bg-[#0c0a12]/80 border border-[#d4af37]/25">
      <div className="text-[11px] font-display tracking-widest uppercase text-[#d4af37] mb-1">
        Astrolabe ADMET Harmony
      </div>
      <svg width={size} height={size} className="overflow-visible">
        {[0.33, 0.66, 1].map((ringRatio, idx) => (
          <circle
            key={idx}
            cx={center}
            cy={center}
            r={maxR * ringRatio}
            fill="none"
            stroke="#d4af37"
            strokeOpacity={idx === 2 ? 0.45 : 0.2}
            strokeDasharray={idx === 1 ? '3 3' : undefined}
          />
        ))}

        {axes.map((axis, idx) => {
          const outer = getPoint(idx, 1);
          const labelPos = getPoint(idx, 1.25);
          return (
            <g key={axis.label}>
              <line
                x1={center}
                y1={center}
                x2={outer.x}
                y2={outer.y}
                stroke="#d4af37"
                strokeOpacity={0.25}
              />
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#e7dec8"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        <polygon
          points={polygonPoints}
          fill="rgba(212, 175, 55, 0.24)"
          stroke="#f5d061"
          strokeWidth="2"
        />

        {axes.map((axis, idx) => {
          const p = getPoint(idx, axis.val);
          return (
            <circle
              key={idx}
              cx={p.x}
              cy={p.y}
              r="3.2"
              fill="#f5d061"
              stroke="#09080d"
              strokeWidth="1"
            />
          );
        })}
      </svg>
    </div>
  );
};
