import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ElementSymbol, MoleculeEntry } from '../types/alchemy';

interface MoleculeViewportProps {
  molecule: MoleculeEntry;
  burstKey: number;
}

const ELEMENT_STYLES: Record<ElementSymbol, { color: number; emissive: number; radius: number }> = {
  C: { color: 0x3a3542, emissive: 0x1a1510, radius: 0.36 },
  O: { color: 0xdc2626, emissive: 0x550808, radius: 0.34 },
  N: { color: 0x2563eb, emissive: 0x0a1e5e, radius: 0.35 },
  S: { color: 0xf59e0b, emissive: 0x613804, radius: 0.42 },
  P: { color: 0xea580c, emissive: 0x591c04, radius: 0.41 },
  F: { color: 0x10b981, emissive: 0x04472f, radius: 0.3 },
  Cl: { color: 0x059669, emissive: 0x033b28, radius: 0.38 },
  Br: { color: 0x991b1b, emissive: 0x3b0707, radius: 0.41 },
  I: { color: 0x7c3aed, emissive: 0x2e1065, radius: 0.44 },
  H: { color: 0xe5e7eb, emissive: 0x374151, radius: 0.22 },
  B: { color: 0xf472b6, emissive: 0x500724, radius: 0.34 },
  Si: { color: 0x94a3b8, emissive: 0x1e293b, radius: 0.4 },
  Na: { color: 0x8b5cf6, emissive: 0x2e1065, radius: 0.42 },
  K: { color: 0xa855f7, emissive: 0x3b0764, radius: 0.44 },
  Li: { color: 0xc084fc, emissive: 0x3b0764, radius: 0.36 },
  Ca: { color: 0x22c55e, emissive: 0x052e16, radius: 0.43 },
  Mg: { color: 0x4ade80, emissive: 0x052e16, radius: 0.4 },
  Fe: { color: 0xd97706, emissive: 0x451a03, radius: 0.42 },
  Zn: { color: 0x64748b, emissive: 0x1e293b, radius: 0.4 },
};

interface SharedPool {
  unitSphere: THREE.SphereGeometry;
  unitCylinder: THREE.CylinderGeometry;
  bondMaterial: THREE.MeshStandardMaterial;
  elementMaterials: Map<ElementSymbol, THREE.MeshStandardMaterial>;
}

export const MoleculeViewport: React.FC<MoleculeViewportProps> = ({ molecule, burstKey }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const moleculeGroupRef = useRef<THREE.Group | null>(null);
  const sharedPoolRef = useRef<SharedPool | null>(null);
  const burstVelocitiesRef = useRef<Float32Array | null>(null);
  const burstPointsRef = useRef<THREE.Points | null>(null);
  const burstAlphaRef = useRef<number>(0);

  // Initialize Three.js Scene & Shared GPU Resource Pool once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 2.4, 8.8);
    camera.lookAt(0, 0.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Pooled unit geometries & reusable materials (zero leak across molecule switches)
    const unitSphere = new THREE.SphereGeometry(1, 24, 24);
    const unitCylinder = new THREE.CylinderGeometry(1, 1, 1, 12);
    const bondMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      emissive: 0x3d2e08,
      emissiveIntensity: 0.4,
      roughness: 0.3,
      metalness: 0.78,
    });
    const elementMaterials = new Map<ElementSymbol, THREE.MeshStandardMaterial>();
    sharedPoolRef.current = {
      unitSphere,
      unitCylinder,
      bondMaterial,
      elementMaterials,
    };

    // Track static scene resources for clean unmount disposal
    const disposableGeos: THREE.BufferGeometry[] = [];
    const disposableMats: THREE.Material[] = [];

    // Baroque Ritual Lighting
    const ambientLight = new THREE.AmbientLight(0xfff4d6, 0.95);
    scene.add(ambientLight);

    const goldKeyLight = new THREE.PointLight(0xffd56b, 3.2, 30);
    goldKeyLight.position.set(4.5, 6, 5);
    scene.add(goldKeyLight);

    const crimsonRimLight = new THREE.PointLight(0xef4444, 1.8, 25);
    crimsonRimLight.position.set(-5, -2, -4);
    scene.add(crimsonRimLight);

    const emeraldUnderLight = new THREE.PointLight(0x10b981, 1.6, 20);
    emeraldUnderLight.position.set(0, -4, 3);
    scene.add(emeraldUnderLight);

    // Sacred Alchemical Circle Platform beneath the floating molecule
    const altarGroup = new THREE.Group();
    altarGroup.position.set(0, -2.15, 0);
    altarGroup.rotation.x = -Math.PI / 2;
    scene.add(altarGroup);

    const createRing = (
      innerR: number,
      outerR: number,
      segments: number,
      color: number,
      opacity: number
    ) => {
      const geo = new THREE.RingGeometry(innerR, outerR, segments);
      const mat = new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity,
      });
      disposableGeos.push(geo);
      disposableMats.push(mat);
      return new THREE.Mesh(geo, mat);
    };

    const outerRing = createRing(2.85, 2.94, 96, 0xd4af37, 0.72);
    const midRing = createRing(2.15, 2.21, 64, 0xf5d061, 0.55);
    const innerRing = createRing(1.25, 1.3, 48, 0xd4af37, 0.45);
    altarGroup.add(outerRing, midRing, innerRing);

    // Sacred Hexagram + Square Geometry Lines on the Arcane Altar
    const hexGroup = new THREE.Group();
    const createPolygonLine = (
      sides: number,
      radius: number,
      offsetAngle: number,
      color: number
    ) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= sides; i++) {
        const theta = (i / sides) * Math.PI * 2 + offsetAngle;
        pts.push(new THREE.Vector3(Math.cos(theta) * radius, Math.sin(theta) * radius, 0.01));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 });
      disposableGeos.push(geo);
      disposableMats.push(mat);
      return new THREE.Line(geo, mat);
    };

    const tri1 = createPolygonLine(3, 2.82, 0, 0xd4af37);
    const tri2 = createPolygonLine(3, 2.82, Math.PI, 0xf5d061);
    const square = createPolygonLine(4, 2.15, Math.PI / 4, 0xb91c1c);
    hexGroup.add(tri1, tri2, square);
    altarGroup.add(hexGroup);

    // Ambient Rising Golden Stardust
    const dustCount = 95;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rad = 0.5 + Math.random() * 2.6;
      dustPositions[i * 3] = Math.cos(angle) * rad;
      dustPositions[i * 3 + 1] = -2.1 + Math.random() * 4.8;
      dustPositions[i * 3 + 2] = Math.sin(angle) * rad;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xf5d061,
      size: 0.065,
      transparent: true,
      opacity: 0.75,
    });
    disposableGeos.push(dustGeo);
    disposableMats.push(dustMat);
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Transmutation Burst Particle System
    const burstCount = 120;
    const burstPos = new Float32Array(burstCount * 3);
    const burstVel = new Float32Array(burstCount * 3);
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    const burstMat = new THREE.PointsMaterial({
      color: 0xffdf73,
      size: 0.11,
      transparent: true,
      opacity: 0,
    });
    disposableGeos.push(burstGeo);
    disposableMats.push(burstMat);
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    scene.add(burstPoints);
    burstPointsRef.current = burstPoints;
    burstVelocitiesRef.current = burstVel;

    // Molecule Group
    const moleculeGroup = new THREE.Group();
    moleculeGroup.position.set(0, 0.35, 0);
    scene.add(moleculeGroup);
    moleculeGroupRef.current = moleculeGroup;

    // Interactive Drag & Zoom Controls with race-safe auto-rotate resume timer
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let autoRotate = true;
    let resumeTimer: ReturnType<typeof setTimeout> | null = null;

    const onPointerDown = (e: PointerEvent) => {
      if (resumeTimer !== null) {
        clearTimeout(resumeTimer);
        resumeTimer = null;
      }
      isDragging = true;
      autoRotate = false;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || !moleculeGroupRef.current) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      moleculeGroupRef.current.rotation.y += dx * 0.01;
      moleculeGroupRef.current.rotation.x += dy * 0.01;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      if (resumeTimer !== null) {
        clearTimeout(resumeTimer);
      }
      resumeTimer = setTimeout(() => {
        autoRotate = true;
        resumeTimer = null;
      }, 1800);
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(4.5, Math.min(14, camera.position.z + e.deltaY * 0.005));
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 460;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Rotate Arcane Rings
      outerRing.rotation.z = elapsed * 0.25;
      midRing.rotation.z = -elapsed * 0.42;
      hexGroup.rotation.z = elapsed * 0.18;

      // Levitate & Rotate Molecule
      if (moleculeGroupRef.current) {
        moleculeGroupRef.current.position.y = 0.35 + Math.sin(elapsed * 1.8) * 0.14;
        if (autoRotate) {
          moleculeGroupRef.current.rotation.y += 0.0065;
        }
      }

      // Drift Ambient Stardust upward
      const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        let y = posAttr.getY(i) + 0.008;
        if (y > 2.7) y = -2.1;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;

      // Animate Transmutation Burst if active
      if (burstAlphaRef.current > 0.01 && burstPointsRef.current && burstVelocitiesRef.current) {
        burstAlphaRef.current *= 0.94;
        (burstPointsRef.current.material as THREE.PointsMaterial).opacity = burstAlphaRef.current;
        const bAttr = burstPointsRef.current.geometry.getAttribute(
          'position'
        ) as THREE.BufferAttribute;
        const vels = burstVelocitiesRef.current;
        for (let i = 0; i < burstCount; i++) {
          bAttr.setXYZ(
            i,
            bAttr.getX(i) + vels[i * 3],
            bAttr.getY(i) + vels[i * 3 + 1],
            bAttr.getZ(i) + vels[i * 3 + 2]
          );
        }
        bAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (resumeTimer !== null) {
        clearTimeout(resumeTimer);
      }
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);

      // Full WebGL GPU memory disposal
      moleculeGroup.clear();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      unitSphere.dispose();
      unitCylinder.dispose();
      bondMaterial.dispose();
      elementMaterials.forEach((m) => m.dispose());
      elementMaterials.clear();
      sharedPoolRef.current = null;
      moleculeGroupRef.current = null;
      burstPointsRef.current = null;
      burstVelocitiesRef.current = null;

      renderer.dispose();
    };
  }, []);

  // Rebuild 3D Atoms & Bonds using shared pooled geometries & materials
  useEffect(() => {
    const group = moleculeGroupRef.current;
    const pool = sharedPoolRef.current;
    if (!group || !pool) return;

    group.clear();

    const getElementMaterial = (el: ElementSymbol): THREE.MeshStandardMaterial => {
      let mat = pool.elementMaterials.get(el);
      if (!mat) {
        const spec = ELEMENT_STYLES[el] || ELEMENT_STYLES.C;
        mat = new THREE.MeshStandardMaterial({
          color: spec.color,
          emissive: spec.emissive,
          emissiveIntensity: 0.65,
          roughness: 0.25,
          metalness: 0.45,
        });
        pool.elementMaterials.set(el, mat);
      }
      return mat;
    };

    // Normalize scale so huge molecules (like Taxol/Imatinib) fit the arcane stage gracefully
    let maxDist = 1;
    molecule.atoms.forEach((a) => {
      const d = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
      if (d > maxDist) maxDist = d;
    });
    const scaleFactor = Math.min(1.15, 2.75 / maxDist);

    const upVec = new THREE.Vector3(0, 1, 0);

    // Render Atoms using pooled unitSphere scaled per element radius
    molecule.atoms.forEach((atom) => {
      const spec = ELEMENT_STYLES[atom.element] || ELEMENT_STYLES.C;
      const mat = getElementMaterial(atom.element);
      const mesh = new THREE.Mesh(pool.unitSphere, mat);
      const r = spec.radius * Math.max(0.72, scaleFactor);
      mesh.scale.setScalar(r);
      mesh.position.set(atom.x * scaleFactor, atom.y * scaleFactor, atom.z * scaleFactor);
      group.add(mesh);
    });

    // Render Bonds (Single, Double, Triple) using pooled unitCylinder scaled to length & radius
    molecule.bonds.forEach((bond) => {
      const a = molecule.atoms[bond.source];
      const b = molecule.atoms[bond.target];
      if (!a || !b) return;

      const start = new THREE.Vector3(a.x * scaleFactor, a.y * scaleFactor, a.z * scaleFactor);
      const end = new THREE.Vector3(b.x * scaleFactor, b.y * scaleFactor, b.z * scaleFactor);
      const dir = new THREE.Vector3().subVectors(end, start);
      const len = dir.length();
      if (len < 0.001) return;

      const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(upVec, dir.clone().normalize());

      // Perpendicular offset vector for double/triple bonds
      const perp = new THREE.Vector3(1, 0, 0).cross(dir).normalize();
      if (perp.lengthSq() < 0.01) perp.set(0, 0, 1);

      const offsets =
        bond.order === 1 ? [0] : bond.order === 2 ? [-0.075, 0.075] : [-0.11, 0, 0.11];
      const cylRadius = bond.order === 1 ? 0.075 : 0.048;

      offsets.forEach((off) => {
        const cyl = new THREE.Mesh(pool.unitCylinder, pool.bondMaterial);
        cyl.scale.set(cylRadius, len, cylRadius);
        cyl.position.copy(mid).addScaledVector(perp, off);
        cyl.quaternion.copy(quat);
        group.add(cyl);
      });
    });

    // Trigger golden transmutation burst
    if (burstPointsRef.current && burstVelocitiesRef.current) {
      const bAttr = burstPointsRef.current.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      const vels = burstVelocitiesRef.current;
      for (let i = 0; i < bAttr.count; i++) {
        bAttr.setXYZ(i, 0, 0.35, 0);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 0.03 + Math.random() * 0.075;
        vels[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
        vels[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
        vels[i * 3 + 2] = Math.cos(phi) * speed;
      }
      bAttr.needsUpdate = true;
      burstAlphaRef.current = 1.0;
    }
  }, [molecule, burstKey]);

  return (
    <div className="relative w-full h-[360px] sm:h-[400px] rounded-xl border border-[#d4af37]/30 bg-[#07060b]/90 overflow-hidden shadow-inner">
      {/* Corner Baroque Filigree Accents */}
      <div className="pointer-events-none absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-[#d4af37]/70" />
      <div className="pointer-events-none absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-[#d4af37]/70" />
      <div className="pointer-events-none absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-[#d4af37]/70" />
      <div className="pointer-events-none absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-[#d4af37]/70" />

      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Legend & Controls Hint */}
      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-2 text-[11px] font-mono">
        <span className="px-2 py-0.5 rounded bg-[#17131e]/90 border border-[#d4af37]/30 text-[#f5d061]">
          {molecule.formula}
        </span>
        <span className="px-2 py-0.5 rounded bg-[#17131e]/90 border border-white/10 text-stone-300">
          Heavy Atoms: {molecule.atoms.length} | Bonds: {molecule.bonds.length}
        </span>
      </div>

      <div className="pointer-events-none absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[11px] font-mono text-stone-400">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1">
            <i className="w-2 h-2 rounded-full bg-zinc-500 inline-block" /> C
          </span>
          <span className="inline-flex items-center gap-1">
            <i className="w-2 h-2 rounded-full bg-red-600 inline-block" /> O
          </span>
          <span className="inline-flex items-center gap-1">
            <i className="w-2 h-2 rounded-full bg-blue-600 inline-block" /> N
          </span>
          <span className="inline-flex items-center gap-1">
            <i className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> S
          </span>
          <span className="inline-flex items-center gap-1">
            <i className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> Hal
          </span>
        </div>
        <span>Drag to Rotate · Scroll to Zoom</span>
      </div>
    </div>
  );
};
