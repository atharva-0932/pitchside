"use client"

import { useLayoutEffect, useRef } from "react"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { ContactShadows } from "@react-three/drei"
import { useReducedMotion } from "motion/react"
import type { Group, MeshStandardMaterial, SpotLight } from "three"

function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera } = useThree()

  useLayoutEffect(() => {
    camera.position.set(11, 13, 18)
    camera.lookAt(1.6, 0.4, 0)
  }, [camera])

  useFrame((state) => {
    if (reduced) return
    const t = state.clock.elapsedTime
    const orbit = t * 0.08
    const rig = state.camera
    rig.position.set(
      1.6 + Math.sin(orbit) * 16,
      12.5 + Math.sin(t * 0.2) * 0.35,
      Math.cos(orbit) * 18,
    )
    rig.lookAt(1.6, 0.4, 0)
  })

  return null
}

function TossCoin({ reduced }: { reduced: boolean }) {
  const coin = useRef<Group>(null)

  useFrame((state) => {
    if (!coin.current || reduced) return
    const t = state.clock.elapsedTime
    coin.current.rotation.y = t * 0.7
    coin.current.rotation.x = 1.05
    coin.current.rotation.z = 0.2
    coin.current.position.y = 3.4 + Math.sin(t * 1.4) * 0.22
  })

  return (
    <group ref={coin} position={[0, 3.4, 0]}>
      <pointLight intensity={18} distance={8} color="#ffd56a" />
      <mesh castShadow>
        <cylinderGeometry args={[1.05, 1.05, 0.12, 64]} />
        <meshStandardMaterial
          color="#ffd56a"
          emissive="#f5b942"
          emissiveIntensity={0.65}
          metalness={0.7}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[0, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.28, 0.55, 40]} />
        <meshStandardMaterial
          color="#fff6d8"
          emissive="#f5b942"
          emissiveIntensity={0.55}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

function FloodTower({
  position,
  reduced,
}: {
  position: [number, number, number]
  reduced: boolean
}) {
  const light = useRef<SpotLight>(null)
  const bank = useRef<MeshStandardMaterial>(null)
  const { scene } = useThree()

  useLayoutEffect(() => {
    const spot = light.current
    if (!spot) return
    spot.target.position.set(0, 0.4, 0)
    scene.add(spot.target)
    return () => {
      scene.remove(spot.target)
    }
  }, [scene])

  useFrame((state) => {
    if (reduced || !bank.current) return
    bank.current.emissiveIntensity =
      2.2 + Math.sin(state.clock.elapsedTime * 1.7 + position[0]) * 0.45
  })

  return (
    <group position={position}>
      <mesh position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.045, 0.08, 5, 10]} />
        <meshStandardMaterial color="#2a3344" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 5.15, 0]}>
        <boxGeometry args={[1.55, 0.2, 0.38]} />
        <meshStandardMaterial
          ref={bank}
          color="#fff8e8"
          emissive="#f5b942"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
      <spotLight
        ref={light}
        position={[0, 5, 0]}
        angle={0.62}
        penumbra={0.8}
        intensity={180}
        distance={55}
        decay={2}
        color="#fff4d4"
      />
    </group>
  )
}

function Stumps({ z }: { z: number }) {
  return (
    <group position={[0, 0, z]}>
      {[-0.14, 0, 0.14].map((x) => (
        <mesh key={x} position={[x, 0.36, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.72, 8]} />
          <meshStandardMaterial color="#f0ddb0" roughness={0.45} />
        </mesh>
      ))}
      <mesh position={[0, 0.74, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.016, 0.016, 0.32, 8]} />
        <meshStandardMaterial color="#fff4d4" />
      </mesh>
    </group>
  )
}

function Ground() {
  const seats = Array.from({ length: 26 }, (_, index) => {
    const angle = (index / 26) * Math.PI * 2
    const radius = 15.4
    return (
      <mesh
        key={index}
        position={[Math.cos(angle) * radius, 0.7, Math.sin(angle) * radius]}
        rotation={[0, -angle, 0]}
      >
        <boxGeometry args={[2.4, 1.5, 1.1]} />
        <meshStandardMaterial color={index % 2 === 0 ? "#10182a" : "#0c1220"} roughness={0.92} />
      </mesh>
    )
  })

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]}>
        <circleGeometry args={[22, 72]} />
        <meshStandardMaterial color="#083526" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[12.4, 72]} />
        <meshStandardMaterial color="#0d5a3c" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <ringGeometry args={[11.55, 11.72, 80]} />
        <meshStandardMaterial color="#f4f0e6" roughness={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[3.15, 20.2]} />
        <meshStandardMaterial color="#a67c45" roughness={0.82} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[1.15, 17.6]} />
        <meshStandardMaterial color="#c4a36a" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
        <planeGeometry args={[3.15, 20.2]} />
        <meshPhysicalMaterial color="#e7fff6" transparent opacity={0.09} roughness={0.08} metalness={0.15} />
      </mesh>
      {[-8.7, 8.7].map((z) => (
        <mesh key={`bowl-${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, z]}>
          <planeGeometry args={[2.5, 0.07]} />
          <meshStandardMaterial color="#f7f3ea" roughness={0.4} />
        </mesh>
      ))}
      {[-7.85, 7.85].map((z) => (
        <mesh key={`pop-${z}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, z]}>
          <planeGeometry args={[3.7, 0.055]} />
          <meshStandardMaterial color="#f7f3ea" roughness={0.4} />
        </mesh>
      ))}
      <Stumps z={-9.15} />
      <Stumps z={9.15} />
      {seats}
    </group>
  )
}

function Stadium({ reduced }: { reduced: boolean }) {
  return (
    <>
      <color attach="background" args={["#070b14"]} />
      <fog attach="fog" args={["#070b14", 16, 34]} />
      <ambientLight intensity={0.28} />
      <directionalLight position={[4, 8, 6]} intensity={1.15} color="#fff6e0" />
      <directionalLight position={[-7, 4, -3]} intensity={0.35} color="#3ee0c5" />
      <CameraRig reduced={reduced} />
      <Ground />
      <TossCoin reduced={reduced} />
      <FloodTower position={[-8.5, 0, -8]} reduced={reduced} />
      <FloodTower position={[8.5, 0, -8]} reduced={reduced} />
      <FloodTower position={[-8.5, 0, 8]} reduced={reduced} />
      <FloodTower position={[8.5, 0, 8]} reduced={reduced} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.45} scale={28} blur={2.2} far={6} />
    </>
  )
}

export function StadiumScene() {
  const reduced = useReducedMotion() ?? false

  return (
    <Canvas
      camera={{ position: [11, 13, 18], fov: 34, near: 0.1, far: 90 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      frameloop={reduced ? "demand" : "always"}
      style={{ width: "100%", height: "100%" }}
    >
      <Stadium reduced={reduced} />
    </Canvas>
  )
}
