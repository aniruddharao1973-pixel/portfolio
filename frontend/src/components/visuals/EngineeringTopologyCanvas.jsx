import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ErrorBoundary } from '../common/ErrorBoundary.jsx';

function LightStudioTopology() {
  const groupRef = useRef(null);
  const ringRef = useRef(null);

  const { lineGeo, nodePositions } = useMemo(() => {
    const cols = 10;
    const rows = 10;
    const spacing = 0.44;
    const vertices = [];
    const nodes = [];

    const grid = [];
    for (let x = 0; x < cols; x += 1) {
      grid[x] = [];
      for (let z = 0; z < rows; z += 1) {
        const px = (x - (cols - 1) / 2) * spacing;
        const pz = (z - (rows - 1) / 2) * spacing;
        const py =
          Math.sin(px * 1.4) * 0.22 +
          Math.cos(pz * 1.3) * 0.18 +
          Math.sin((px + pz) * 0.85) * 0.1;
        grid[x][z] = [px, py, pz];
        if ((x + z) % 3 === 0) {
          nodes.push({ pos: [px, py, pz], accent: (x + z) % 6 === 0 });
        }
      }
    }

    for (let x = 0; x < cols; x += 1) {
      for (let z = 0; z < rows; z += 1) {
        const current = grid[x][z];
        if (x + 1 < cols) vertices.push(...current, ...grid[x + 1][z]);
        if (z + 1 < rows) vertices.push(...current, ...grid[x][z + 1]);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    return { lineGeo: geo, nodePositions: nodes };
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.15;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.05, 0]}>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#0071E3" transparent opacity={0.28} />
      </lineSegments>

      <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[1.65, 0.014, 16, 96]} />
        <meshStandardMaterial color="#86868B" metalness={0.5} roughness={0.25} />
      </mesh>

      {nodePositions.map((node, idx) => (
        <mesh key={idx} position={node.pos}>
          <sphereGeometry args={[node.accent ? 0.055 : 0.036, 16, 16]} />
          <meshStandardMaterial
            color={node.accent ? '#0071E3' : '#1D1D1F'}
            metalness={0.2}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

function SvgLightFallback() {
  return (
    <svg
      viewBox="0 0 640 360"
      className="w-full h-full"
      aria-label="Engineering architecture schematic"
    >
      <defs>
        <pattern id="light-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#E5E5EA" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="360" fill="url(#light-grid)" />
      <g stroke="#0071E3" strokeWidth="1.5" fill="none" opacity="0.55">
        <path d="M 70 250 Q 190 90 320 180 T 570 110" />
        <path d="M 70 285 Q 210 140 340 215 T 570 155" stroke="#188038" opacity="0.5" />
        <circle cx="195" cy="145" r="8" fill="#0071E3" />
        <circle cx="320" cy="180" r="10" fill="#1D1D1F" />
        <circle cx="465" cy="135" r="8" fill="#0071E3" />
      </g>
    </svg>
  );
}

export function EngineeringTopologyCanvas({ className = '' }) {
  return (
    <div
      className={`relative w-full h-full min-h-[340px] bg-gradient-to-br from-[#F5F5F7] via-[#EFF5FF] to-[#F8F9FA] border border-black/[0.06] rounded-[28px] overflow-hidden shadow-bento ${className}`}
    >
      <div className="absolute top-4 left-5 z-10 flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-black/[0.06] pointer-events-none">
        <span className="w-2 h-2 rounded-full bg-cobalt" />
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink font-medium">
          Interactive System Topology
        </span>
      </div>

      <div className="absolute bottom-4 right-5 z-10 px-3 py-1 rounded-full bg-white/80 backdrop-blur-md border border-black/[0.05] pointer-events-none font-mono text-[10px] text-muted">
        Drag to Rotate
      </div>

      <ErrorBoundary fallback={<SvgLightFallback />}>
        <Canvas
          camera={{ position: [3.2, 2.2, 3.6], fov: 40 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        >
          <ambientLight intensity={1.1} />
          <directionalLight position={[5, 8, 5]} intensity={1.3} />
          <directionalLight position={[-4, -2, -4]} intensity={0.4} color="#0071E3" />
          <LightStudioTopology />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
        </Canvas>
      </ErrorBoundary>
    </div>
  );
}
