import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars, Html } from '@react-three/drei'
import * as THREE from 'three'

// ─── Building constants ────────────────────────────────────────────────────────
const BW = 6, BD = 5, FLOORS = 7
const BH = FLOORS * 1.4
const BX = -2  // building center X (scene center)

// ─── Ground ───────────────────────────────────────────────────────────────────
function Ground() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0d1a10" roughness={1} />
      </mesh>
      {/* Main road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[60, 4]} />
        <meshStandardMaterial color="#1a1a2e" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[60, 0.14]} />
        <meshStandardMaterial color="#f0d060" emissive="#f0d060" emissiveIntensity={0.3} />
      </mesh>
    </group>
  )
}

// ─── Context buildings ────────────────────────────────────────────────────────
function ContextBuildings() {
  const buildings = useMemo(() => [
    { x: -16, z: -6,  w: 4, h: 5,  d: 4 },
    { x: -16, z:  4,  w: 4, h: 8,  d: 4 },
    { x:  8,  z: -8,  w: 5, h: 7,  d: 4 },
    { x:  8,  z:  2,  w: 5, h: 10, d: 4 },
    { x:  0,  z: -14, w: 4, h: 6,  d: 4 },
    { x: -8,  z: -14, w: 5, h: 9,  d: 4 },
  ], [])

  return (
    <group>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#1a2535' : '#162030'} roughness={0.7} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0, b.d / 2 + 0.01]}>
            <planeGeometry args={[b.w * 0.8, b.h * 0.8]} />
            <meshStandardMaterial color="#0a1830" emissive="#003366" emissiveIntensity={0.4} transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ─── Empty lot (ДО) ───────────────────────────────────────────────────────────
function EmptyLot() {
  const pulseRef = useRef<THREE.Mesh>(null!)

  useFrame(({ clock }) => {
    if (!pulseRef.current) return
    const t = clock.getElapsedTime()
    ;(pulseRef.current.material as THREE.MeshStandardMaterial).opacity =
      0.1 + Math.abs(Math.sin(t * 0.8)) * 0.1
  })

  return (
    <group position={[BX, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[8, 7]} />
        <meshStandardMaterial color="#1a1508" roughness={1} />
      </mesh>
      {/* Boundary posts */}
      {[[-4, -3.5], [4, -3.5], [-4, 3.5], [4, 3.5]].map(([fx, fz], i) => (
        <mesh key={i} position={[fx, 0.5, fz]}>
          <cylinderGeometry args={[0.07, 0.07, 1, 6]} />
          <meshStandardMaterial color="#8a7050" roughness={0.9} />
        </mesh>
      ))}
      {/* Rubble */}
      {[[1.2, 0.1, 0.8], [-1.5, 0.08, -0.6], [2.2, 0.07, -1.2], [-0.3, 0.09, 1.8]].map(([px, py, pz], i) => (
        <mesh key={i} position={[px, py, pz]} rotation={[0, i * 0.9, 0]}>
          <boxGeometry args={[0.5 + i * 0.1, 0.2, 0.35 + i * 0.08]} />
          <meshStandardMaterial color="#2a2018" roughness={1} />
        </mesh>
      ))}
      {/* Quiet monitor pulse ring */}
      <mesh ref={pulseRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[4.5, 5, 48]} />
        <meshStandardMaterial color="#0088ff" emissive="#0044ff" emissiveIntensity={1}
          transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

// ─── Horizontal scan plane (sweeps bottom → top of building) ──────────────────
function ScanPlane() {
  const ref = useRef<THREE.Mesh>(null!)
  const lightRef = useRef<THREE.PointLight>(null!)
  const CYCLE = 2.2

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    const phase = (t % CYCLE) / CYCLE
    const y = phase * (BH + 0.5) - 0.3

    if (ref.current) {
      ref.current.position.y = y
      ;(ref.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        3 + Math.sin(t * 20) * 1
    }
    if (lightRef.current) {
      lightRef.current.position.y = y
    }
  })

  return (
    <group position={[BX, 0, 0]}>
      {/* Thin glowing horizontal plane */}
      <mesh ref={ref}>
        <boxGeometry args={[BW + 1.2, 0.07, BD + 1.2]} />
        <meshStandardMaterial color="#ff6b35" emissive="#ff4400"
          emissiveIntensity={4} transparent opacity={0.85} />
      </mesh>
      {/* Moving point light following the plane */}
      <pointLight ref={lightRef} color="#ff6b35" intensity={8} distance={6} decay={2} />
    </group>
  )
}

// ─── Corner detection brackets ────────────────────────────────────────────────
function CornerBrackets() {
  const ref = useRef<THREE.Group>(null!)
  const L = 1.4   // bracket arm length
  const T = 0.1   // bracket thickness
  const pad = 0.5 // padding beyond building

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (!ref.current) return
    const intensity = 1.5 + Math.sin(t * 3) * 1
    ref.current.traverse(c => {
      if (c instanceof THREE.Mesh) {
        ;(c.material as THREE.MeshStandardMaterial).emissiveIntensity = intensity
      }
    })
  })

  const hw = BW / 2 + pad
  const hh = BH / 2 + pad
  const hd = BD / 2 + pad

  // 8 corners: [x sign, y sign, z sign]
  const corners: [number, number, number][] = [
    [-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1],
    [-1, -1,  1], [1, -1,  1], [-1, 1,  1], [1, 1,  1],
  ]

  const mat = <meshStandardMaterial color="#ff6b35" emissive="#ff3300" emissiveIntensity={2} />

  return (
    <group ref={ref} position={[BX, BH / 2, 0]}>
      {corners.map(([sx, sy, sz], ci) => (
        <group key={ci} position={[sx * hw, sy * hh, sz * hd]}>
          {/* Horizontal arm X */}
          <mesh position={[-sx * L / 2, 0, 0]}>
            <boxGeometry args={[L, T, T]} />
            {mat}
          </mesh>
          {/* Horizontal arm Z */}
          <mesh position={[0, 0, -sz * L / 2]}>
            <boxGeometry args={[T, T, L]} />
            {mat}
          </mesh>
          {/* Vertical arm Y */}
          <mesh position={[0, -sy * L / 2, 0]}>
            <boxGeometry args={[T, L, T]} />
            {mat}
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ─── Building scanlines (horizontal strips scrolling down building face) ──────
function BuildingHighlight() {
  const ref = useRef<THREE.Mesh>(null!)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (!ref.current) return
    ;(ref.current.material as THREE.MeshStandardMaterial).opacity =
      0.25 + Math.sin(t * 2.5) * 0.15
    ;(ref.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
      0.5 + Math.sin(t * 2.5) * 0.3
  })

  return (
    <mesh ref={ref} position={[BX, BH / 2, BD / 2 + 0.05]}>
      <planeGeometry args={[BW, BH]} />
      <meshStandardMaterial color="#ff6b35" emissive="#ff3300" emissiveIntensity={0.5}
        transparent opacity={0.25} side={THREE.DoubleSide} />
    </mesh>
  )
}

// ─── New building (ПОСЛЕ) ─────────────────────────────────────────────────────
function NewBuilding() {
  const edgesGeo = useMemo(() =>
    new THREE.EdgesGeometry(new THREE.BoxGeometry(BW + 1, BH + 1, BD + 1)), [])

  const boxRef = useRef<THREE.LineSegments>(null!)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (boxRef.current) {
      ;(boxRef.current.material as THREE.LineBasicMaterial).opacity =
        0.6 + Math.sin(t * 5) * 0.4
    }
  })

  return (
    <group position={[BX, 0, 0]}>
      {/* Building body */}
      <group position={[0, BH / 2, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[BW, BH, BD]} />
          <meshStandardMaterial color="#1e3050" roughness={0.6} metalness={0.3}
            emissive="#001833" emissiveIntensity={0.4} />
        </mesh>

        {/* Windows */}
        {Array.from({ length: FLOORS }, (_, fi) =>
          [-1.6, 0, 1.6].map((wx, wi) => (
            <mesh key={`${fi}-${wi}`} position={[wx, -BH / 2 + fi * 1.4 + 0.7, BD / 2 + 0.01]}>
              <planeGeometry args={[1.1, 0.95]} />
              <meshStandardMaterial color="#aaccff" emissive="#2255ff"
                emissiveIntensity={0.7} transparent opacity={0.85} />
            </mesh>
          ))
        )}

        {/* Roof */}
        <mesh position={[0, BH / 2 + 0.1, 0]}>
          <boxGeometry args={[BW + 0.3, 0.2, BD + 0.3]} />
          <meshStandardMaterial color="#2a4060" roughness={0.4} metalness={0.5} />
        </mesh>

        {/* Wireframe detection box */}
        <lineSegments ref={boxRef}>
          <primitive object={edgesGeo} />
          <lineBasicMaterial color="#ff6b35" transparent opacity={0.8} linewidth={2} />
        </lineSegments>
      </group>

      {/* Ground detection glow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[11, 9]} />
        <meshStandardMaterial color="#ff6b35" emissive="#ff4400" emissiveIntensity={1}
          transparent opacity={0.12} />
      </mesh>

      <pointLight position={[0, BH + 3, 0]} color="#ff6b35" intensity={4} distance={12} decay={2} />
    </group>
  )
}

// ─── Drone ────────────────────────────────────────────────────────────────────
function Drone({ mode }: { mode: 'patrol' | 'scan' }) {
  const ref = useRef<THREE.Group>(null!)
  const rotors = useRef<THREE.Mesh[]>([])
  const beamRef = useRef<THREE.Mesh>(null!)
  const spotRef = useRef<THREE.SpotLight>(null!)

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (!ref.current) return

    if (mode === 'patrol') {
      const r = 9
      ref.current.position.x = Math.cos(t * 0.35) * r
      ref.current.position.y = 8 + Math.sin(t * 0.5) * 0.6
      ref.current.position.z = Math.sin(t * 0.35) * r
      ref.current.rotation.y = -t * 0.35 + Math.PI
    } else {
      // Orbit tightly around building
      const r = 6
      ref.current.position.x = Math.cos(t * 0.8) * r + BX
      ref.current.position.y = BH * 0.7 + Math.sin(t * 1.1) * 1.2
      ref.current.position.z = Math.sin(t * 0.8) * r * 0.65
      ref.current.rotation.y = Math.atan2(
        BX - ref.current.position.x,
        0 - ref.current.position.z
      )
    }

    rotors.current.forEach((r, i) => {
      if (r) r.rotation.y += i % 2 === 0 ? 1.1 : -1.1
    })

    if (beamRef.current && mode === 'scan') {
      const t2 = clock.getElapsedTime()
      ;(beamRef.current.material as THREE.MeshStandardMaterial).opacity =
        0.12 + Math.abs(Math.sin(t2 * 3)) * 0.1
    }

    if (spotRef.current) {
      spotRef.current.intensity = mode === 'scan' ? 20 : 8
    }
  })

  return (
    <group ref={ref}>
      {/* Body */}
      <mesh castShadow>
        <boxGeometry args={[0.42, 0.14, 0.42]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.15}
          emissive={mode === 'scan' ? '#ff4400' : '#003366'} emissiveIntensity={0.5} />
      </mesh>
      {/* Dome */}
      <mesh position={[0, 0.11, 0]}>
        <sphereGeometry args={[0.18, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#0f172a" metalness={0.95} roughness={0.1}
          emissive="#003366" emissiveIntensity={0.4} />
      </mesh>
      {/* Camera */}
      <mesh position={[0, -0.09, 0.18]}>
        <sphereGeometry args={[0.08, 10, 10]} />
        <meshStandardMaterial color="#0a0f1e" metalness={0.95} roughness={0.05}
          emissive={mode === 'scan' ? '#ff6600' : '#0066ff'} emissiveIntensity={1.5} />
      </mesh>

      {/* Arms & rotors */}
      {([[0.46, 0, 0.46], [-0.46, 0, 0.46], [0.46, 0, -0.46], [-0.46, 0, -0.46]] as const).map(([ax, ay, az], i) => (
        <group key={i} position={[ax, ay, az]}>
          <mesh>
            <cylinderGeometry args={[0.065, 0.065, 0.065, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh ref={el => { if (el) rotors.current[i] = el }} position={[0, 0.065, 0]}>
            <boxGeometry args={[0.42, 0.013, 0.07]} />
            <meshStandardMaterial color="#334155" transparent opacity={0.85}
              emissive="#3b82f6" emissiveIntensity={0.4} />
          </mesh>
          {/* Blur disc */}
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.24, 0.24, 0.004, 24]} />
            <meshStandardMaterial color="#aaccff" transparent opacity={0.1} />
          </mesh>
        </group>
      ))}

      {/* LEDs */}
      <mesh position={[0.44, 0, 0.44]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial color={mode === 'scan' ? '#ff4400' : '#00ff44'}
          emissive={mode === 'scan' ? '#ff4400' : '#00ff44'} emissiveIntensity={6} />
      </mesh>
      <mesh position={[-0.44, 0, -0.44]}>
        <sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial color="#ff2244" emissive="#ff2244" emissiveIntensity={6} />
      </mesh>

      {/* Scan beam cone downward */}
      {mode === 'scan' && (
        <mesh ref={beamRef} position={[0, -1.2, 0]}>
          <coneGeometry args={[1.2, 2.4, 20, 1, true]} />
          <meshStandardMaterial color="#ff7733" transparent opacity={0.15}
            side={THREE.DoubleSide} emissive="#ff4400" emissiveIntensity={0.5} />
        </mesh>
      )}

      {/* Spotlight */}
      <spotLight ref={spotRef} position={[0, 0, 0.1]} angle={0.5} penumbra={0.6}
        intensity={mode === 'scan' ? 20 : 8} color={mode === 'scan' ? '#ff8844' : '#ffffff'}
        distance={25} />

      {/* Status label */}
      <Html position={[0, 1.2, 0]} center style={{ pointerEvents: 'none' }}>
        <div style={{
          background: mode === 'scan' ? 'rgba(255,60,0,0.85)' : 'rgba(0,30,80,0.85)',
          border: `1px solid ${mode === 'scan' ? '#ff6b35' : '#00aaff'}`,
          color: mode === 'scan' ? '#ffccaa' : '#88ddff',
          fontFamily: 'monospace', fontSize: 10, fontWeight: 700,
          padding: '3px 8px', borderRadius: 3, whiteSpace: 'nowrap',
          letterSpacing: '0.08em',
        }}>
          {mode === 'scan' ? '⚠ СКАНИРОВАНИЕ' : '◉ ПАТРУЛИРОВАНИЕ'}
        </div>
      </Html>
    </group>
  )
}

// ─── After status overlay (floating in 3D) ────────────────────────────────────
function AfterStatusLabel() {
  const ref = useRef<{ t: number }>({ t: 0 })

  useFrame((_, delta) => { ref.current.t += delta })

  return (
    <Html position={[BX, BH + 2.5, 0]} center style={{ pointerEvents: 'none' }}>
      <div style={{
        background: 'rgba(180,30,0,0.9)',
        border: '1px solid #ff6b35',
        color: '#ffddcc',
        fontFamily: 'monospace', fontSize: 11, fontWeight: 700,
        padding: '5px 14px', borderRadius: 4, whiteSpace: 'nowrap',
        letterSpacing: '0.1em', textAlign: 'center',
        boxShadow: '0 0 12px rgba(255,100,0,0.6)',
      }}>
        ⚠ ИИ: НОВЫЙ ОБЪЕКТ ВЫЯВЛЕН<br />
        <span style={{ fontSize: 9, opacity: 0.75, fontWeight: 400 }}>ТРЕБУЕТСЯ ВЕРИФИКАЦИЯ</span>
      </div>
    </Html>
  )
}

// ─── Before status overlay ────────────────────────────────────────────────────
function BeforeStatusLabel() {
  return (
    <Html position={[BX, 3.5, 0]} center style={{ pointerEvents: 'none' }}>
      <div style={{
        background: 'rgba(0,20,60,0.85)',
        border: '1px solid rgba(0,150,255,0.5)',
        color: 'rgba(100,200,255,0.8)',
        fontFamily: 'monospace', fontSize: 10, fontWeight: 700,
        padding: '4px 12px', borderRadius: 3, whiteSpace: 'nowrap',
        letterSpacing: '0.1em',
      }}>
        ◉ МОНИТОРИНГ · ОБЪЕКТ НЕ ВЫЯВЛЕН
      </div>
    </Html>
  )
}

// ─── Before scene content ─────────────────────────────────────────────────────
function BeforeContent() {
  return (
    <>
      <Stars radius={60} depth={40} count={3000} factor={3.5} saturation={0.2} fade speed={0.3} />
      <ambientLight intensity={0.45} color="#c0d0ff" />
      <directionalLight position={[15, 25, 10]} intensity={2.2} color="#fff4e0" castShadow />
      <directionalLight position={[-10, 15, -8]} intensity={0.5} color="#6688ff" />
      <fog attach="fog" args={['#060c18', 40, 90]} />
      <Ground />
      <ContextBuildings />
      <EmptyLot />
      <Drone mode="patrol" />
      <BeforeStatusLabel />
      <OrbitControls enablePan={false} minDistance={6} maxDistance={40}
        maxPolarAngle={Math.PI / 2.1} target={[BX, 3, 0]} />
    </>
  )
}

// ─── After scene content ──────────────────────────────────────────────────────
function AfterContent() {
  return (
    <>
      <Stars radius={60} depth={40} count={3000} factor={3.5} saturation={0.2} fade speed={0.3} />
      <ambientLight intensity={0.45} color="#c0d0ff" />
      <directionalLight position={[15, 25, 10]} intensity={2.2} color="#fff4e0" castShadow />
      <directionalLight position={[-10, 15, -8]} intensity={0.5} color="#6688ff" />
      <fog attach="fog" args={['#060c18', 40, 90]} />
      <Ground />
      <ContextBuildings />
      <NewBuilding />
      <ScanPlane />
      <CornerBrackets />
      <BuildingHighlight />
      <Drone mode="scan" />
      <AfterStatusLabel />
      <OrbitControls enablePan={false} minDistance={5} maxDistance={40}
        maxPolarAngle={Math.PI / 2.1} target={[BX, BH / 2, 0]} />
    </>
  )
}

// ─── Exports ──────────────────────────────────────────────────────────────────
export function BeforeScene() {
  return (
    <Canvas shadows camera={{ position: [10, 9, 14], fov: 52 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: false }}
      onCreated={({ gl }) => gl.setClearColor('#060c18')}>
      <BeforeContent />
    </Canvas>
  )
}

export function AfterScene() {
  return (
    <Canvas shadows camera={{ position: [10, 9, 14], fov: 52 }}
      style={{ width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: false }}
      onCreated={({ gl }) => gl.setClearColor('#060c18')}>
      <AfterContent />
    </Canvas>
  )
}
