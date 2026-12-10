import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { buildElectricCoreModel } from '../three/ElectricCoreModel';
import { SERVICES } from '../data/turetData';

export type CameraPreset = 'scroll' | 'facade' | 'iso' | 'core';
export type LightingMode = 'amber' | 'coastal';

interface ElectricScene3DProps {
  scrollProgress: number;
  activeServiceIndex: number;
  manualExplode: number | null;
  cameraPreset: CameraPreset;
  freeOrbit: boolean;
  lightingMode: LightingMode;
  zenMode: boolean;
}

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 0, 0);

export function ElectricScene3D({
  scrollProgress,
  activeServiceIndex,
  manualExplode,
  cameraPreset,
  freeOrbit,
  lightingMode,
  zenMode,
}: ElectricScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Mutable refs so React prop updates never re-initialize WebGL
  const stateRef = useRef({
    scrollProgress,
    activeServiceIndex,
    manualExplode,
    cameraPreset,
    freeOrbit,
    lightingMode,
    zenMode,
  });

  stateRef.current = {
    scrollProgress,
    activeServiceIndex,
    manualExplode,
    cameraPreset,
    freeOrbit,
    lightingMode,
    zenMode,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Software WebGL probe
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090d);
    scene.fog = new THREE.FogExp2(0x07090d, 0.048);

    const camera = new THREE.PerspectiveCamera(
      40,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      80,
    );
    camera.position.set(1.9, 0.55, 7.5);

    // Mandatory Studio Environment Reflections (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Lighting Rig + Softbox Area Lights
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(5.5, 6.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    const d = 4.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.5);
    rimLight.position.set(-4.5, 3.0, -4.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softboxRight = new THREE.RectAreaLight(0xfde68a, 3.2, 3.5, 5.0);
      softboxRight.position.set(4.2, 1.5, 2.8);
      softboxRight.lookAt(0, 0, 0);
      scene.add(softboxRight);

      const softboxLeft = new THREE.RectAreaLight(0xbae6fd, 1.8, 3.5, 5.0);
      softboxLeft.position.set(-4.5, 0.5, 2.5);
      softboxLeft.lookAt(0, 0, 0);
      scene.add(softboxLeft);
    }

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const coreModel = buildElectricCoreModel(isSoftwareGl, maxAnisotropy);
    scene.add(coreModel.root);

    // OrbitControls for interactive inspection mode
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableZoom = true;
    controls.minDistance = 2.8;
    controls.maxDistance = 10.5;
    controls.enabled = false;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer parallax tracking
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (ev: PointerEvent) => {
      const nx = (ev.clientX / window.innerWidth) * 2 - 1;
      const ny = -(ev.clientY / window.innerHeight) * 2 + 1;
      pointer.targetX = nx;
      pointer.targetY = ny;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation state
    const clock = new THREE.Clock();
    let smoothedExplode = 0;
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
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

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = prefersReducedMotion ? 0 : clock.getElapsedTime();
      const st = stateRef.current;

      // Smooth pointer parallax
      pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 4.5, delta);
      pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 4.5, delta);

      // Lighting mood switch
      const targetKeyHex = st.lightingMode === 'amber' ? 0xfff1d6 : 0xf8fafc;
      const targetRimHex = st.lightingMode === 'amber' ? 0xf59e0b : 0x38bdf8;
      keyLight.color.lerp(new THREE.Color(targetKeyHex), 1 - Math.exp(-4 * delta));
      rimLight.color.lerp(new THREE.Color(targetRimHex), 1 - Math.exp(-4 * delta));

      // Compute 4D exploded-view amount from scroll + manual override + hovered service
      let desiredExplode = 0;
      if (st.manualExplode !== null) {
        desiredExplode = st.manualExplode;
      } else if (st.activeServiceIndex >= 0 && SERVICES[st.activeServiceIndex]) {
        desiredExplode = SERVICES[st.activeServiceIndex].explodeTarget;
      } else {
        // Bell curve across scroll chapters: peaks in Services & Simulator sections
        const s = st.scrollProgress;
        if (s < 0.18) {
          desiredExplode = THREE.MathUtils.smoothstep(s, 0.04, 0.18) * 0.25;
        } else if (s < 0.55) {
          desiredExplode = 0.25 + THREE.MathUtils.smoothstep(s, 0.18, 0.42) * 0.72;
        } else {
          desiredExplode = 0.97 - THREE.MathUtils.smoothstep(s, 0.55, 0.88) * 0.65;
        }
      }

      smoothedExplode = THREE.MathUtils.damp(smoothedExplode, desiredExplode, 4.5, delta);

      // Toggle OrbitControls
      controls.enabled = st.freeOrbit;

      if (!st.freeOrbit) {
        // Scroll-choreographed 4D camera trajectory
        const s = st.scrollProgress;
        const isDesktop = (container.clientWidth || window.innerWidth) >= 1024;
        const rightBias = st.zenMode ? 0 : isDesktop ? -1.55 : 0;

        if (st.cameraPreset === 'facade') {
          _targetPos.set(0.2, 0.1, 6.2);
          _targetLook.set(rightBias * 0.45, 0, 0);
        } else if (st.cameraPreset === 'iso') {
          _targetPos.set(3.8, 2.3, 5.5);
          _targetLook.set(rightBias * 0.35, -0.1, 0);
        } else if (st.cameraPreset === 'core') {
          _targetPos.set(-1.3, -0.5, 4.1);
          _targetLook.set(0, -0.45, 0.15);
        } else if (st.activeServiceIndex >= 0 && SERVICES[st.activeServiceIndex]) {
          const cam = SERVICES[st.activeServiceIndex].cameraAngle;
          _targetPos.set(cam.x, cam.y, cam.z + 0.8);
          _targetLook.set(rightBias * 0.75, 0, 0);
        } else {
          // Multi-chapter continuous 4D camera path
          const orbitAngle = s * Math.PI * 1.45 - 0.32;
          const radius = 7.1 - Math.sin(s * Math.PI) * 1.1;
          const camX = Math.sin(orbitAngle) * radius * 0.62 + pointer.x * 0.32;
          const camY = 0.48 + Math.cos(s * Math.PI * 2) * 0.65 + pointer.y * 0.22;
          const camZ = Math.cos(orbitAngle) * radius * 0.94;
          _targetPos.set(camX, camY, Math.max(4.4, camZ));

          // Offset lookAt so the 3D subject sits cleanly on the right half in Hero/Services
          const chapterLookX = rightBias * (1 - THREE.MathUtils.smoothstep(s, 0.65, 0.95));
          _targetLook.set(chapterLookX, -0.05, 0);
        }

        const dampRate = 3.6;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, dampRate, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, dampRate, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, dampRate, delta);

        _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, dampRate, delta);
        _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, dampRate, delta);
        _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, dampRate, delta);
        camera.lookAt(_currentLook);

        // Subtle kinetic tilt on the entire core
        coreModel.root.rotation.y = THREE.MathUtils.damp(
          coreModel.root.rotation.y,
          pointer.x * 0.16 + Math.sin(elapsed * 0.35) * 0.08,
          3.2,
          delta,
        );
        coreModel.root.rotation.x = THREE.MathUtils.damp(
          coreModel.root.rotation.x,
          -pointer.y * 0.08,
          3.2,
          delta,
        );
      } else {
        controls.update();
      }

      coreModel.update(elapsed, smoothedExplode, st.activeServiceIndex);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      coreModel.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#07090D]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 72% 35%, rgba(245, 158, 11, 0.16) 0%, rgba(15, 23, 42, 0.4) 45%, rgba(7, 9, 13, 1) 80%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className={`fixed inset-0 z-0 transition-opacity duration-500 ${
        freeOrbit ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'
      }`}
      aria-label="Modélisation 3D interactive du tableau électrique et cœur cuivre L'Électricien Turet"
    />
  );
}
