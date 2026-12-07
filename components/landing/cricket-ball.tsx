"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

const RADIUS = 1

function leatherTexture() {
  const canvas = document.createElement("canvas")
  canvas.width = 2048
  canvas.height = 1024
  const draw = canvas.getContext("2d")
  if (!draw) return null

  draw.fillStyle = "#9C2218"
  draw.fillRect(0, 0, canvas.width, canvas.height)

  for (let i = 0; i < 7000; i++) {
    const x = Math.random() * canvas.width
    const y = Math.random() * canvas.height
    draw.fillStyle = `rgba(40, 8, 6, ${Math.random() * 0.16})`
    draw.fillRect(x, y, 2, 1)
  }

  draw.strokeStyle = "rgba(70, 16, 12, 0.45)"
  draw.lineWidth = 4
  for (const u of [0.25, 0.75]) {
    const x = u * canvas.width
    draw.beginPath()
    draw.moveTo(x, 80)
    draw.bezierCurveTo(x + 18, 280, x - 16, 720, x + 6, 944)
    draw.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function seamCurve() {
  const points: THREE.Vector3[] = []
  const steps = 256
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2
    // A real seam is one ridge around the ball, not a flat stripe.
    // The two-lobe wobble keeps it from looking like a drawn equator.
    const lat = 0.1 * Math.sin(2 * t)
    const theta = Math.PI / 2 + lat
    points.push(
      new THREE.Vector3(
        Math.sin(theta) * Math.cos(t),
        Math.cos(theta),
        Math.sin(theta) * Math.sin(t),
      ).multiplyScalar(RADIUS + 0.016),
    )
  }
  return new THREE.CatmullRomCurve3(points, true)
}

function stitches(curve: THREE.Curve<THREE.Vector3>) {
  const count = 168
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.014, 0.078, 0.012),
    new THREE.MeshStandardMaterial({ color: "#F4EFE6", roughness: 0.45 }),
    count,
  )
  const dummy = new THREE.Object3D()
  const tangent = new THREE.Vector3()
  const side = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const basis = new THREE.Matrix4()

  for (let i = 0; i < count; i++) {
    const u = i / count
    const point = curve.getPointAt(u)
    curve.getTangentAt(u, tangent).normalize()
    normal.copy(point).normalize()
    side.crossVectors(tangent, normal).normalize()
    const sign = i % 2 === 0 ? 1 : -1
    dummy.position.copy(point).addScaledVector(side, sign * 0.011)
    basis.makeBasis(tangent, side, normal)
    dummy.quaternion.setFromRotationMatrix(basis)
    dummy.rotateOnAxis(normal, sign * 0.42)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
  }
  mesh.instanceMatrix.needsUpdate = true
  return mesh
}

export function CricketBall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    })
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NoToneMapping
    renderer.toneMappingExposure = 1

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20)
    camera.position.set(0, 0.04, 5.15)

    const texture = leatherTexture()
    const leather = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS, 96, 72),
      new THREE.MeshStandardMaterial({
        map: texture ?? undefined,
        color: "#ffffff",
        roughness: 0.48,
        metalness: 0,
      }),
    )

    const curve = seamCurve()
    const ridge = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 220, 0.02, 8, true),
      new THREE.MeshStandardMaterial({ color: "#E7D3C4", roughness: 0.55 }),
    )
    const thread = stitches(curve)

    const tilt = new THREE.Group()
    tilt.add(leather, ridge, thread)
    // Pitch the equator onto the face so the seam reads as an arc, not a rim.
    tilt.rotation.x = 1.05
    const ball = new THREE.Group()
    ball.add(tilt)
    ball.rotation.y = 0.4
    scene.add(ball)

    scene.add(new THREE.HemisphereLight("#FFE8E2", "#5C2420", 0.55))
    const key = new THREE.DirectionalLight("#FFF7F2", 1.15)
    key.position.set(2.4, 3.2, 4)
    scene.add(key)
    const rim = new THREE.DirectionalLight("#FFD0C4", 0.35)
    rim.position.set(-3.5, 0.6, -2)
    scene.add(rim)

    const hero = canvas.closest(".hero")
    const pointer = { x: 0, y: 0 }
    const onPointer = (event: Event) => {
      if (!(event instanceof PointerEvent)) return
      const box = hero?.getBoundingClientRect()
      if (!box) return
      pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1
      pointer.y = ((event.clientY - box.top) / box.height) * 2 - 1
    }
    hero?.addEventListener("pointermove", onPointer)

    let frame = 0
    let visible = true
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true
    })
    observer.observe(canvas)

    const fit = () => {
      const box = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, box.width < 700 ? 1.5 : 1.75)
      renderer.setPixelRatio(dpr)
      renderer.setSize(Math.max(2, box.width), Math.max(2, box.height), false)
      camera.aspect = box.width / Math.max(1, box.height)
      camera.updateProjectionMatrix()
    }
    const resize = new ResizeObserver(fit)
    resize.observe(canvas)
    fit()

    const loop = () => {
      frame = requestAnimationFrame(loop)
      if (!visible || document.hidden) return
      if (!reduced) ball.rotation.y += 0.0045
      const lean = reduced ? 0 : 1
      tilt.rotation.x += ((1.05 + pointer.y * -0.08 - tilt.rotation.x) * 0.04) * lean
      tilt.rotation.z += ((pointer.x * 0.06 - tilt.rotation.z) * 0.04) * lean
      renderer.render(scene, camera)
    }
    renderer.render(scene, camera)
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      hero?.removeEventListener("pointermove", onPointer)
      leather.geometry.dispose()
      ridge.geometry.dispose()
      thread.geometry.dispose()
      ;(leather.material as THREE.Material).dispose()
      ;(ridge.material as THREE.Material).dispose()
      ;(thread.material as THREE.Material).dispose()
      texture?.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <>
      <div className="ball-shadow" />
      <canvas ref={canvasRef} aria-hidden="true" />
    </>
  )
}
