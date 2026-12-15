import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { HouseModel } from "../types";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function stageName(p: number): string {
  if (p < 5) return "Site preparation";
  if (p < 16) return "Foundation";
  if (p < 44) return "Structure";
  if (p < 80) return "Walls and roof";
  if (p < 95) return "Windows and finishing";
  return "Complete";
}

function extents(m: HouseModel) {
  const minX = Math.min(...m.volumes.map((v) => v.x - v.w / 2));
  const maxX = Math.max(...m.volumes.map((v) => v.x + v.w / 2));
  const maxD = Math.max(...m.volumes.map((v) => v.d));
  const maxH = Math.max(...m.volumes.map((v) => v.floors * m.floorHeight));
  const radius = Math.hypot(maxX - minX, maxD) / 2 + 7;
  return { minX, maxX, maxD, maxH, radius };
}

function disposeGroup(g: THREE.Object3D) {
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
    else mat?.dispose();
  });
}

/** Builds the house for a given construction progress (0-100). */
function buildHouse(m: HouseModel, p: number): THREE.Group {
  const g = new THREE.Group();
  const fh = m.floorHeight;
  const y0 = 0.35;
  const std = (color: string, rough = 0.85, metal = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const concrete = std("#B9B5AC", 0.95);
  const slabMat = std("#9F9B92", 0.95);
  const glass = std("#9EC5DC", 0.15, 0.5);
  const opening = std("#2B3138", 0.9);
  const roofMat = std(m.roof, 0.7);
  const accent = std(m.accent, 0.7);
  const timber = std("#7A5A3A", 0.9);

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

  const { maxX, maxD, maxH } = extents(m);

  for (const v of m.volumes) {
    const n = v.floors;
    const wallMat = std(v.wall ?? m.wall, 0.85);
    if (p >= 5) add(box(v.w + 0.8, 0.35, v.d + 0.8), slabMat, v.x, 0.175, v.z);

    const frameFloors = p < 16 ? 0 : Math.max(1, Math.ceil(n * clamp01((p - 16) / 28)));
    if (frameFloors > 0) {
      const nx = Math.max(2, Math.round(v.w / 3.4));
      const nz = Math.max(2, Math.round(v.d / 3.4));
      const cols: [number, number][] = [];
      for (let i = 0; i <= nx; i++) {
        const x = v.x - v.w / 2 + (i * v.w) / nx;
        cols.push([x, v.z - v.d / 2], [x, v.z + v.d / 2]);
      }
      for (let j = 1; j < nz; j++) {
        const z = v.z - v.d / 2 + (j * v.d) / nz;
        cols.push([v.x - v.w / 2, z], [v.x + v.w / 2, z]);
      }
      const H = frameFloors * fh;
      for (const [cx, cz] of cols) {
        add(box(0.3, H, 0.3), concrete, cx, y0 + H / 2, cz);
        if (p < 44 && frameFloors < n) add(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6), timber, cx, y0 + H + 0.6, cz);
      }
      for (let k = 1; k <= frameFloors; k++) add(box(v.w, 0.25, v.d), slabMat, v.x, y0 + k * fh - 0.125, v.z);
    }

    const wallFloors = p <= 44 ? 0 : Math.ceil(n * clamp01((p - 44) / 36));
    const glassFloors = p < 80 ? 0 : Math.ceil(n * clamp01((p - 80) / 20));
    for (let k = 0; k < wallFloors; k++) {
      const yc = y0 + k * fh + fh / 2;
      add(box(v.w, fh - 0.02, 0.25), wallMat, v.x, yc, v.z + v.d / 2 - 0.125);
      add(box(v.w, fh - 0.02, 0.25), wallMat, v.x, yc, v.z - v.d / 2 + 0.125);
      add(box(0.25, fh - 0.02, v.d - 0.5), wallMat, v.x - v.w / 2 + 0.125, yc, v.z);
      add(box(0.25, fh - 0.02, v.d - 0.5), wallMat, v.x + v.w / 2 - 0.125, yc, v.z);

      const wh = fh * 0.5;
      const wy = y0 + k * fh + fh * 0.25 + wh / 2;
      const mat = k < glassFloors ? glass : opening;
      const faces: { len: number; place: (t: number) => [number, number, number]; rotY: number }[] = [
        { len: v.w, place: (t) => [v.x - v.w / 2 + t, wy, v.z + v.d / 2 + 0.02], rotY: 0 },
        { len: v.w, place: (t) => [v.x - v.w / 2 + t, wy, v.z - v.d / 2 - 0.02], rotY: 0 },
        { len: v.d, place: (t) => [v.x + v.w / 2 + 0.02, wy, v.z - v.d / 2 + t], rotY: Math.PI / 2 },
        { len: v.d, place: (t) => [v.x - v.w / 2 - 0.02, wy, v.z - v.d / 2 + t], rotY: Math.PI / 2 },
      ];
      for (const f of faces) {
        const bays = Math.max(2, Math.floor(f.len / 3.2));
        const step = f.len / bays;
        for (let i = 0; i < bays; i++) {
          const w = Math.min(1.7, step * 0.55);
          const [wx, wyy, wz] = f.place(step * (i + 0.5));
          const win = add(box(w, wh, 0.08), mat, wx, wyy, wz);
          win.rotation.y = f.rotY;
          win.castShadow = false;
        }
      }
      if (glassFloors === n && k === 0) add(box(1.5, fh * 0.7, 0.12), accent, v.x - v.w / 2 + 2, y0 + fh * 0.35, v.z + v.d / 2 + 0.05);
    }

    if (wallFloors === n && p >= 80) {
      if (v.roof === "flat") {
        add(box(v.w + 0.6, 0.35, v.d + 0.6), roofMat, v.x, y0 + n * fh + 0.17, v.z);
        if (v.floors >= 10) add(box(v.w * 0.35, 1.4, v.d * 0.35), std("#9AA3AB"), v.x, y0 + n * fh + 1.05, v.z);
      } else {
        const half = v.w / 2;
        const rise = v.w * 0.22;
        const shape = new THREE.Shape();
        shape.moveTo(-half, 0);
        shape.lineTo(0, rise);
        shape.lineTo(half, 0);
        const gableGeo = new THREE.ExtrudeGeometry(shape, { depth: v.d, bevelEnabled: false });
        gableGeo.translate(0, 0, -v.d / 2);
        const gable = new THREE.Mesh(gableGeo, wallMat);
        gable.position.set(v.x, y0 + n * fh, v.z);
        gable.castShadow = gable.receiveShadow = true;
        g.add(gable);
        const ang = Math.atan2(rise, half);
        const len = Math.hypot(half, rise) + 0.5;
        for (const s of [-1, 1]) {
          const slope = add(box(len, 0.16, v.d + 0.8), roofMat, v.x + (s * half) / 2, y0 + n * fh + rise / 2 + 0.1, v.z);
          slope.rotation.z = -s * ang;
        }
      }
    }

    if (p > 44 && p < 80 && wallFloors > 0) {
      const pts: number[] = [];
      const top = y0 + wallFloors * fh + 1.2;
      const line = (x1: number, z1: number, x2: number, z2: number) => {
        const length = Math.hypot(x2 - x1, z2 - z1);
        const cnt = Math.max(1, Math.round(length / 2.4));
        for (let i = 0; i <= cnt; i++) {
          const t = i / cnt;
          pts.push(x1 + (x2 - x1) * t, y0, z1 + (z2 - z1) * t, x1 + (x2 - x1) * t, top, z1 + (z2 - z1) * t);
        }
        for (let y = y0; y <= top; y += 1.5) pts.push(x1, y, z1, x2, y, z2);
      };
      const o = 0.9;
      const [x1, x2, z1, z2] = [v.x - v.w / 2 - o, v.x + v.w / 2 + o, v.z - v.d / 2 - o, v.z + v.d / 2 + o];
      line(x1, z2, x2, z2);
      line(x1, z1, x2, z1);
      line(x2, z1, x2, z2);
      line(x1, z1, x1, z2);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: "#7A838C" })));
    }
  }

  if (p >= 5 && p < 80) {
    const yellow = std("#F2B705", 0.6);
    const mx = maxX + 6;
    const mz = -(maxD / 2 + 3);
    const H = maxH + 9;
    add(box(0.8, H, 0.8), yellow, mx, H / 2, mz);
    add(box(28, 0.6, 0.6), yellow, mx - 8, H, mz);
    add(box(4, 1.6, 1.6), std("#6B6F75"), mx + 8, H - 0.5, mz);
    add(box(1.6, 1.4, 1.4), std("#E8E8E8"), mx + 0.2, H - 1.2, mz);
    add(new THREE.CylinderGeometry(0.03, 0.03, H * 0.5, 6), std("#222"), mx - 15, H * 0.75, mz);
  }

  if (p >= 88) {
    const f = clamp01((p - 88) / 12);
    const { radius } = extents(m);
    const green = std("#7FA567", 0.95);
    const count = Math.round(9 * f);
    for (let i = 0; i < count; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.4;
      const r = radius - 2.2;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      add(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 8), timber, x, 0.7, z);
      add(new THREE.IcosahedronGeometry(1.5, 1), green, x, 2.5, z);
    }
  }
  return g;
}

interface Props {
  model: HouseModel;
  progress: number;
}

export default function HouseViewer({ model, progress }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const three = useRef<{ scene: THREE.Scene; controls: OrbitControls; house?: THREE.Group; lawn: THREE.Mesh } | null>(null);
  const [stage, setStage] = useState(progress);
  const [rotating, setRotating] = useState(true);

  useEffect(() => {
    const el = host.current!;
    const { radius, maxH } = extents(model);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 500);
    const fit = Math.max(radius * 0.95, maxH * 1.05) * 3.2;
    camera.position.set(fit * 0.5, fit * 0.38 + maxH * 0.3, fit * 0.78);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, maxH * 0.38, 0);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = fit * 0.45;
    controls.maxDistance = fit * 1.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.7;
    controls.addEventListener("start", () => {
      controls.autoRotate = false;
      setRotating(false);
    });

    scene.add(new THREE.HemisphereLight("#ffffff", "#E3DCCD", 1.35));
    const sun = new THREE.DirectionalLight("#FFF4E0", 2.4);
    sun.position.set(radius * 0.9, radius * 1.5, radius * 0.7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const s = radius * 1.3;
    Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: radius * 5 });
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0006;
    scene.add(sun);

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, 0.3, 96),
      new THREE.MeshStandardMaterial({ color: "#F8F6F1", roughness: 1 }),
    );
    plinth.position.y = -0.15;
    plinth.receiveShadow = true;
    scene.add(plinth);
    const lawn = new THREE.Mesh(
      new THREE.CircleGeometry(radius - 0.9, 96),
      new THREE.MeshStandardMaterial({ color: "#B7CDA3", roughness: 1 }),
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.y = 0.01;
    lawn.receiveShadow = true;
    scene.add(lawn);

    three.current = { scene, controls, lawn };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    renderer.setAnimationLoop(() => {
      controls.update();
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      controls.dispose();
      disposeGroup(scene);
      renderer.dispose();
      renderer.domElement.remove();
      three.current = null;
    };
  }, [model]);

  useEffect(() => {
    const t = three.current;
    if (!t) return;
    if (t.house) {
      t.scene.remove(t.house);
      disposeGroup(t.house);
    }
    t.house = buildHouse(model, stage);
    t.scene.add(t.house);
    (t.lawn.material as THREE.MeshStandardMaterial).opacity = 1;
    t.lawn.visible = stage >= 85;
  }, [model, stage]);

  const toggleRotate = () => {
    const t = three.current;
    if (!t) return;
    t.controls.autoRotate = !t.controls.autoRotate;
    setRotating(t.controls.autoRotate);
  };

  return (
    <div>
      <div
        ref={host}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line"
        style={{ background: "radial-gradient(ellipse at 50% 30%, #ffffff 0%, #F4F1EA 55%, #E6E1D5 100%)" }}
        role="img"
        aria-label="Interactive 3D model of the building. Drag to rotate, scroll to zoom."
      >
        <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-md bg-ink/80 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-white">
          {stageName(stage)} · {stage}%
        </span>
        <span className="pointer-events-none absolute bottom-3 left-4 z-10 font-mono text-[11px] uppercase tracking-wider text-muted">
          Drag to rotate · scroll to zoom
        </span>
        <button
          onClick={toggleRotate}
          aria-label={rotating ? "Pause rotation" : "Start rotation"}
          className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full border border-line bg-card/90 hover:border-ink/40"
        >
          {rotating ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <label className="flex min-w-[240px] flex-1 items-center gap-3 text-sm">
          <span className="font-mono text-[11px] uppercase tracking-wider text-muted">Construction stage</span>
          <input
            type="range"
            min={0}
            max={100}
            value={stage}
            onChange={(e) => setStage(Number(e.target.value))}
            className="h-1.5 flex-1 accent-accent"
            aria-valuetext={`${stage}% built, ${stageName(stage)}`}
          />
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => setStage(progress)}
            aria-pressed={stage === progress}
            className={`rounded-full border px-3.5 py-1 text-sm transition ${
              stage === progress ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink/40"
            }`}
          >
            Today ({progress}%)
          </button>
          <button
            onClick={() => setStage(100)}
            aria-pressed={stage === 100}
            className={`rounded-full border px-3.5 py-1 text-sm transition ${
              stage === 100 ? "border-ink bg-ink text-white" : "border-line bg-card hover:border-ink/40"
            }`}
          >
            Final
          </button>
          <button
            onClick={() => setStage(0)}
            aria-label="Reset to start"
            className="grid size-8 place-items-center rounded-full border border-line bg-card hover:border-ink/40"
          >
            <RotateCcw className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
