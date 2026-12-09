import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { ErrorBoundary } from '../common/ErrorBoundary.jsx';

export const ARCHITECTURE_LAYERS = [
  {
    id: 'interface',
    indexLabel: '01 / 04',
    shortLabel: 'Interface',
    title: 'Interface & Experience',
    subtitle: 'Responsive Frontend Systems',
    description:
      'High-craft web interfaces engineered for clarity, fluid motion, and tactile data interaction across desktop and mobile.',
    accent: '#0071E3',
    badgeBg: 'bg-blue-50 text-[#0071E3] border-blue-200/70',
    tech: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'HTML5 / CSS3'],
  },
  {
    id: 'application',
    indexLabel: '02 / 04',
    shortLabel: 'API Core',
    title: 'Application & API Core',
    subtitle: 'Secure Backend Services',
    description:
      'Modular REST architectures, schema validation, role-based access control, and high-throughput Node.js & Python services.',
    accent: '#4F46E5',
    badgeBg: 'bg-indigo-50 text-indigo-600 border-indigo-200/70',
    tech: ['Node.js', 'Express.js', 'FastAPI', 'Python', 'JWT Auth'],
  },
  {
    id: 'data',
    indexLabel: '03 / 04',
    shortLabel: 'Data Engine',
    title: 'Data & Automation Engine',
    subtitle: 'Databases, ETL & Industrial Analytics',
    description:
      'Normalized relational schemas, automated ETL pipelines, and manufacturing telemetry transformed into operational insight.',
    accent: '#188038',
    badgeBg: 'bg-emerald-50 text-[#188038] border-emerald-200/70',
    tech: ['PostgreSQL', 'SQL Server', 'Prisma ORM', 'Azure Data Factory', 'Power BI'],
  },
  {
    id: 'intelligence',
    indexLabel: '04 / 04',
    shortLabel: 'AI & Cloud',
    title: 'AI & Cloud Intelligence',
    subtitle: 'Applied ML & Production Ops',
    description:
      'Computer vision, predictive analytics, and LLM integrations deployed reliably on cloud infrastructure.',
    accent: '#D97706',
    badgeBg: 'bg-amber-50 text-[#D97706] border-amber-200/70',
    tech: ['Computer Vision', 'Predictive Analytics', 'LLM Integration', 'Microsoft Azure', 'Docker'],
  },
];

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function LayerMicroDetails({ index, accentColor }) {
  const uiFloatRef = useRef(null);
  const pulseBeadRefs = useRef([]);
  const etlPacketsRef = useRef(null);
  const neuralCoreRef = useRef(null);
  const ringOuterRef = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (index === 0 && uiFloatRef.current) {
      uiFloatRef.current.position.y = 0.095 + Math.sin(t * 1.6) * 0.016;
    }

    if (index === 1) {
      pulseBeadRefs.current.forEach((bead, i) => {
        if (!bead) return;
        const travel = ((t * 0.65 + i * 0.5) % 1) * 0.62 + 0.42;
        if (i < 2) {
          bead.position.x = i === 0 ? travel : -travel;
        } else {
          bead.position.z = i === 2 ? travel : -travel;
        }
      });
    }

    if (index === 2 && etlPacketsRef.current) {
      etlPacketsRef.current.rotation.y = t * 0.75;
    }

    if (index === 3) {
      if (neuralCoreRef.current) {
        neuralCoreRef.current.rotation.y = t * 0.85;
        neuralCoreRef.current.rotation.x = Math.sin(t * 0.5) * 0.25 + 0.35;
      }
      if (ringOuterRef.current) {
        ringOuterRef.current.rotation.z = -t * 0.55;
      }
    }
  });

  if (index === 0) {
    return (
      <group position={[0, 0.125, 0]}>
        <RoundedBox args={[1.65, 0.032, 1.05]} radius={0.014} smoothness={3} position={[-0.18, 0.03, -0.08]}>
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.1} metalness={0.05} clearcoat={1} transparent opacity={0.94} />
        </RoundedBox>
        <group ref={uiFloatRef} position={[0.52, 0.095, 0.32]}>
          <RoundedBox args={[0.82, 0.036, 0.7]} radius={0.014} smoothness={3}>
            <meshPhysicalMaterial color={accentColor} roughness={0.18} metalness={0.12} transparent opacity={0.88} />
          </RoundedBox>
        </group>
        <RoundedBox args={[0.65, 0.028, 0.26]} radius={0.012} smoothness={3} position={[-0.55, 0.075, 0.54]}>
          <meshStandardMaterial color="#1D1D1F" roughness={0.3} metalness={0.35} />
        </RoundedBox>
      </group>
    );
  }

  if (index === 1) {
    return (
      <group position={[0, 0.125, 0]}>
        <RoundedBox args={[0.9, 0.065, 0.9]} radius={0.024} smoothness={4} position={[0, 0.035, 0]}>
          <meshStandardMaterial color="#1D1D1F" metalness={0.78} roughness={0.22} />
        </RoundedBox>
        <RoundedBox args={[0.44, 0.025, 0.44]} radius={0.012} smoothness={3} position={[0, 0.075, 0]}>
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.45} roughness={0.2} />
        </RoundedBox>
        {[-0.76, 0.76].map((pos, i) => (
          <mesh key={`bx-${i}`} position={[pos, 0.028, 0]}>
            <boxGeometry args={[0.42, 0.02, 0.09]} />
            <meshStandardMaterial color="#9CA3AF" metalness={0.88} roughness={0.18} />
          </mesh>
        ))}
        {[-0.76, 0.76].map((pos, i) => (
          <mesh key={`bz-${i}`} position={[0, 0.028, pos]}>
            <boxGeometry args={[0.09, 0.02, 0.42]} />
            <meshStandardMaterial color="#9CA3AF" metalness={0.88} roughness={0.18} />
          </mesh>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <mesh
            key={`pulse-${i}`}
            ref={(el) => {
              pulseBeadRefs.current[i] = el;
            }}
            position={[0, 0.055, 0]}
          >
            <sphereGeometry args={[0.042, 12, 12]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.2} />
          </mesh>
        ))}
      </group>
    );
  }

  if (index === 2) {
    return (
      <group position={[0, 0.125, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
          <torusGeometry args={[0.88, 0.024, 16, 72]} />
          <meshStandardMaterial color={accentColor} metalness={0.45} roughness={0.22} />
        </mesh>
        <group ref={etlPacketsRef} position={[0, 0.04, 0]}>
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, i) => (
            <mesh key={i} position={[Math.cos(angle) * 0.88, 0.03, Math.sin(angle) * 0.88]}>
              <sphereGeometry args={[0.048, 12, 12]} />
              <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.1} />
            </mesh>
          ))}
        </group>
        {[-0.42, 0, 0.42].map((xPos, i) => (
          <mesh key={i} position={[xPos, 0.075, 0]}>
            <cylinderGeometry args={[0.16, 0.16, 0.14, 28]} />
            <meshStandardMaterial color={i === 1 ? accentColor : '#D1D5DB'} metalness={0.68} roughness={0.2} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group position={[0, 0.17, 0]}>
      <mesh ref={neuralCoreRef}>
        <octahedronGeometry args={[0.31, 0]} />
        <meshPhysicalMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.35}
          metalness={0.22}
          roughness={0.1}
          clearcoat={1}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0.18, 0]}>
        <torusGeometry args={[0.76, 0.02, 16, 72]} />
        <meshStandardMaterial color="#9CA3AF" metalness={0.86} roughness={0.18} />
      </mesh>
      <mesh ref={ringOuterRef} rotation={[-Math.PI / 3.1, -0.22, 0]}>
        <torusGeometry args={[0.96, 0.016, 16, 72]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.4} metalness={0.5} roughness={0.2} />
      </mesh>
    </group>
  );
}

function MonolithRig({ progressRef }) {
  const rootRef = useRef(null);
  const layerRefs = useRef([]);
  const stripMatRefs = useRef([]);
  const rodsGroupRef = useRef(null);

  const cornerOffsets = useMemo(
    () => [
      [-1.22, -1.22],
      [1.22, -1.22],
      [-1.22, 1.22],
      [1.22, 1.22],
    ],
    []
  );

  useFrame(({ clock, camera, pointer }) => {
    const p = progressRef?.current ?? 0;
    const t = clock.getElapsedTime();

    const open = smoothstep(0.08, 0.22, p);
    const close = 1 - smoothstep(0.8, 0.96, p);
    const explode = open * close;

    const spacing = THREE.MathUtils.lerp(0.24, 0.96, explode);
    const layerPhase = THREE.MathUtils.clamp((p - 0.14) / 0.68, 0, 1);
    const continuousActive = layerPhase * 3;

    ARCHITECTURE_LAYERS.forEach((_, idx) => {
      const grp = layerRefs.current[idx];
      if (grp) {
        const baseY = (1.5 - idx) * spacing;
        const dist = Math.abs(continuousActive - idx);
        const focusLift = explode > 0.2 ? Math.max(0, 1 - dist * 1.1) * 0.1 : 0;
        grp.position.y = THREE.MathUtils.lerp(grp.position.y, baseY + focusLift, 0.14);
        grp.rotation.y = Math.sin(t * 0.35 + idx * 0.45) * 0.028 * explode;
      }

      const stripMat = stripMatRefs.current[idx];
      if (stripMat) {
        const dist = Math.abs(continuousActive - idx);
        const activeWeight = explode > 0.12 ? Math.max(0, 1 - dist * 1.25) : 0;
        stripMat.emissiveIntensity = THREE.MathUtils.lerp(0.18, 1.7, activeWeight);
      }
    });

    if (rodsGroupRef.current) {
      rodsGroupRef.current.scale.y = THREE.MathUtils.lerp(0.26, 1.0, explode);
      rodsGroupRef.current.visible = explode > 0.03;
    }

    if (rootRef.current) {
      const baseRotY = 0.45 + p * Math.PI * 0.95 + t * 0.05;
      const targetRotY = baseRotY + pointer.x * 0.16;
      const targetRotX = pointer.y * 0.07;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.08);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.08);
    }

    // Apple keynote orbital dive-in camera choreography
    const zoomIn = smoothstep(0.03, 0.2, p) * (1 - smoothstep(0.84, 0.99, p));
    const camDist = THREE.MathUtils.lerp(5.1, 3.6, zoomIn);
    const activeLayerY = THREE.MathUtils.lerp(1.15, -1.15, layerPhase) * explode;
    const camY = THREE.MathUtils.lerp(2.45, 1.3 + activeLayerY * 0.62, zoomIn);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camDist * 0.72, 0.08);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camDist * 0.78, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camY, 0.08);
    camera.lookAt(0, activeLayerY * 0.75, 0);
  });

  return (
    <group ref={rootRef}>
      <group ref={rodsGroupRef}>
        {cornerOffsets.map(([cx, cz], i) => (
          <mesh key={i} position={[cx, 0, cz]}>
            <cylinderGeometry args={[0.014, 0.014, 3.15, 12]} />
            <meshStandardMaterial color="#B8BDC7" metalness={0.9} roughness={0.18} transparent opacity={0.55} />
          </mesh>
        ))}
      </group>

      {ARCHITECTURE_LAYERS.map((layer, idx) => (
        <group
          key={layer.id}
          ref={(el) => {
            layerRefs.current[idx] = el;
          }}
          position={[0, (1.5 - idx) * 0.24, 0]}
        >
          <RoundedBox args={[2.85, 0.16, 2.85]} radius={0.065} smoothness={6} castShadow receiveShadow>
            <meshStandardMaterial color="#EAEDF2" metalness={0.85} roughness={0.18} />
          </RoundedBox>

          <RoundedBox args={[2.64, 0.04, 2.64]} radius={0.022} smoothness={4} position={[0, 0.088, 0]}>
            <meshPhysicalMaterial
              color="#FFFFFF"
              roughness={0.12}
              metalness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.08}
              transparent
              opacity={0.78}
            />
          </RoundedBox>

          <RoundedBox args={[2.87, 0.028, 2.87]} radius={0.014} smoothness={2} position={[0, -0.024, 0]}>
            <meshStandardMaterial
              ref={(el) => {
                stripMatRefs.current[idx] = el;
              }}
              color={layer.accent}
              emissive={layer.accent}
              emissiveIntensity={0.2}
              roughness={0.28}
            />
          </RoundedBox>

          <LayerMicroDetails index={idx} accentColor={layer.accent} />
        </group>
      ))}
    </group>
  );
}

function IsometricMonolithFallback({ activeIndex = 0 }) {
  return (
    <svg viewBox="0 0 560 420" className="w-full h-full max-h-[420px]" aria-label="Architecture Monolith">
      <defs>
        <linearGradient id="slabGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E5E7EB" />
        </linearGradient>
      </defs>
      {ARCHITECTURE_LAYERS.map((layer, idx) => {
        const yOffset = 75 + idx * 68;
        const isActive = activeIndex === idx;
        return (
          <g key={layer.id} transform={`translate(280, ${yOffset})`}>
            <polygon
              points="0,-34 128,16 0,66 -128,16"
              fill="url(#slabGrad)"
              stroke={isActive ? layer.accent : '#D1D5DB'}
              strokeWidth={isActive ? '2.5' : '1.2'}
            />
            <polygon
              points="0,-24 106,16 0,56 -106,16"
              fill={isActive ? `${layer.accent}18` : '#F8FAFC'}
            />
          </g>
        );
      })}
    </svg>
  );
}

export function ArchitectureMonolithScene({ progressRef, activeIndex = 0 }) {
  return (
    <ErrorBoundary fallback={<IsometricMonolithFallback activeIndex={activeIndex} />}>
      <Canvas
        shadows
        camera={{ position: [3.65, 2.45, 3.95], fov: 35 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 0]}>
            <Lightformer form="rect" intensity={2.4} position={[0, 5, -3]} scale={[10, 5, 1]} color="#FFFFFF" />
            <Lightformer form="rect" intensity={1.5} position={[-6, 2, 2]} scale={[6, 4, 1]} color="#EFF6FF" />
            <Lightformer form="rect" intensity={1.3} position={[6, 2, 2]} scale={[6, 4, 1]} color="#F5F5F7" />
            <Lightformer form="ring" intensity={0.9} position={[0, -4, 0]} scale={[8, 8, 1]} color="#E0E7FF" />
          </group>
        </Environment>

        <ambientLight intensity={0.78} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
        <directionalLight position={[-4, 3, -3]} intensity={0.48} color="#DBEAFE" />

        <MonolithRig progressRef={progressRef} />

        <ContactShadows position={[0, -1.95, 0]} opacity={0.22} scale={10} blur={2.6} far={5} />
      </Canvas>
    </ErrorBoundary>
  );
}
