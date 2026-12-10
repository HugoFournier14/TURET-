import * as THREE from 'three';
import {
  createBreakerLabelTexture,
  createChassisFaceplateTexture,
  createContactShadowTexture,
} from './proceduralTextures';

export interface ElectricCoreHandles {
  root: THREE.Group;
  chassisGroup: THREE.Group;
  busbarGroup: THREE.Group;
  frontFrameGroup: THREE.Group;
  coilMesh: THREE.Mesh;
  breakers: Array<{
    group: THREE.Group;
    lever: THREE.Mesh;
    baseZ: number;
    baseX: number;
    explodeOffset: THREE.Vector3;
  }>;
  energyMaterials: THREE.ShaderMaterial[];
  fieldMesh: THREE.InstancedMesh;
  fieldBasePositions: Float32Array;
  update: (elapsed: number, explodeAmount: number, activeServiceIdx: number) => void;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

export function buildElectricCoreModel(
  isSoftwareGl: boolean,
  maxAnisotropy: number,
): ElectricCoreHandles {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const root = new THREE.Group();
  root.position.set(0, 0, 0);

  // Materials — calibrated roughness/metalness variation (>= 0.25 contrast between adjacent parts)
  const faceplateTex = track(createChassisFaceplateTexture(maxAnisotropy));

  const anodizedChassisMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x141a24,
      map: faceplateTex,
      metalness: 0.72,
      roughness: 0.42,
      clearcoat: 0.25,
      clearcoatRoughness: 0.4,
    }),
  );

  const matteFrameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0f16,
      metalness: 0.35,
      roughness: 0.72,
    }),
  );

  const brushedCopperMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd97736,
      metalness: 0.94,
      roughness: 0.18,
      anisotropy: 0.85,
      anisotropyRotation: Math.PI / 4,
      clearcoat: 0.3,
    }),
  );

  const brushedSteelMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.7,
    }),
  );

  const amberAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      metalness: 0.45,
      roughness: 0.25,
    }),
  );

  // 1. Primary Architectural Chassis (Beveled ExtrudeGeometry)
  const chassisGroup = new THREE.Group();
  root.add(chassisGroup);

  const backplateShape = new THREE.Shape();
  const w = 2.6;
  const h = 3.2;
  const r = 0.16;
  backplateShape.moveTo(-w / 2 + r, -h / 2);
  backplateShape.lineTo(w / 2 - r, -h / 2);
  backplateShape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  backplateShape.lineTo(w / 2, h / 2 - r);
  backplateShape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  backplateShape.lineTo(-w / 2 + r, h / 2);
  backplateShape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  backplateShape.lineTo(-w / 2, -h / 2 + r);
  backplateShape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

  const backplateGeo = track(
    new THREE.ExtrudeGeometry(backplateShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 4,
    }),
  );
  backplateGeo.center();
  backplateGeo.computeTangents();

  const backplateMesh = new THREE.Mesh(backplateGeo, anodizedChassisMat);
  backplateMesh.castShadow = !isSoftwareGl;
  backplateMesh.receiveShadow = !isSoftwareGl;
  backplateMesh.position.z = -0.35;
  chassisGroup.add(backplateMesh);

  // Perimeter structural housing bezel
  const bezelGeo = track(new THREE.BoxGeometry(2.74, 3.34, 0.14));
  const bezelMesh = new THREE.Mesh(bezelGeo, matteFrameMat);
  bezelMesh.position.z = -0.45;
  bezelMesh.castShadow = !isSoftwareGl;
  chassisGroup.add(bezelMesh);

  // Precision corner hex fasteners (Instanced or grouped)
  const boltGeo = track(new THREE.CylinderGeometry(0.045, 0.045, 0.08, 6));
  boltGeo.rotateX(Math.PI / 2);
  const boltPositions: [number, number][] = [
    [-1.12, 1.42],
    [1.12, 1.42],
    [-1.12, -1.42],
    [1.12, -1.42],
  ];
  boltPositions.forEach(([bx, by]) => {
    const bolt = new THREE.Mesh(boltGeo, brushedSteelMat);
    bolt.position.set(bx, by, -0.18);
    chassisGroup.add(bolt);
  });

  // 2. Brushed Steel DIN Rails & Copper Busbars (Secondary silhouette)
  const busbarGroup = new THREE.Group();
  root.add(busbarGroup);

  const dinRailGeo = track(new THREE.BoxGeometry(2.15, 0.14, 0.06));
  const dinRailTop = new THREE.Mesh(dinRailGeo, brushedSteelMat);
  dinRailTop.position.set(0, 0.56, -0.12);
  busbarGroup.add(dinRailTop);

  const dinRailBottom = new THREE.Mesh(dinRailGeo, brushedSteelMat);
  dinRailBottom.position.set(0, -0.62, -0.12);
  busbarGroup.add(dinRailBottom);

  // 3-Phase Copper Busbars running horizontally
  const copperBarGeo = track(new THREE.BoxGeometry(2.05, 0.055, 0.04));
  [-0.08, 0.02, 0.12].forEach((offsetY, i) => {
    const bar = new THREE.Mesh(copperBarGeo, brushedCopperMat);
    bar.position.set(0, 0.98 + offsetY, -0.06 + i * 0.02);
    bar.castShadow = !isSoftwareGl;
    busbarGroup.add(bar);
  });

  // 3. Precision Modular Circuit Breakers (Explodable 4D Kinematic Modules)
  const breakerConfigs = [
    { label: 'DIFF 63A', rating: '30mA A', x: -0.78, y: 0.56, explode: new THREE.Vector3(-0.42, 0.22, 0.95) },
    { label: 'CUISINE', rating: '32A', x: -0.26, y: 0.56, explode: new THREE.Vector3(-0.15, 0.3, 1.25) },
    { label: 'DOMOTIQUE', rating: '16A', x: 0.26, y: 0.56, explode: new THREE.Vector3(0.15, 0.3, 1.1) },
    { label: 'CHAUFFAGE', rating: '20A', x: 0.78, y: 0.56, explode: new THREE.Vector3(0.42, 0.22, 0.95) },
    { label: 'FAÇADE', rating: '10A', x: -0.52, y: -0.62, explode: new THREE.Vector3(-0.32, -0.26, 1.05) },
    { label: 'VMC / PAC', rating: '20A', x: 0.52, y: -0.62, explode: new THREE.Vector3(0.32, -0.26, 1.05) },
  ];

  const breakerBodyGeo = track(new THREE.BoxGeometry(0.42, 0.74, 0.34));
  const leverGeo = track(new THREE.BoxGeometry(0.18, 0.08, 0.14));
  const terminalGeo = track(new THREE.CylinderGeometry(0.038, 0.038, 0.08, 12));

  const breakers: ElectricCoreHandles['breakers'] = breakerConfigs.map((cfg) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(cfg.x, cfg.y, 0.08);

    const tex = track(createBreakerLabelTexture(cfg.label, cfg.rating, maxAnisotropy));
    const frontMat = track(
      new THREE.MeshStandardMaterial({
        map: tex,
        metalness: 0.22,
        roughness: 0.45,
      }),
    );

    const body = new THREE.Mesh(breakerBodyGeo, [
      matteFrameMat,
      matteFrameMat,
      matteFrameMat,
      matteFrameMat,
      frontMat,
      matteFrameMat,
    ]);
    body.castShadow = !isSoftwareGl;
    body.receiveShadow = !isSoftwareGl;
    bGroup.add(body);

    const lever = new THREE.Mesh(leverGeo, amberAccentMat);
    lever.position.set(0, -0.02, 0.2);
    lever.rotation.x = -0.35;
    bGroup.add(lever);

    // Top & Bottom brass/copper terminal screws
    const screwTop = new THREE.Mesh(terminalGeo, brushedCopperMat);
    screwTop.rotation.x = Math.PI / 2;
    screwTop.position.set(0, 0.31, 0.12);
    bGroup.add(screwTop);

    const screwBottom = new THREE.Mesh(terminalGeo, brushedCopperMat);
    screwBottom.rotation.x = Math.PI / 2;
    screwBottom.position.set(0, -0.31, 0.12);
    bGroup.add(screwBottom);

    root.add(bGroup);

    return {
      group: bGroup,
      lever,
      baseZ: 0.08,
      baseX: cfg.x,
      explodeOffset: cfg.explode,
    };
  });

  // 4. Helical Copper Induction Core (Centerpiece TubeGeometry along 3D Helix)
  const helixPoints: THREE.Vector3[] = [];
  const turns = 6.5;
  const samples = 140;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * Math.PI * 2 * turns;
    const radius = 0.24;
    const x = Math.cos(angle) * radius;
    const y = (t - 0.5) * 0.95 - 0.62;
    const z = Math.sin(angle) * radius + 0.16;
    helixPoints.push(new THREE.Vector3(x, y, z));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPoints);
  const coilGeo = track(new THREE.TubeGeometry(helixCurve, 140, 0.028, 12, false));
  const coilMesh = new THREE.Mesh(coilGeo, brushedCopperMat);
  coilMesh.castShadow = !isSoftwareGl;
  root.add(coilMesh);

  // Inner Lathe Transformer Core inside the helix
  const lathePoints = [
    new THREE.Vector2(0.0, -0.45),
    new THREE.Vector2(0.14, -0.45),
    new THREE.Vector2(0.14, -0.25),
    new THREE.Vector2(0.10, -0.20),
    new THREE.Vector2(0.10, 0.20),
    new THREE.Vector2(0.14, 0.25),
    new THREE.Vector2(0.14, 0.45),
    new THREE.Vector2(0.0, 0.45),
  ];
  const coreGeo = track(new THREE.LatheGeometry(lathePoints, 28));
  const coreMesh = new THREE.Mesh(coreGeo, brushedSteelMat);
  coreMesh.position.set(0, -0.62, 0.16);
  root.add(coreMesh);

  // 5. Open Machined Architectural Perimeter Frame (no milky glass plate blocking the view)
  const frontFrameGroup = new THREE.Group();
  frontFrameGroup.position.set(0, 0, 0.22);
  root.add(frontFrameGroup);

  const vertRailGeo = track(new THREE.BoxGeometry(0.08, 3.24, 0.10));
  const horizRailGeo = track(new THREE.BoxGeometry(2.68, 0.08, 0.10));
  const copperTrimGeo = track(new THREE.BoxGeometry(2.44, 0.025, 0.04));

  const leftRail = new THREE.Mesh(vertRailGeo, matteFrameMat);
  leftRail.position.set(-1.3, 0, 0);
  frontFrameGroup.add(leftRail);

  const rightRail = new THREE.Mesh(vertRailGeo, matteFrameMat);
  rightRail.position.set(1.3, 0, 0);
  frontFrameGroup.add(rightRail);

  const topRail = new THREE.Mesh(horizRailGeo, matteFrameMat);
  topRail.position.set(0, 1.58, 0);
  frontFrameGroup.add(topRail);

  const bottomRail = new THREE.Mesh(horizRailGeo, matteFrameMat);
  bottomRail.position.set(0, -1.58, 0);
  frontFrameGroup.add(bottomRail);

  const topCopperTrim = new THREE.Mesh(copperTrimGeo, brushedCopperMat);
  topCopperTrim.position.set(0, 1.52, 0.05);
  frontFrameGroup.add(topCopperTrim);

  const bottomCopperTrim = new THREE.Mesh(copperTrimGeo, brushedCopperMat);
  bottomCopperTrim.position.set(0, -1.52, 0.05);
  frontFrameGroup.add(bottomCopperTrim);

  // 6. 4D GLSL Energy Conduit Arcs (ShaderMaterial pulses along curved bus lines)
  const energyMaterials: THREE.ShaderMaterial[] = [];
  const conduitPaths = [
    [new THREE.Vector3(-1.02, 1.0, 0.02), new THREE.Vector3(-0.78, 0.95, 0.18), new THREE.Vector3(-0.78, 0.56, 0.14)],
    [new THREE.Vector3(0.0, 1.0, 0.02), new THREE.Vector3(0.26, 0.95, 0.22), new THREE.Vector3(0.26, 0.56, 0.14)],
    [new THREE.Vector3(1.02, 1.0, 0.02), new THREE.Vector3(0.78, 0.85, 0.18), new THREE.Vector3(0.78, 0.56, 0.14)],
    [new THREE.Vector3(-0.78, 0.22, 0.16), new THREE.Vector3(-0.52, -0.08, 0.25), new THREE.Vector3(0.0, -0.22, 0.18)],
    [new THREE.Vector3(0.78, 0.22, 0.16), new THREE.Vector3(0.52, -0.08, 0.25), new THREE.Vector3(0.0, -0.22, 0.18)],
  ];

  conduitPaths.forEach((pts, idx) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = track(new THREE.TubeGeometry(curve, 48, 0.016, 8, false));

    const shaderMat = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: idx * 1.15 },
          uHighlight: { value: 1.0 },
          uBaseColor: { value: new THREE.Color(0x92400e) },
          uPulseColor: { value: new THREE.Color(0xfbbf24) },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uPhase;
          uniform float uHighlight;
          uniform vec3 uBaseColor;
          uniform vec3 uPulseColor;
          varying vec2 vUv;

          void main() {
            float flow = fract(vUv.x * 2.0 - uTime * 0.85 + uPhase);
            float pulse = smoothstep(0.0, 0.22, flow) * (1.0 - smoothstep(0.22, 0.55, flow));
            vec3 col = mix(uBaseColor, uPulseColor * (1.1 + uHighlight * 0.5), pulse);
            float alpha = 0.55 + pulse * 0.45;
            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
      }),
    );

    energyMaterials.push(shaderMat);
    const conduit = new THREE.Mesh(tubeGeo, shaderMat);
    root.add(conduit);
  });

  // 7. 4D Volumetric Architectural Field (InstancedMesh of 144 nodes, zero GC)
  const gridCols = 12;
  const gridRows = 12;
  const count = gridCols * gridRows;
  const nodeGeo = track(new THREE.BoxGeometry(0.055, 0.055, 0.055));
  const nodeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.75,
      roughness: 0.25,
      emissive: 0x78350f,
      emissiveIntensity: 0.45,
    }),
  );

  const fieldMesh = new THREE.InstancedMesh(nodeGeo, nodeMat, count);
  fieldMesh.frustumCulled = false;

  const fieldBasePositions = new Float32Array(count * 3);
  let ptr = 0;
  for (let ix = 0; ix < gridCols; ix++) {
    for (let iz = 0; iz < gridRows; iz++) {
      const px = (ix - (gridCols - 1) / 2) * 0.85;
      const pz = (iz - (gridRows - 1) / 2) * 0.85;
      fieldBasePositions[ptr++] = px;
      fieldBasePositions[ptr++] = -2.35;
      fieldBasePositions[ptr++] = pz;

      _dummy.position.set(px, -2.35, pz);
      _dummy.updateMatrix();
      fieldMesh.setMatrixAt(ix * gridRows + iz, _dummy.matrix);

      const dist = Math.hypot(px, pz);
      const tColor = THREE.MathUtils.clamp(1 - dist / 6.5, 0.15, 1);
      _tempColor.setRGB(0.25 + 0.72 * tColor, 0.22 + 0.45 * tColor, 0.12 + 0.1 * tColor);
      fieldMesh.setColorAt(ix * gridRows + iz, _tempColor);
    }
  }
  fieldMesh.instanceMatrix.needsUpdate = true;
  if (fieldMesh.instanceColor) fieldMesh.instanceColor.needsUpdate = true;
  fieldMesh.computeBoundingSphere();
  root.add(fieldMesh);

  // 8. Soft Radial Contact Shadow Grounding Plane
  const shadowTex = track(createContactShadowTexture());
  const shadowPlaneGeo = track(new THREE.PlaneGeometry(5.6, 5.6));
  shadowPlaneGeo.rotateX(-Math.PI / 2);
  const shadowPlaneMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.position.set(0, -2.33, 0);
  root.add(shadowPlane);

  // 4D Update Loop (Zero GC allocations)
  const update = (elapsed: number, explodeAmount: number, activeServiceIdx: number) => {
    // Exploded view kinematics on open perimeter frame, chassis & breakers
    frontFrameGroup.position.z = 0.22 + explodeAmount * 1.15;
    backplateMesh.position.z = -0.35 - explodeAmount * 0.35;
    bezelMesh.position.z = -0.45 - explodeAmount * 0.45;
    busbarGroup.position.z = explodeAmount * 0.22;

    for (let i = 0; i < breakers.length; i++) {
      const b = breakers[i];
      const isFocused = activeServiceIdx >= 0 && i % 4 === activeServiceIdx;
      const focusBoost = isFocused ? 0.28 : 0;
      const e = THREE.MathUtils.clamp(explodeAmount + focusBoost, 0, 1.35);

      b.group.position.x = b.baseX + b.explodeOffset.x * e * 0.65;
      b.group.position.y =
        (i < 4 ? 0.56 : -0.62) + b.explodeOffset.y * e * 0.55;
      b.group.position.z = b.baseZ + b.explodeOffset.z * e;

      // Subtle lever snap animation when focused
      b.lever.rotation.x = isFocused ? -0.65 : -0.35;
    }

    // Subtle breathing on induction coil
    coilMesh.rotation.y = elapsed * 0.22;

    // Update 4D GLSL shader uniforms
    for (let i = 0; i < energyMaterials.length; i++) {
      energyMaterials[i].uniforms.uTime.value = elapsed;
      energyMaterials[i].uniforms.uHighlight.value = activeServiceIdx >= 0 ? 1.4 : 0.9;
    }

    // Animate 4D spatial wave field
    for (let i = 0; i < count; i++) {
      const bx = fieldBasePositions[i * 3];
      const by = fieldBasePositions[i * 3 + 1];
      const bz = fieldBasePositions[i * 3 + 2];
      const wave =
        Math.sin(bx * 0.75 + elapsed * 1.3) * Math.cos(bz * 0.75 + elapsed * 0.95) * 0.22;
      const scalePulse = 0.8 + 0.45 * (wave / 0.22 + 1) * 0.5;

      _dummy.position.set(bx, by + wave, bz);
      _dummy.scale.setScalar(scalePulse);
      _dummy.rotation.y = elapsed * 0.3 + (bx + bz) * 0.15;
      _dummy.updateMatrix();
      fieldMesh.setMatrixAt(i, _dummy.matrix);
    }
    fieldMesh.instanceMatrix.needsUpdate = true;
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    root,
    chassisGroup,
    busbarGroup,
    frontFrameGroup,
    coilMesh,
    breakers,
    energyMaterials,
    fieldMesh,
    fieldBasePositions,
    update,
    dispose,
  };
}
