import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface SakuraWebGLBackgroundProps {
  theme: 'light' | 'dark';
  breezeMultiplier: number;
}

interface PetalState {
  x: number;
  y: number;
  z: number;
  vy: number;
  vx: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  swayFreq: number;
  swayAmp: number;
  phase: number;
  scale: number;
}

// Pre-allocated math helpers at module scope (zero GC in render loop)
const _dummy = new THREE.Object3D();
const _targetColor = new THREE.Color();
const _lightBg = new THREE.Color('#F7F4EE');
const _darkBg = new THREE.Color('#111210');

function createSakuraPetalGeometry(): THREE.BufferGeometry {
  // Sculpted cherry blossom petal with notched tip and gentle cup curve
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.22);
  shape.bezierCurveTo(0.16, -0.14, 0.22, 0.08, 0.12, 0.24);
  shape.lineTo(0.03, 0.18);
  shape.lineTo(0, 0.22);
  shape.lineTo(-0.03, 0.18);
  shape.lineTo(-0.12, 0.24);
  shape.bezierCurveTo(-0.22, 0.08, -0.16, -0.14, 0, -0.22);

  const geo = new THREE.ShapeGeometry(shape, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Natural organic cup curvature
    const zCurve = (x * x * 1.4 - y * y * 0.45) * 0.38;
    pos.setZ(i, zCurve);
  }
  geo.computeVertexNormals();
  return geo;
}

export function SakuraWebGLBackground({
  theme,
  breezeMultiplier,
}: SakuraWebGLBackgroundProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<'light' | 'dark'>(theme);
  const breezeRef = useRef<number>(breezeMultiplier);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    breezeRef.current = breezeMultiplier;
  }, [breezeMultiplier]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Detect software WebGL via GPU renderer string
    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const scene = new THREE.Scene();
    const initialBg = themeRef.current === 'dark' ? _darkBg.clone() : _lightBg.clone();
    scene.background = initialBg;
    scene.fog = new THREE.FogExp2(initialBg.getHex(), 0.032);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / window.innerHeight,
      0.1,
      60
    );
    camera.position.set(0, 0.4, 12);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    // Studio environment reflection via PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Warm key light + cool Hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0xfef7f0, 0x62735e, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e2, 1.45);
    keyLight.position.set(6, 10, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe2ebdf, 0.75);
    rimLight.position.set(-7, -3, -5);
    scene.add(rimLight);

    // 1. Instanced Sakura Cherry Blossom Petals
    const PETAL_COUNT = 96;
    const petalGeo = createSakuraPetalGeometry();
    const petalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.55,
      metalness: 0.02,
      sheen: 0.65,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color('#FBE4E6'),
      side: THREE.DoubleSide,
    });

    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, PETAL_COUNT);
    petalMesh.frustumCulled = false;

    const paletteHexes = [
      '#F4D2D6', // soft sakura blush
      '#F8E6E7', // pale blossom cream
      '#EABEC5', // spring rose petal
      '#EDE6DA', // warm washi paper
      '#C7D4C2', // delicate matcha leaf accent
    ];

    const petals: PetalState[] = [];
    const boundsX = 14;
    const boundsY = 9;

    for (let i = 0; i < PETAL_COUNT; i++) {
      const state: PetalState = {
        x: (Math.random() - 0.5) * boundsX * 2,
        y: (Math.random() - 0.5) * boundsY * 2,
        z: (Math.random() - 0.5) * 10 - 1,
        vy: -(0.42 + Math.random() * 0.65),
        vx: 0.14 + Math.random() * 0.25,
        vz: (Math.random() - 0.5) * 0.15,
        rx: Math.random() * Math.PI * 2,
        ry: Math.random() * Math.PI * 2,
        rz: Math.random() * Math.PI * 2,
        vrx: (Math.random() - 0.5) * 1.1,
        vry: (Math.random() - 0.5) * 1.4,
        vrz: (Math.random() - 0.5) * 0.9,
        swayFreq: 0.7 + Math.random() * 1.1,
        swayAmp: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        scale: 0.55 + Math.random() * 0.75,
      };
      petals.push(state);

      const hex = paletteHexes[i % paletteHexes.length];
      _targetColor.set(hex);
      petalMesh.setColorAt(i, _targetColor);

      _dummy.position.set(state.x, state.y, state.z);
      _dummy.rotation.set(state.rx, state.ry, state.rz);
      _dummy.scale.setScalar(state.scale);
      _dummy.updateMatrix();
      petalMesh.setMatrixAt(i, _dummy.matrix);
    }

    petalMesh.instanceMatrix.needsUpdate = true;
    if (petalMesh.instanceColor) petalMesh.instanceColor.needsUpdate = true;
    scene.add(petalMesh);

    // 2. Drifting Woven Silk / Garment Ribbons in mid-distance
    const ribbons: Array<{
      mesh: THREE.Mesh;
      baseY: number;
      baseX: number;
      speed: number;
      phase: number;
    }> = [];

    const ribbonConfigs = [
      { color: '#6E856F', x: -5.5, y: 1.5, z: -4.5, speed: 0.35, phase: 0 },
      { color: '#D8CCBA', x: 5.2, y: -1.2, z: -5.5, speed: 0.28, phase: 2.1 },
      { color: '#A62C2B', x: 0.8, y: 3.2, z: -7.0, speed: 0.22, phase: 4.0 },
    ];

    const ribbonGeos: THREE.BufferGeometry[] = [];
    const ribbonMats: THREE.Material[] = [];

    ribbonConfigs.forEach((cfg) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.6, 0.2, 0),
        new THREE.Vector3(-0.9, -0.45, 0.6),
        new THREE.Vector3(0.9, 0.4, -0.4),
        new THREE.Vector3(2.8, -0.15, 0.2),
      ]);
      const geo = new THREE.TubeGeometry(curve, 36, 0.045, 8, false);
      const mat = new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        roughness: 0.72,
        metalness: 0.05,
        sheen: 0.8,
        transparent: true,
        opacity: 0.45,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      scene.add(mesh);

      ribbonGeos.push(geo);
      ribbonMats.push(mat);
      ribbons.push({
        mesh,
        baseY: cfg.y,
        baseX: cfg.x,
        speed: cfg.speed,
        phase: cfg.phase,
      });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer & Scroll Parallax
    let pointerX = 0;
    let pointerY = 0;
    let scrollProgress = 0;

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollProgress = window.scrollY / maxScroll;
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
      );
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const breeze = prefersReducedMotion ? 0.15 : breezeRef.current;

      // Smoothly interpolate theme background & fog color
      const targetBg = themeRef.current === 'dark' ? _darkBg : _lightBg;
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(targetBg, 1 - Math.exp(-5 * delta));
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(scene.background);
        }
      }

      // Smooth camera parallax
      const targetCamX = pointerX * 0.65;
      const targetCamY = 0.4 - pointerY * 0.4 - scrollProgress * 1.4;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, delta);
      camera.lookAt(0, -scrollProgress * 0.8, 0);

      // Update drifting sakura petals
      for (let i = 0; i < PETAL_COUNT; i++) {
        const p = petals[i];
        const sway = Math.sin(elapsed * p.swayFreq + p.phase) * p.swayAmp;

        p.x += (p.vx * breeze + sway * 0.35 + pointerX * 0.25) * delta;
        p.y += p.vy * breeze * delta;
        p.z += (p.vz + Math.cos(elapsed * 0.6 + p.phase) * 0.12) * delta;

        p.rx += p.vrx * breeze * delta;
        p.ry += p.vry * breeze * delta;
        p.rz += p.vrz * breeze * delta;

        if (p.y < -boundsY) {
          p.y = boundsY;
          p.x = (Math.random() - 0.5) * boundsX * 2;
        }
        if (p.x > boundsX) p.x = -boundsX;
        if (p.x < -boundsX) p.x = boundsX;

        _dummy.position.set(p.x, p.y, p.z);
        _dummy.rotation.set(p.rx, p.ry, p.rz);
        _dummy.scale.setScalar(p.scale);
        _dummy.updateMatrix();
        petalMesh.setMatrixAt(i, _dummy.matrix);
      }
      petalMesh.instanceMatrix.needsUpdate = true;

      // Update floating woven fabric ribbons
      for (let i = 0; i < ribbons.length; i++) {
        const r = ribbons[i];
        r.mesh.position.y =
          r.baseY + Math.sin(elapsed * r.speed + r.phase) * 0.45;
        r.mesh.position.x =
          r.baseX + Math.cos(elapsed * r.speed * 0.7 + r.phase) * 0.35;
        r.mesh.rotation.z = Math.sin(elapsed * 0.3 + r.phase) * 0.14;
        r.mesh.rotation.y = Math.cos(elapsed * 0.25 + r.phase) * 0.18;
      }

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);

      petalGeo.dispose();
      petalMat.dispose();
      ribbonGeos.forEach((g) => g.dispose());
      ribbonMats.forEach((m) => m.dispose());
      envTex.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
