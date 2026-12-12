"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FamilyMember } from "@/types/citizen";
import { calculateAge, getLifeStage } from "@/lib/economy";

interface FamilyScene3DProps {
  members: FamilyMember[];
  yearsAhead: number;
}

const STAGE_OUTFIT_COLORS: Record<string, number> = {
  baby: 0x38bdf8,
  toddler: 0xf59e0b,
  school: 0x0ea5e9,
  teen: 0x6366f1,
  young_adult: 0x00af66,
  adult: 0x1e3a5f,
  senior: 0x475569,
};

function buildStylizedCitizen3D(member: FamilyMember, age: number): THREE.Group {
  const group = new THREE.Group();
  const stage = getLifeStage(age);
  const isFemale = member.gender === "female";

  // Smooth height curve from 0 to 70+ years
  const heightScale =
    age <= 2
      ? 0.48
      : age <= 5
      ? 0.6 + (age - 2) * 0.04
      : age <= 12
      ? 0.72 + (age - 5) * 0.028
      : age <= 18
      ? 0.91 + (age - 12) * 0.015
      : age >= 65
      ? 0.96
      : 1.0;

  const skinMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(member.skinTone),
    roughness: 0.62,
    metalness: 0.04,
  });

  const effectiveHairHex =
    age >= 60 ? "#CBD5E1" : age >= 50 ? "#64748B" : member.hairColor;
  const hairMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(effectiveHairHex),
    roughness: 0.78,
  });

  const outfitMat = new THREE.MeshStandardMaterial({
    color: STAGE_OUTFIT_COLORS[stage.key] ?? 0x1e3a5f,
    roughness: 0.55,
  });

  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.75,
  });

  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.6,
  });

  // Legs
  const legGeo = new THREE.CapsuleGeometry(0.11, 0.52, 6, 12);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.14, 0.36, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.14, 0.36, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  // Shoes
  const shoeGeo = new THREE.BoxGeometry(0.18, 0.1, 0.3);
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(-0.14, 0.06, 0.05);
  group.add(leftShoe);

  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0.14, 0.06, 0.05);
  group.add(rightShoe);

  // Torso
  const torsoGeo = new THREE.CylinderGeometry(0.24, 0.28, 0.68, 16);
  const torso = new THREE.Mesh(torsoGeo, outfitMat);
  torso.position.set(0, 1.0, 0);
  torso.castShadow = true;
  group.add(torso);

  // School backpack for 6-15 year olds
  if (age >= 6 && age <= 15) {
    const packMat = new THREE.MeshStandardMaterial({
      color: 0xef3340,
      roughness: 0.6,
    });
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.18), packMat);
    pack.position.set(0, 1.02, -0.28);
    pack.castShadow = true;
    group.add(pack);
  }

  // Arms
  const armGeo = new THREE.CapsuleGeometry(0.085, 0.46, 6, 10);
  const leftArm = new THREE.Mesh(armGeo, outfitMat);
  leftArm.position.set(-0.34, 0.98, 0);
  leftArm.rotation.z = 0.14;
  leftArm.castShadow = true;
  group.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, outfitMat);
  rightArm.position.set(0.34, 0.98, 0);
  rightArm.rotation.z = -0.14;
  rightArm.castShadow = true;
  group.add(rightArm);

  // Hands
  const handGeo = new THREE.SphereGeometry(0.08, 12, 12);
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.set(-0.38, 0.68, 0);
  group.add(leftHand);

  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.set(0.38, 0.68, 0);
  group.add(rightHand);

  // Head Group (bigger proportional head for babies/kids)
  const headGroup = new THREE.Group();
  const headRadius = age <= 5 ? 0.32 : 0.28;
  headGroup.position.set(0, 1.64, 0);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius, 24, 24),
    skinMat
  );
  head.castShadow = true;
  headGroup.add(head);

  // Hair cap
  if (age <= 2) {
    // Cute baby curl
    const curl = new THREE.Mesh(
      new THREE.TorusGeometry(0.07, 0.025, 8, 16, Math.PI * 1.4),
      hairMat
    );
    curl.position.set(0, headRadius + 0.02, 0.03);
    headGroup.add(curl);
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(
        headRadius + 0.025,
        20,
        16,
        0,
        Math.PI * 2,
        0,
        Math.PI * 0.56
      ),
      hairMat
    );
    hairCap.position.set(0, 0.03, -0.01);
    headGroup.add(hairCap);

    // Long back hair for female characters
    if (isFemale) {
      const backHair = new THREE.Mesh(
        new THREE.CapsuleGeometry(headRadius * 0.85, age <= 12 ? 0.22 : 0.38, 8, 14),
        hairMat
      );
      backHair.position.set(0, -0.14, -0.12);
      headGroup.add(backHair);
    }
  }

  // Eyes
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const eyeGeo = new THREE.SphereGeometry(0.032, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.095, 0.03, headRadius - 0.02);
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.095, 0.03, headRadius - 0.02);
  headGroup.add(rightEye);

  // Smile
  const smileMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12 });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.06, 0.014, 8, 14, Math.PI),
    smileMat
  );
  smile.position.set(0, -0.07, headRadius - 0.02);
  smile.rotation.z = Math.PI;
  headGroup.add(smile);

  // Beard for adult males (24+)
  if (!isFemale && age >= 24) {
    const beard = new THREE.Mesh(
      new THREE.SphereGeometry(
        headRadius + 0.012,
        18,
        12,
        0,
        Math.PI * 2,
        Math.PI * 0.58,
        Math.PI * 0.35
      ),
      hairMat
    );
    beard.position.set(0, -0.02, 0.02);
    headGroup.add(beard);
  }

  // Glasses for seniors (60+)
  if (age >= 60) {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.7,
      roughness: 0.25,
    });
    const rimGeo = new THREE.TorusGeometry(0.065, 0.011, 8, 18);
    const leftRim = new THREE.Mesh(rimGeo, frameMat);
    leftRim.position.set(-0.095, 0.03, headRadius + 0.015);
    headGroup.add(leftRim);

    const rightRim = new THREE.Mesh(rimGeo, frameMat);
    rightRim.position.set(0.095, 0.03, headRadius + 0.015);
    headGroup.add(rightRim);

    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.012, 0.012),
      frameMat
    );
    bridge.position.set(0, 0.03, headRadius + 0.015);
    headGroup.add(bridge);
  }

  group.add(headGroup);
  group.scale.setScalar(heightScale);
  group.userData.baseScale = heightScale;
  group.userData.headGroup = headGroup;

  return group;
}

export function FamilyScene3D({ members, yearsAhead }: FamilyScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x091326);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const spread = Math.max(3.6, members.length * 1.15);
    camera.position.set(0, 2.2, spread * 1.38);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.target.set(0, 1.0, 0);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 1.15);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(4, 7, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x00b5e2, 0.55);
    rimLight.position.set(-4, 3, -4);
    scene.add(rimLight);

    // Sleek Circular Stage with Subtle Tricolor Accent Rings
    const stageRadius = Math.max(2.3, members.length * 0.72);
    const stage = new THREE.Mesh(
      new THREE.CylinderGeometry(stageRadius, stageRadius + 0.12, 0.16, 48),
      new THREE.MeshStandardMaterial({
        color: 0x111f38,
        roughness: 0.45,
        metalness: 0.25,
      })
    );
    stage.position.y = -0.08;
    stage.receiveShadow = true;
    scene.add(stage);

    const ringColors = [0x00b5e2, 0xef3340, 0x00af66];
    ringColors.forEach((col, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(stageRadius - 0.05 - i * 0.06, 0.015, 8, 64),
        new THREE.MeshBasicMaterial({ color: col })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.006;
      scene.add(ring);
    });

    // Place 3D Family Members in a gentle arc
    const characterGroups: THREE.Group[] = [];
    const count = members.length;
    const spacing = 1.15;

    members.forEach((member, idx) => {
      const age = calculateAge(member.birthYear, member.birthMonth, yearsAhead);
      const charGroup = buildStylizedCitizen3D(member, age);
      const x = (idx - (count - 1) / 2) * spacing;
      const z = Math.abs(idx - (count - 1) / 2) * -0.18;
      charGroup.position.set(x, 0, z);
      scene.add(charGroup);
      characterGroups.push(charGroup);
    });

    // Animation loop (gentle breathing + subtle head sway)
    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      characterGroups.forEach((g, idx) => {
        const baseScale = (g.userData.baseScale as number) || 1;
        const breath = Math.sin(t * 2.1 + idx * 1.1) * 0.012;
        g.scale.y = baseScale * (1 + breath);

        const head = g.userData.headGroup as THREE.Group | undefined;
        if (head) {
          head.rotation.y = Math.sin(t * 0.9 + idx * 1.7) * 0.14;
        }
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [members, yearsAhead]);

  return (
    <div className="relative w-full h-[300px] sm:h-[340px] rounded-2xl overflow-hidden border border-sky-400/20 bg-[#091326]">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute top-3 left-3 rounded-lg bg-slate-950/75 border border-white/10 px-2.5 py-1 text-[11px] text-sky-300 backdrop-blur-sm">
        3D Canlı Ailə Səhnəsi · Çevirmək üçün sürüşdür
      </div>
    </div>
  );
}
