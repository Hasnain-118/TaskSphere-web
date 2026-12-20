import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'

function OrbitingWorkspace() {
  const model = useRef()
  const elapsed = useRef(0)
  const reducedMotion = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useFrame((_, delta) => {
    if (!model.current || reducedMotion) return
    elapsed.current += delta
    model.current.rotation.y += delta * 0.18
    model.current.rotation.x = Math.sin(elapsed.current * 0.35) * 0.08
    model.current.position.y = Math.sin(elapsed.current * 0.7) * 0.08
  })

  return <group
    ref={model}
    onPointerMove={(event) => {
      if (model.current && !reducedMotion) {
        model.current.rotation.y += event.movementX * 0.002
        model.current.rotation.x += event.movementY * 0.002
      }
    }}
  >
    <mesh castShadow>
      <icosahedronGeometry args={[0.92, 2]} />
      <meshStandardMaterial color="#647b60" roughness={0.92} metalness={0} />
    </mesh>
    <mesh rotation={[0.8, 0.2, 0.15]}>
      <torusGeometry args={[1.3, 0.018, 12, 100]} />
      <meshStandardMaterial color="#bf875d" roughness={0.36} metalness={0.32} />
    </mesh>
    <mesh rotation={[1.35, 0.8, 0.55]}>
      <torusGeometry args={[1.48, 0.012, 10, 100]} />
      <meshStandardMaterial color="#a6b69b" roughness={0.4} metalness={0.2} />
    </mesh>
    <mesh position={[1.28, 0.2, 0.18]}>
      <sphereGeometry args={[0.085, 20, 20]} />
      <meshStandardMaterial color="#e0b778" emissive="#8e6840" emissiveIntensity={0.24} />
    </mesh>
  </group>
}

export default function TaskSphereModel() {
  return <div className="about-model" aria-label="Interactive three-dimensional TaskSphere illustration">
    <Canvas
      camera={{ position: [0, 0, 4], fov: 42 }}
      dpr={[1, 1.5]}
      fallback={<div className="about-model-fallback">TaskSphere</div>}
      gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 4, 5]} intensity={0.95} />
      <pointLight position={[-3, -1, 2]} color="#c6d1bc" intensity={0.45} />
      <OrbitingWorkspace />
    </Canvas>
    <span className="model-caption">A little structure for the big picture</span>
  </div>
}
