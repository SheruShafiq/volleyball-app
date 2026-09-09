"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
export default function Court({ rotation = 0 }: { rotation?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const group = useRef<THREE.Group | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!host.current) return;
    const el = host.current;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // WebGL capability can only be established after the canvas mounts.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(12, 16, 20);
    camera.lookAt(0, 0, 0);
    scene.add(new THREE.AmbientLight(0xffffff, 2));
    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(5, 15, 10);
    scene.add(light);
    const root = new THREE.Group();
    scene.add(root);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.22, 19),
      new THREE.MeshStandardMaterial({ color: 0x224d55, roughness: 0.9 }),
    );
    root.add(floor);
    function line(a: number[], b: number[]) {
      const g = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(...a),
        new THREE.Vector3(...b),
      ]);
      root.add(
        new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xc9edc5 })),
      );
    }
    for (const z of [-9, -3, 0, 3, 9]) line([-4.5, 0.15, z], [4.5, 0.15, z]);
    for (const x of [-4.5, 4.5]) line([x, 0.15, -9], [x, 0.15, 9]);
    for (let y = 0.5; y <= 2.5; y += 0.4) line([-5, y, 0], [5, y, 0]);
    for (let x = -5; x <= 5; x += 0.5) line([x, 0.5, 0], [x, 2.5, 0]);
    const players = new THREE.Group();
    group.current = players;
    root.add(players);
    [
      [-3, 2],
      [0, 2],
      [3, 2],
      [3, 6],
      [0, 6],
      [-3, 6],
    ].forEach(([x, z], i) => {
      const p = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.52, 0.3, 32),
        new THREE.MeshStandardMaterial({
          color: i === 4 ? 0xffffff : 0xd4f35a,
        }),
      );
      p.position.set(x, 0.4, z);
      players.add(p);
    });
    let angle = 0;
    const move = (e: PointerEvent) => {
      angle =
        ((e.clientX - el.getBoundingClientRect().left) / el.clientWidth - 0.5) *
        0.3;
    };
    el.addEventListener("pointermove", move);
    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    renderer.setAnimationLoop(() => {
      if (!reduced.matches)
        root.rotation.y += (angle - root.rotation.y) * 0.035;
      renderer.render(scene, camera);
    });
    return () => {
      ro.disconnect();
      el.removeEventListener("pointermove", move);
      renderer.setAnimationLoop(null);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Line) {
          o.geometry.dispose();
          const materials = Array.isArray(o.material)
            ? o.material
            : [o.material];
          materials.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      group.current = null;
    };
  }, []);
  useEffect(() => {
    if (!group.current) return;
    const positions = [
      [-3, 2],
      [0, 2],
      [3, 2],
      [3, 6],
      [0, 6],
      [-3, 6],
    ];
    const tweens = group.current.children.map((p, i) => {
      const [x, z] = positions[(i + rotation) % 6];
      return gsap.to(p.position, {
        x,
        z,
        duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 0.8,
        ease: "power3.inOut",
      });
    });
    return () => tweens.forEach((t) => t.kill());
  }, [rotation]);
  return (
    <div
      ref={host}
      className="court-canvas"
      role="img"
      aria-label={`Volleyball court showing six players in rotation ${rotation + 1}`}
    >
      {failed && (
        <p className="court-fallback">
          Rotation {rotation + 1}:{" "}
          {[1, 2, 3, 4, 5, 6]
            .map((_, i) => ((i + rotation) % 6) + 1)
            .join(" → ")}
          <br />
          3D view is unavailable on this device.
        </p>
      )}
    </div>
  );
}
