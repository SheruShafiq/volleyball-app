"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import {
  receiveFor,
  phasePosition,
  settingTarget,
  type ReceivePhase,
  type RoleId,
} from "./lib/formation";
type SceneState = {
  scene: THREE.Scene;
  players: THREE.Mesh[];
  ball: THREE.Mesh;
  guides: THREE.Group;
  halos: THREE.Mesh[];
};
const serveOrigin = new THREE.Vector3(-3.4, 1.5, -2.15);
function disposeObject(object: THREE.Object3D) {
  object.traverse((o) => {
    if (o instanceof THREE.Mesh || o instanceof THREE.Line) {
      o.geometry.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) =>
        m.dispose(),
      );
    }
  });
}
export default function Court({
  rotation = 0,
  selected = "S",
  phase = 0,
  replay = 0,
  playing = false,
  onSelect,
}: {
  rotation?: number;
  selected?: RoleId;
  phase?: ReceivePhase;
  replay?: number;
  playing?: boolean;
  onSelect?: (id: RoleId) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLButtonElement | null)[]>([]);
  const targetLabel = useRef<HTMLSpanElement>(null);
  const serveLabel = useRef<HTMLSpanElement>(null);
  const sceneState = useRef<SceneState | null>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const playback = useRef(false);
  const [failed, setFailed] = useState(false);
  const players = receiveFor(rotation);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    const el: HTMLDivElement = container;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      // WebGL capability is established only after mounting the canvas.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-6, 6, 7, -7, 0.1, 100);
    camera.position.set(0, 25, 9);
    camera.lookAt(0, 0, 3.2);
    scene.add(new THREE.AmbientLight(0xffffff, 2.1));
    const light = new THREE.DirectionalLight(0xffffff, 2.5);
    light.position.set(-4, 15, 8);
    scene.add(light);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(9, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: "#254c43", roughness: 1 }),
    );
    floor.position.set(0, -0.1, 3);
    scene.add(floor);
    const opponent = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 3),
      new THREE.MeshBasicMaterial({ color: "#456655" }),
    );
    opponent.rotation.x = -Math.PI / 2;
    opponent.position.set(0, 0.005, -1.5);
    scene.add(opponent);
    function line(
      points: THREE.Vector3[],
      color: string,
      group: THREE.Group | THREE.Scene = scene,
      dashed = false,
    ) {
      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const material = dashed
        ? new THREE.LineDashedMaterial({
            color,
            dashSize: 0.15,
            gapSize: 0.12,
            transparent: true,
            opacity: 0.85,
          })
        : new THREE.LineBasicMaterial({ color });
      const l = new THREE.Line(geo, material);
      l.computeLineDistances();
      group.add(l);
      return l;
    }
    for (const z of [-3, 0, 3, 9])
      line(
        [new THREE.Vector3(-4.5, 0.02, z), new THREE.Vector3(4.5, 0.02, z)],
        z === 0 ? "#ffffff" : "#a3bba1",
      );
    for (const x of [-4.5, 4.5])
      line(
        [new THREE.Vector3(x, 0.02, -3), new THREE.Vector3(x, 0.02, 9)],
        "#a3bba1",
      );
    // A shallow net preserves depth while keeping every player visible.
    for (const y of [0.12, 0.36, 0.6])
      line(
        [new THREE.Vector3(-4.65, y, 0), new THREE.Vector3(4.65, y, 0)],
        "#dae7d6",
      );
    for (let x = -4.6; x <= 4.6; x += 0.35)
      line(
        [new THREE.Vector3(x, 0.12, 0), new THREE.Vector3(x, 0.6, 0)],
        "#819d83",
      );
    const target = new THREE.Mesh(
      new THREE.RingGeometry(0.43, 0.48, 48),
      new THREE.MeshBasicMaterial({ color: "#e4f49a", side: THREE.DoubleSide }),
    );
    target.rotation.x = -Math.PI / 2;
    target.position.set(settingTarget.x, 0.04, settingTarget.z);
    scene.add(target);
    const markers: THREE.Mesh[] = [];
    const halos: THREE.Mesh[] = [];
    receiveFor(0).forEach((p) => {
      const marker = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.4, 0.26, 32),
        new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.65 }),
      );
      marker.position.set(p.x, 0.22, p.z);
      scene.add(marker);
      markers.push(marker);
      const halo = new THREE.Mesh(
        new THREE.RingGeometry(0.76, 0.84, 48),
        new THREE.MeshBasicMaterial({
          color: "#a7d6ff",
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide,
        }),
      );
      halo.rotation.x = -Math.PI / 2;
      halo.position.set(p.x, 0.04, p.z);
      scene.add(halo);
      halos.push(halo);
    });
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 24, 16),
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.45 }),
    );
    ball.position.copy(serveOrigin);
    scene.add(ball);
    const guides = new THREE.Group();
    scene.add(guides);
    sceneState.current = { scene, players: markers, ball, guides, halos };
    const resize = () => {
      const width = el.clientWidth,
        height = el.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height);
      const aspect = width / height;
      const vertical = Math.max(12.8, 10.5 / aspect);
      camera.left = (-vertical * aspect) / 2;
      camera.right = (vertical * aspect) / 2;
      camera.top = vertical / 2;
      camera.bottom = -vertical / 2;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    const point = new THREE.Vector3();
    function place(label: HTMLElement | null, position: THREE.Vector3) {
      if (!label) return;
      point.copy(position).project(camera);
      label.style.transform = `translate(-50%, -50%) translate(${(point.x * 0.5 + 0.5) * el.clientWidth}px,${(-point.y * 0.5 + 0.5) * el.clientHeight}px)`;
      label.style.visibility = "visible";
    }
    renderer.setAnimationLoop(() => {
      renderer.render(scene, camera);
      markers.forEach((p, i) => {
        place(
          labels.current[i],
          new THREE.Vector3(p.position.x, 0.75, p.position.z),
        );
        halos[i].position.set(p.position.x, 0.04, p.position.z);
      });
      place(targetLabel.current, new THREE.Vector3(settingTarget.x, 0.15, 0.2));
      place(serveLabel.current, new THREE.Vector3(0.6, 0.1, -1.9));
    });
    return () => {
      animation.current?.kill();
      observer.disconnect();
      renderer.setAnimationLoop(null);
      disposeObject(scene);
      renderer.dispose();
      renderer.domElement.remove();
      sceneState.current = null;
    };
  }, []);
  useEffect(() => {
    playback.current = playing;
  }, [playing]);
  useEffect(() => {
    const state = sceneState.current;
    if (!state) return;
    const p = receiveFor(rotation);
    animation.current?.kill();
    for (const child of [...state.guides.children]) {
      disposeObject(child);
      state.guides.remove(child);
    }
    function guide(curve: THREE.Curve<THREE.Vector3>, color: string) {
      const geometry = new THREE.BufferGeometry().setFromPoints(
        curve.getPoints(48),
      );
      const material = new THREE.LineDashedMaterial({
        color,
        dashSize: 0.12,
        gapSize: 0.1,
        transparent: true,
        opacity: 0.7,
      });
      const line = new THREE.Line(geometry, material);
      line.computeLineDistances();
      state!.guides.add(line);
    }
    const setter = p.find((p) => p.id === "S")!,
      libero = p.find((p) => p.libero)!,
      hitter = p.find((p) => p.frontRow && p.id.startsWith("OH"))!;
    const setterRoute = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(setter.x, 0.22, setter.z),
      new THREE.Vector3(
        rotation === 0 ? 4 : settingTarget.x,
        0.22,
        Math.max(1.3, setter.z * 0.5),
      ),
      new THREE.Vector3(settingTarget.x, 0.22, settingTarget.z),
    );
    if (phase < 2) guide(setterRoute, "#e2f391");
    const passOrigin = new THREE.Vector3(libero.x, 1, libero.z);
    const setPoint = new THREE.Vector3(settingTarget.x, 1.7, settingTarget.z);
    const hitterPoint = phasePosition(rotation, hitter.id, 3);
    const ballCurve =
      phase === 1
        ? new THREE.QuadraticBezierCurve3(
            serveOrigin,
            new THREE.Vector3(-1, 3, 2),
            passOrigin,
          )
        : phase === 2
          ? new THREE.QuadraticBezierCurve3(
              passOrigin,
              new THREE.Vector3(0.5, 4, 3),
              setPoint,
            )
          : new THREE.QuadraticBezierCurve3(
              setPoint,
              new THREE.Vector3(hitterPoint.x * 0.5, 3.6, 1.4),
              new THREE.Vector3(hitterPoint.x, 1.9, hitterPoint.z),
            );
    if (phase > 0) guide(ballCurve, "#f4f7ec");
    const tl = gsap.timeline({ paused: true });
    animation.current = tl;
    p.forEach((player, i) => {
      const current = phasePosition(rotation, player.id, phase),
        previous = phasePosition(
          rotation,
          player.id,
          Math.max(0, phase - 1) as ReceivePhase,
        );
      (state.players[i].material as THREE.MeshStandardMaterial).color.set(
        player.color,
      );
      state.halos[i].visible = player.passer && phase < 2;
      state.players[i].position.set(previous.x, 0.22, previous.z);
      if (phase === 1 && player.id === "S") {
        const travel = { t: 0 };
        tl.to(
          travel,
          {
            t: 1,
            duration: 2.1,
            ease: "power1.inOut",
            onUpdate: () =>
              state.players[i].position.copy(setterRoute.getPoint(travel.t)),
          },
          0.15,
        );
      } else
        tl.to(
          state.players[i].position,
          { x: current.x, z: current.z, duration: 1.5, ease: "power2.inOut" },
          0,
        );
    });
    if (phase === 0) state.ball.position.copy(serveOrigin);
    else {
      const ballTravel = { t: 0 };
      state.ball.position.copy(ballCurve.getPoint(0));
      tl.to(
        ballTravel,
        {
          t: 1,
          duration: 2.7,
          ease: "none",
          onUpdate: () =>
            state.ball.position.copy(ballCurve.getPoint(ballTravel.t)),
        },
        0,
      );
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || !playback.current) {
      tl.progress(1, true).pause();
      // Seeking with callbacks suppressed does not run curve onUpdate hooks.
      // Explicit endpoints also provide an accurate reduced-motion diagram.
      p.forEach((player, i) => {
        const end = phasePosition(rotation, player.id, phase);
        state.players[i].position.set(end.x, 0.22, end.z);
      });
      state.ball.position.copy(
        phase === 0 ? serveOrigin : ballCurve.getPoint(1),
      );
    } else tl.play();
    return () => {
      tl.kill();
    };
  }, [rotation, phase, replay]);
  useEffect(() => {
    playback.current = playing;
    if (playing) {
      if (animation.current?.progress() === 1) animation.current.restart();
      else animation.current?.play();
    } else animation.current?.pause();
  }, [playing]);
  return (
    <div className="receive-canvas" ref={host}>
      {!failed && (
        <div className="receive-labels">
          <span ref={serveLabel} className="receive-server-label">
            OPPONENT SERVES ↓
          </span>
          <span ref={targetLabel} className="receive-target-label">
            SET HERE
          </span>
          {players.map((p, i) => (
            <button
              key={p.id}
              ref={(el) => {
                labels.current[i] = el;
              }}
              className={`receive-token ${selected === p.id ? "selected" : ""} ${p.passer && phase < 2 ? "passing" : ""}`}
              style={{ background: p.color }}
              onClick={() => onSelect?.(p.id)}
              aria-label={`${p.name}, ${p.frontRow ? "front" : "back"} row, rotation zone ${p.zone}${p.passer ? ", serve receiver" : ""}`}
              aria-pressed={selected === p.id}
            >
              {p.label}
              <span>{p.frontRow ? "F" : "B"}</span>
            </button>
          ))}
        </div>
      )}
      <span className="receive-net-label">NET</span>
      <span className="receive-baseline-label">
        YOUR BASELINE · F = FRONT ROW · B = BACK ROW
      </span>
      {failed && (
        <svg
          className="receive-fallback"
          viewBox="0 0 400 470"
          role="img"
          aria-label={`Serve receive rotation ${rotation + 1}, step ${phase + 1}`}
        >
          <rect x="30" y="30" width="340" height="400" rx="5" fill="#254c43" />
          <path d="M30 100 H370 M30 210 H370" stroke="#dae8ca" />
          {players.map((p) => {
            const pos = phasePosition(rotation, p.id, phase);
            return (
              <g
                key={p.id}
                transform={`translate(${200 + pos.x * 35} ${100 + pos.z * 35})`}
              >
                <circle r="16" fill={p.color} />
                <text y="5" textAnchor="middle" fontSize="12" fill="#243b30">
                  {p.label}
                </text>
              </g>
            );
          })}
          <text
            x="200"
            y="460"
            textAnchor="middle"
            fill="#526b48"
            fontSize="12"
          >
            2D view · Use the steps to follow the play
          </text>
        </svg>
      )}
    </div>
  );
}
