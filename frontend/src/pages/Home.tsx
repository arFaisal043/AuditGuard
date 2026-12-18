import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import fontData from "../assets/helvetiker_bold.typeface.json";

const TITLE = "AuditGuard";
const SUBTITLE = "Autonomous Financial Compliance & Audit Copilot";

function buildShield(): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(0, 1.2);
  shape.lineTo(0.9, 0.9);
  shape.lineTo(0.9, 0.1);
  shape.quadraticCurveTo(0.9, -0.6, 0, -1.2);
  shape.quadraticCurveTo(-0.9, -0.6, -0.9, 0.1);
  shape.lineTo(-0.9, 0.9);
  shape.closePath();
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 4, curveSegments: 24 }),
    new THREE.MeshPhysicalMaterial({ color: 0x2563eb, metalness: 0.35, roughness: 0.28, clearcoat: 1, emissive: 0x0b2a7a, emissiveIntensity: 0.6 }),
  );
  body.position.z = -0.17;
  g.add(body);

  const checkMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x93c5fd, emissiveIntensity: 0.35, roughness: 0.3 });
  const short = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.17, 0.2), checkMat);
  short.position.set(-0.3, -0.15, 0.3);
  short.rotation.z = -Math.PI / 4;
  const long = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.17, 0.2), checkMat);
  long.position.set(0.15, 0.03, 0.3);
  long.rotation.z = Math.PI / 4;
  g.add(short, long);
  return g;
}

export default function Home({ onSignIn }: { onSignIn: () => void }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // WebGL not available: the accessible HTML heading below stays visible
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    mount.classList.add("webgl-ready");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);

    // Lights
    scene.add(new THREE.HemisphereLight(0xbfdbfe, 0x0b1220, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 6, 8);
    scene.add(key);
    const cyan = new THREE.PointLight(0x22d3ee, 60, 40);
    cyan.position.set(-7, 1, 4);
    const violet = new THREE.PointLight(0x8b5cf6, 60, 40);
    violet.position.set(7, -3, 4);
    scene.add(cyan, violet);

    // Content group: shield + title + subtitle
    const content = new THREE.Group();
    scene.add(content);

    const font = new Font(fontData as unknown as ConstructorParameters<typeof Font>[0]);

    const titleGeo = new TextGeometry(TITLE, {
      font, size: 1, depth: 0.4, curveSegments: 10,
      bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.025, bevelSegments: 4,
    });
    titleGeo.center();
    titleGeo.computeBoundingBox();
    const titleW = titleGeo.boundingBox!.max.x - titleGeo.boundingBox!.min.x;
    const title = new THREE.Mesh(
      titleGeo,
      new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.45, roughness: 0.25, clearcoat: 1, emissive: 0x1e3a8a, emissiveIntensity: 0.35 }),
    );
    content.add(title);

    const subGeo = new TextGeometry(SUBTITLE, { font, size: 1, depth: 0.5, curveSegments: 6, bevelEnabled: false });
    subGeo.center();
    subGeo.computeBoundingBox();
    const subW = subGeo.boundingBox!.max.x - subGeo.boundingBox!.min.x;
    const subtitle = new THREE.Mesh(
      subGeo,
      new THREE.MeshStandardMaterial({ color: 0x93c5fd, metalness: 0.3, roughness: 0.4, emissive: 0x3b82f6, emissiveIntensity: 0.25 }),
    );
    const subScale = (titleW * 1.0) / subW;
    subtitle.scale.setScalar(subScale);
    subtitle.position.y = -0.95;
    content.add(subtitle);

    const shield = buildShield();
    shield.scale.setScalar(0.75);
    shield.position.y = 1.95;
    content.add(shield);

    // Re-center the block so the camera looks at its middle and it rotates around its middle
    const raw = new THREE.Box3().setFromObject(content);
    const cy = (raw.min.y + raw.max.y) / 2;
    content.children.forEach((c) => { c.position.y -= cy; });

    // Background: wireframe polyhedron + particles
    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(7, 1),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true, transparent: true, opacity: 0.12 }),
    );
    wire.position.z = -8;
    scene.add(wire);

    const N = 700;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 24;
      pos[i * 3 + 2] = -Math.random() * 22 - 2;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x93c5fd, size: 0.07, transparent: true, opacity: 0.7 }));
    scene.add(particles);

    // Fit camera so the whole content block is visible on any screen size
    const box = new THREE.Box3().setFromObject(content);
    const size = box.getSize(new THREE.Vector3());
    const frontZ = box.max.z;
    const resize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const fitH = (size.y * 1.5) / 2 / t;                       // 50% vertical breathing room
      const fitW = (size.x * 1.25) / 2 / (t * camera.aspect);     // 25% horizontal room
      const dist = Math.max(fitH, fitW);
      camera.position.set(0, 0, dist + frontZ);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    // Mouse / touch parallax
    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.y = (e.clientX / window.innerWidth - 0.5) * 0.5;
      target.x = (e.clientY / window.innerHeight - 0.5) * 0.25;
    };
    window.addEventListener("pointermove", onMove);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clock = new THREE.Clock();
    if (!reduce) {
      renderer.setAnimationLoop(() => {
        const t = clock.getElapsedTime();
        content.rotation.y += (target.y - content.rotation.y) * 0.05;
        content.rotation.x += (target.x - content.rotation.x) * 0.05;
        content.position.y = Math.sin(t * 0.9) * 0.08;
        shield.rotation.y = Math.sin(t * 0.7) * 0.6;
        wire.rotation.x = t * 0.05;
        wire.rotation.y = t * 0.08;
        particles.rotation.y = t * 0.01;
        renderer.render(scene, camera);
      });
    }

    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener("pointermove", onMove);
      ro.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
      mount.classList.remove("webgl-ready");
    };
  }, []);

  return (
    <div className="home">
      <div ref={mountRef} className="home-canvas">
        {/* Visible only when WebGL is unavailable; always readable by screen readers */}
        <div className="home-fallback">
          <h1>{TITLE}</h1>
          <p>{SUBTITLE}</p>
        </div>
      </div>
      <button className="home-btn home-signin" onClick={onSignIn}>Sign in</button>
    </div>
  );
}
