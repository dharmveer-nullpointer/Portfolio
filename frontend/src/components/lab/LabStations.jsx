import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import pcScreenVideo from '../../assets/pc-screen.mp4';

const aluminum = '#CBD5E1';
const titanium = '#64748B';
const slateBody = '#334155';
const darkBezel = '#1E293B';
const copper = '#D97706';

function createWavyHairGeometries() {
  const geometries = [];

  // 1. Wavy shoulder-length side & back strands (S-curve TubeGeometry)
  const strandConfigs = [
    // Left side locks (front to back)
    { angle: Math.PI * 0.62, r: 0.225, len: 0.44, amp: 0.028, thick: 0.026, flare: 0.06 },
    { angle: Math.PI * 0.72, r: 0.23, len: 0.48, amp: 0.032, thick: 0.03, flare: 0.075 },
    { angle: Math.PI * 0.82, r: 0.235, len: 0.5, amp: 0.03, thick: 0.032, flare: 0.08 },
    { angle: Math.PI * 0.92, r: 0.235, len: 0.52, amp: 0.028, thick: 0.034, flare: 0.07 },
    // Right side locks (front to back)
    { angle: Math.PI * 0.38, r: 0.225, len: 0.44, amp: 0.028, thick: 0.026, flare: 0.06 },
    { angle: Math.PI * 0.28, r: 0.23, len: 0.48, amp: 0.032, thick: 0.03, flare: 0.075 },
    { angle: Math.PI * 0.18, r: 0.235, len: 0.5, amp: 0.03, thick: 0.032, flare: 0.08 },
    { angle: Math.PI * 0.08, r: 0.235, len: 0.52, amp: 0.028, thick: 0.034, flare: 0.07 },
    // Back locks
    { angle: -Math.PI * 0.1, r: 0.235, len: 0.52, amp: 0.025, thick: 0.036, flare: 0.05 },
    { angle: -Math.PI * 0.3, r: 0.235, len: 0.52, amp: 0.025, thick: 0.036, flare: 0.05 },
    { angle: -Math.PI * 0.5, r: 0.235, len: 0.52, amp: 0.025, thick: 0.038, flare: 0.05 },
    { angle: -Math.PI * 0.7, r: 0.235, len: 0.52, amp: 0.025, thick: 0.036, flare: 0.05 },
    { angle: -Math.PI * 0.9, r: 0.235, len: 0.52, amp: 0.025, thick: 0.036, flare: 0.05 },
  ];

  strandConfigs.forEach((s, idx) => {
    const cos = Math.cos(s.angle);
    const sin = Math.sin(s.angle);
    const pts = [];
    const steps = 7;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const wave = Math.sin(t * Math.PI * 3.0 + idx) * s.amp * t;
      const outward = Math.sin(t * Math.PI * 0.85) * s.flare;
      const rad = s.r + outward + wave * 0.4;
      const x = cos * rad + wave * 0.6;
      const z = sin * rad;
      const y = 0.16 - t * s.len;
      pts.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    geometries.push(new THREE.TubeGeometry(curve, 16, s.thick, 8, false));
  });

  // 2. Wispy front bangs sweeping from center part over forehead
  const bangOffsets = [-0.11, -0.075, -0.04, -0.01, 0.02, 0.05, 0.085, 0.115];
  bangOffsets.forEach((bx, idx) => {
    const pts = [
      new THREE.Vector3(bx * 0.3, 0.22, 0.04),
      new THREE.Vector3(bx * 0.75, 0.19, 0.17),
      new THREE.Vector3(bx * 1.0, 0.11, 0.225),
      new THREE.Vector3(bx * 1.12 + (idx % 2 === 0 ? 0.012 : -0.012), 0.05, 0.215),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    geometries.push(new THREE.TubeGeometry(curve, 10, 0.016, 6, false));
  });

  return geometries;
}

/* ── 0. Client Workstation (PC Computer with Video + Sculpted 3D User Model) ── */
export function ClientDevicesModel({ active, isSending = false, flowPhase = null }) {
  const hairGeometries = useMemo(() => createWavyHairGeometries(), []);
  const { video, videoTex } = useMemo(() => {
    const vid = document.createElement('video');
    vid.src = pcScreenVideo;
    vid.loop = true;
    vid.muted = true;
    vid.playsInline = true;
    vid.autoplay = true;
    const tex = new THREE.VideoTexture(vid);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { video: vid, videoTex: tex };
  }, []);

  const swivelRef = useRef(null);
  const torsoRef = useRef(null);
  const headRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const bezelMatRef = useRef(null);

  useEffect(() => {
    video.play().catch(() => {});
    return () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      videoTex.dispose();
    };
  }, [video, videoTex]);

  useEffect(() => {
    return () => {
      hairGeometries.forEach((g) => g.dispose());
    };
  }, [hairGeometries]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const lookingBack = active && !isSending;
    const lerpSpeed = Math.min(1, delta * 7);

    // Swivel the entire chair + seated user 180° when interacted with
    if (swivelRef.current) {
      const targetSwivelY = lookingBack ? Math.PI : 0;
      swivelRef.current.rotation.y += (targetSwivelY - swivelRef.current.rotation.y) * lerpSpeed;
    }

    if (torsoRef.current) {
      const targetTorsoX = isSending ? -0.14 + Math.sin(t * 10) * 0.02 : Math.sin(t * 1.5) * 0.02;
      torsoRef.current.rotation.x += (targetTorsoX - torsoRef.current.rotation.x) * lerpSpeed;
    }

    if (headRef.current) {
      const targetHeadX = isSending ? 0.08 + Math.sin(t * 8) * 0.03 : Math.sin(t * 1.2) * 0.02;
      const targetHeadY = lookingBack ? Math.sin(t * 1.5) * 0.06 : Math.sin(t * 0.8) * 0.04;
      headRef.current.rotation.x += (targetHeadX - headRef.current.rotation.x) * lerpSpeed;
      headRef.current.rotation.y += (targetHeadY - headRef.current.rotation.y) * lerpSpeed;
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (isSending) {
        leftArmRef.current.rotation.x = -0.82 + Math.sin(t * 20) * 0.16;
        rightArmRef.current.rotation.x = -0.82 + Math.cos(t * 20) * 0.18;
        rightArmRef.current.rotation.z = 0;
      } else if (lookingBack) {
        // Friendly wave when facing back
        leftArmRef.current.rotation.x += (-0.3 - leftArmRef.current.rotation.x) * lerpSpeed;
        rightArmRef.current.rotation.x += (-2.2 - rightArmRef.current.rotation.x) * lerpSpeed;
        rightArmRef.current.rotation.z = 0.25 + Math.sin(t * 8) * 0.22;
      } else {
        leftArmRef.current.rotation.x += (-0.48 + Math.sin(t * 1.5) * 0.03 - leftArmRef.current.rotation.x) * lerpSpeed;
        rightArmRef.current.rotation.x += (-0.48 - Math.sin(t * 1.5) * 0.03 - rightArmRef.current.rotation.x) * lerpSpeed;
        rightArmRef.current.rotation.z += (0 - rightArmRef.current.rotation.z) * lerpSpeed;
      }
    }

    if (bezelMatRef.current) {
      if (flowPhase === 'response') {
        bezelMatRef.current.emissive.set('#10B981');
        bezelMatRef.current.emissiveIntensity = 1.4;
      } else if (isSending) {
        bezelMatRef.current.emissive.set('#D94E28');
        bezelMatRef.current.emissiveIntensity = 1.3 + Math.sin(t * 14) * 0.3;
      } else {
        bezelMatRef.current.emissive.set('#0284C7');
        bezelMatRef.current.emissiveIntensity = active ? 0.85 : 0.35;
      }
    }
  });

  const skinColor = '#FCE5D8';
  const hairColor = '#1A1615';
  const hoodieColor = '#1F242D';

  return (
    <group>
      {/* Desk platform */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.65, 0.16, 1.55]} />
        <meshStandardMaterial color={aluminum} metalness={0.75} roughness={0.28} />
      </mesh>

      {/* ── PC Computer Setup (facing the user at z = -0.25) ── */}
      <group position={[0, 0.16, -0.25]}>
        {/* Desk surface */}
        <mesh position={[0, 0.62, 0.15]}>
          <boxGeometry args={[2.1, 0.07, 0.85]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.4} />
        </mesh>
        {/* Desk legs */}
        {[-0.95, 0.95].map((lx) => (
          <mesh key={lx} position={[lx, 0.31, 0.15]}>
            <boxGeometry args={[0.07, 0.62, 0.7]} />
            <meshStandardMaterial color={slateBody} metalness={0.6} roughness={0.4} />
          </mesh>
        ))}

        {/* PC Mini Tower */}
        <group position={[-0.72, 0.98, 0.05]}>
          <mesh>
            <boxGeometry args={[0.28, 0.65, 0.56]} />
            <meshStandardMaterial color={slateBody} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.18, 0.29]}>
            <boxGeometry args={[0.18, 0.04, 0.02]} />
            <meshStandardMaterial
              color={isSending ? '#D94E28' : '#0284C7'}
              emissive={isSending ? '#D94E28' : '#0284C7'}
              emissiveIntensity={isSending ? 1.8 : 0.9}
            />
          </mesh>
        </group>

        {/* PC Monitor playing uploaded video */}
        <mesh position={[0.12, 0.78, -0.05]}>
          <boxGeometry args={[0.1, 0.28, 0.1]} />
          <meshStandardMaterial color={titanium} metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0.12, 1.15, -0.02]}>
          <boxGeometry args={[1.1, 0.68, 0.06]} />
          <meshStandardMaterial
            ref={bezelMatRef}
            color={darkBezel}
            emissive="#0284C7"
            emissiveIntensity={0.35}
            metalness={0.55}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0.12, 1.15, 0.015]}>
          <planeGeometry args={[0.98, 0.56]} />
          {videoTex ? (
            <meshBasicMaterial map={videoTex} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#0F172A" />
          )}
        </mesh>

        {/* Desk Mat, Keyboard, Mouse & Mug */}
        <mesh position={[0.16, 0.658, 0.32]}>
          <boxGeometry args={[0.92, 0.008, 0.32]} />
          <meshStandardMaterial color="#1E293B" roughness={0.9} />
        </mesh>
        <mesh position={[0.08, 0.675, 0.33]}>
          <boxGeometry args={[0.56, 0.03, 0.18]} />
          <meshStandardMaterial color={darkBezel} metalness={0.4} roughness={0.6} />
        </mesh>
        <mesh position={[0.52, 0.675, 0.33]}>
          <boxGeometry args={[0.09, 0.035, 0.14]} />
          <meshStandardMaterial color={darkBezel} metalness={0.4} roughness={0.5} />
        </mesh>
        {/* Coffee Mug */}
        <mesh position={[0.78, 0.72, 0.25]}>
          <cylinderGeometry args={[0.055, 0.05, 0.13, 14]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
        </mesh>
      </group>

      {/* ── Proper Ergonomic Chair + Detailed 3D User Model (seated at z = 0.56, facing -Z) ── */}
      <group position={[0.12, 0.16, 0.56]} rotation={[0, Math.PI, 0]}>
        {/* 5-Star Rolling Caster Base */}
        {[0, 1, 2, 3, 4].map((i) => {
          const ang = (i * Math.PI * 2) / 5;
          return (
            <group key={i} rotation={[0, ang, 0]}>
              <mesh position={[0, 0.05, 0.14]} rotation={[0.12, 0, 0]}>
                <boxGeometry args={[0.045, 0.035, 0.28]} />
                <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[0, 0.025, 0.27]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.025, 0.025, 0.03, 10]} />
                <meshStandardMaterial color={darkBezel} roughness={0.6} />
              </mesh>
            </group>
          );
        })}

        {/* Pneumatic Cylinder */}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.038, 0.045, 0.4, 12]} />
          <meshStandardMaterial color={titanium} metalness={0.75} roughness={0.25} />
        </mesh>

        {/* ── Swivel Upper Assembly (Seat + Backrest + User rotate together) ── */}
        <group ref={swivelRef}>
          <mesh position={[0, 0.43, 0]}>
            <boxGeometry args={[0.24, 0.05, 0.26]} />
            <meshStandardMaterial color={darkBezel} metalness={0.5} roughness={0.4} />
          </mesh>

          {/* Contoured Cushioned Seat */}
          <mesh position={[0, 0.48, 0.02]}>
            <boxGeometry args={[0.5, 0.08, 0.48]} />
            <meshStandardMaterial color="#18181B" roughness={0.8} />
          </mesh>

          {/* Left & Right Armrests */}
          {[-0.28, 0.28].map((ax) => (
            <group key={ax} position={[ax, 0.52, 0]}>
              <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[0.04, 0.22, 0.05]} />
                <meshStandardMaterial color={titanium} metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0, 0.22, 0.04]}>
                <boxGeometry args={[0.075, 0.035, 0.28]} />
                <meshStandardMaterial color="#18181B" roughness={0.75} />
              </mesh>
            </group>
          ))}

          {/* Ergonomic Backrest Spine, Lumbar Pad & Headrest */}
          <mesh position={[0, 0.62, -0.25]} rotation={[-0.18, 0, 0]}>
            <boxGeometry args={[0.08, 0.36, 0.05]} />
            <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.9, -0.26]} rotation={[-0.08, 0, 0]}>
            <boxGeometry args={[0.46, 0.56, 0.07]} />
            <meshStandardMaterial color="#18181B" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.78, -0.215]} rotation={[-0.08, 0, 0]}>
            <boxGeometry args={[0.36, 0.16, 0.04]} />
            <meshStandardMaterial color="#27272A" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.24, -0.26]} rotation={[-0.05, 0, 0]}>
            <boxGeometry args={[0.28, 0.14, 0.06]} />
            <meshStandardMaterial color="#18181B" roughness={0.8} />
          </mesh>

          {/* Seated Thighs, Lower Legs & Sneakers */}
          {[-0.12, 0.12].map((lx) => (
            <group key={lx} position={[lx, 0, 0]}>
              <mesh position={[0, 0.54, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
                <capsuleGeometry args={[0.072, 0.22, 6, 10]} />
                <meshStandardMaterial color="#18181B" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.29, 0.29]}>
                <capsuleGeometry args={[0.062, 0.34, 6, 10]} />
                <meshStandardMaterial color="#18181B" roughness={0.85} />
              </mesh>
              {/* Sneaker + White Sole */}
              <mesh position={[0, 0.055, 0.34]}>
                <boxGeometry args={[0.11, 0.08, 0.2]} />
                <meshStandardMaterial color="#27272A" roughness={0.75} />
              </mesh>
              <mesh position={[0, 0.015, 0.34]}>
                <boxGeometry args={[0.115, 0.025, 0.21]} />
                <meshStandardMaterial color="#F1F5F9" roughness={0.6} />
              </mesh>
            </group>
          ))}

          {/* Articulated Upper Body */}
          <group ref={torsoRef} position={[0, 0.52, -0.02]}>
            {/* Smooth rounded dark hoodie torso */}
            <mesh position={[0, 0.28, 0]} scale={[1.15, 1, 0.68]}>
              <cylinderGeometry args={[0.18, 0.21, 0.52, 16]} />
              <meshStandardMaterial color={hoodieColor} roughness={0.85} metalness={0.08} />
            </mesh>
            {/* Rounded shoulders */}
            {[-0.2, 0.2].map((sx) => (
              <mesh key={sx} position={[sx, 0.48, 0]}>
                <sphereGeometry args={[0.085, 12, 12]} />
                <meshStandardMaterial color={hoodieColor} roughness={0.85} />
              </mesh>
            ))}
            {/* Kangaroo Pocket & Drawstrings */}
            <mesh position={[0, 0.15, 0.135]}>
              <boxGeometry args={[0.26, 0.14, 0.02]} />
              <meshStandardMaterial color="#161A22" roughness={0.9} />
            </mesh>
            {[-0.04, 0.04].map((dx) => (
              <mesh key={dx} position={[dx, 0.44, 0.135]}>
                <boxGeometry args={[0.014, 0.15, 0.01]} />
                <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
              </mesh>
            ))}
            {/* Crossed V-fold Hoodie Collar (matching sculpt) */}
            <mesh position={[-0.04, 0.54, 0.06]} rotation={[0.45, 0.25, -0.45]}>
              <boxGeometry args={[0.24, 0.065, 0.16]} />
              <meshStandardMaterial color={hoodieColor} roughness={0.85} />
            </mesh>
            <mesh position={[0.04, 0.54, 0.06]} rotation={[0.45, -0.25, 0.45]}>
              <boxGeometry args={[0.24, 0.065, 0.16]} />
              <meshStandardMaterial color={hoodieColor} roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.51, -0.14]} scale={[1.15, 0.75, 0.8]}>
              <sphereGeometry args={[0.15, 12, 12]} />
              <meshStandardMaterial color={hoodieColor} roughness={0.88} />
            </mesh>

            {/* Left Arm + Cuff + Hand */}
            <group ref={leftArmRef} position={[-0.25, 0.48, 0.03]}>
              <mesh position={[0, -0.19, 0]}>
                <capsuleGeometry args={[0.055, 0.28, 6, 10]} />
                <meshStandardMaterial color={hoodieColor} roughness={0.85} />
              </mesh>
              <mesh position={[0, -0.32, 0]}>
                <cylinderGeometry args={[0.052, 0.052, 0.04, 12]} />
                <meshStandardMaterial color="#161A22" roughness={0.9} />
              </mesh>
              <mesh position={[0, -0.37, 0]}>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial color={skinColor} roughness={0.7} />
              </mesh>
            </group>

            {/* Right Arm + Cuff + Hand */}
            <group ref={rightArmRef} position={[0.25, 0.48, 0.03]}>
              <mesh position={[0, -0.19, 0]}>
                <capsuleGeometry args={[0.055, 0.28, 6, 10]} />
                <meshStandardMaterial color={hoodieColor} roughness={0.85} />
              </mesh>
              <mesh position={[0, -0.32, 0]}>
                <cylinderGeometry args={[0.052, 0.052, 0.04, 12]} />
                <meshStandardMaterial color="#161A22" roughness={0.9} />
              </mesh>
              <mesh position={[0, -0.37, 0]}>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial color={skinColor} roughness={0.7} />
              </mesh>
            </group>

            {/* Neck */}
            <mesh position={[0, 0.62, 0]}>
              <cylinderGeometry args={[0.062, 0.072, 0.12, 14]} />
              <meshStandardMaterial color={skinColor} roughness={0.7} />
            </mesh>

            {/* ── Sculpted 3D Head (Eyes, Eyelashes, Nose, Lips, Round Glasses & Wavy Hair) ── */}
            <group ref={headRef} position={[0, 0.87, 0]}>
              {/* Sculpted heart/oval 3D skull + subtle tapered chin */}
              <mesh scale={[0.92, 0.98, 0.94]}>
                <sphereGeometry args={[0.215, 28, 28]} />
                <meshStandardMaterial color={skinColor} roughness={0.62} />
              </mesh>
              <mesh position={[0, -0.11, 0.04]} scale={[0.68, 0.65, 0.75]}>
                <sphereGeometry args={[0.15, 18, 18]} />
                <meshStandardMaterial color={skinColor} roughness={0.62} />
              </mesh>

              {/* 3D Sculpted Eyes, Upper/Lower Eyelids, Eyelashes & Catchlights */}
              {[-0.072, 0.072].map((ex, idx) => (
                <group key={idx} position={[ex, 0.002, 0.175]}>
                  {/* Eyeball */}
                  <mesh scale={[1, 0.92, 0.7]}>
                    <sphereGeometry args={[0.042, 16, 16]} />
                    <meshStandardMaterial color="#161110" roughness={0.18} />
                  </mesh>
                  {/* Crisp white catchlights */}
                  <mesh position={[-0.012, 0.014, 0.028]}>
                    <sphereGeometry args={[0.011, 8, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                  <mesh position={[0.012, -0.012, 0.028]}>
                    <sphereGeometry args={[0.005, 8, 8]} />
                    <meshBasicMaterial color="#FFFFFF" />
                  </mesh>
                  {/* Upper Eyelid & Lash Ridge */}
                  <mesh position={[0, 0.014, 0.008]} rotation={[0.15, 0, idx === 0 ? 0.08 : -0.08]}>
                    <torusGeometry args={[0.042, 0.006, 8, 20, Math.PI]} />
                    <meshStandardMaterial color="#181414" roughness={0.5} />
                  </mesh>
                  {/* Outer Eyelashes */}
                  {[0.25, 0.55, 0.85].map((ang, lIdx) => (
                    <mesh
                      key={lIdx}
                      position={[
                        (idx === 0 ? -1 : 1) * (0.032 + lIdx * 0.006),
                        0.022 + lIdx * 0.005,
                        0.018,
                      ]}
                      rotation={[0, 0, (idx === 0 ? 1 : -1) * ang]}
                    >
                      <boxGeometry args={[0.004, 0.018, 0.004]} />
                      <meshStandardMaterial color="#181414" />
                    </mesh>
                  ))}
                  {/* Soft Rosy Blush */}
                  <mesh position={[0, -0.048, -0.006]} scale={[1.35, 0.65, 0.35]}>
                    <sphereGeometry args={[0.032, 10, 10]} />
                    <meshStandardMaterial color="#F59B98" roughness={0.85} />
                  </mesh>
                </group>
              ))}

              {/* Sculpted 3D Nose Bridge & Tip */}
              <mesh position={[0, -0.025, 0.205]} rotation={[-0.25, 0, 0]}>
                <capsuleGeometry args={[0.011, 0.022, 6, 10]} />
                <meshStandardMaterial color={skinColor} roughness={0.62} />
              </mesh>
              <mesh position={[0, -0.042, 0.215]}>
                <sphereGeometry args={[0.014, 10, 10]} />
                <meshStandardMaterial color="#F5CBB8" roughness={0.62} />
              </mesh>

              {/* Sculpted 3D Upper & Lower Lips */}
              <mesh position={[0, -0.088, 0.198]} scale={[1.35, 0.65, 0.8]}>
                <sphereGeometry args={[0.019, 12, 12]} />
                <meshStandardMaterial color="#D88E84" roughness={0.55} />
              </mesh>
              <mesh position={[0, -0.098, 0.195]} scale={[1.15, 0.6, 0.8]}>
                <sphereGeometry args={[0.017, 12, 12]} />
                <meshStandardMaterial color="#E29E94" roughness={0.55} />
              </mesh>

              {/* 3D Thin Round Black Glasses */}
              {[-0.074, 0.074].map((gx, idx) => (
                <mesh key={idx} position={[gx, -0.002, 0.214]}>
                  <torusGeometry args={[0.068, 0.0045, 10, 32]} />
                  <meshStandardMaterial color="#18181B" metalness={0.5} roughness={0.3} />
                </mesh>
              ))}
              <mesh position={[0, 0.005, 0.218]}>
                <boxGeometry args={[0.026, 0.005, 0.005]} />
                <meshStandardMaterial color="#18181B" metalness={0.5} roughness={0.3} />
              </mesh>
              {[-0.142, 0.142].map((tx, idx) => (
                <mesh key={idx} position={[tx, 0.005, 0.12]}>
                  <boxGeometry args={[0.005, 0.005, 0.18]} />
                  <meshStandardMaterial color="#18181B" metalness={0.5} roughness={0.3} />
                </mesh>
              ))}

              {/* Hair Crown Base + Sculpted Wavy TubeGeometry Strands & Wispy Bangs */}
              <mesh position={[0, 0.055, -0.02]} scale={[1.04, 1.02, 1.02]}>
                <sphereGeometry args={[0.215, 22, 22]} />
                <meshStandardMaterial color={hairColor} roughness={0.85} />
              </mesh>
              {hairGeometries.map((geo, idx) => (
                <mesh key={idx} geometry={geo}>
                  <meshStandardMaterial color={hairColor} roughness={0.82} />
                </mesh>
              ))}

              {/* Speech Bubble when visitor interacts */}
              {active && !isSending && (
                <Html position={[0.3, 0.38, 0]} center distanceFactor={10} zIndexRange={[25, 0]}>
                  <div className="pointer-events-none whitespace-nowrap bg-background border border-border px-2.5 py-1 text-xs font-mono font-semibold text-foreground">
                    Hey!
                  </div>
                </Html>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

/* ── 1. Server Racks (Brushed Aluminum 42U Cabinets + Copper Cable Bridge) ── */
export function ServerRackModel({ active, accent }) {
  const ledGroupRef = useRef(null);

  useFrame(({ clock }) => {
    if (!ledGroupRef.current) return;
    const t = clock.getElapsedTime();
    ledGroupRef.current.children.forEach((child, idx) => {
      if (child.material) {
        const pulse = 0.6 + 0.4 * Math.sin(t * (2.5 + (idx % 3)) + idx * 1.7);
        child.material.emissiveIntensity = (active ? 1.8 : 0.9) * pulse;
      }
    });
  });

  return (
    <group>
      {/* Raised industrial floor plinth */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[2.55, 0.12, 1.35]} />
        <meshStandardMaterial color={titanium} metalness={0.7} roughness={0.35} />
      </mesh>

      {/* Overhead cable tray & copper trunk */}
      <mesh position={[0, 2.52, -0.15]}>
        <boxGeometry args={[2.35, 0.08, 0.45]} />
        <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 2.57, -0.15]}>
        <boxGeometry args={[2.2, 0.03, 0.14]} />
        <meshStandardMaterial color={copper} metalness={0.85} roughness={0.22} />
      </mesh>

      <group ref={ledGroupRef}>
        {[-0.68, 0.68].map((xOffset, rackIdx) => (
          <group key={xOffset} position={[xOffset, 1.32, 0]}>
            {/* Brushed aluminum cabinet frame */}
            <mesh>
              <boxGeometry args={[1.0, 2.4, 1.05]} />
              <meshStandardMaterial color={slateBody} metalness={0.55} roughness={0.4} />
            </mesh>

            {/* Top & bottom aluminum caps */}
            <mesh position={[0, 1.22, 0]}>
              <boxGeometry args={[1.06, 0.06, 1.1]} />
              <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh position={[0, -1.18, 0]}>
              <boxGeometry args={[1.06, 0.06, 1.1]} />
              <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
            </mesh>

            {/* 4 Corner brushed-steel vertical rails */}
            {[
              [-0.49, 0.51],
              [0.49, 0.51],
              [-0.49, -0.51],
              [0.49, -0.51],
            ].map(([rx, rz], rIdx) => (
              <mesh key={rIdx} position={[rx, 0, rz]}>
                <boxGeometry args={[0.055, 2.42, 0.055]} />
                <meshStandardMaterial color={aluminum} metalness={0.82} roughness={0.22} />
              </mesh>
            ))}

            {/* Side anodized cooling louvers */}
            {[-0.7, -0.35, 0, 0.35, 0.7].map((sy) => (
              <mesh key={sy} position={[rackIdx === 0 ? -0.51 : 0.51, sy, 0]}>
                <boxGeometry args={[0.02, 0.16, 0.72]} />
                <meshStandardMaterial color={titanium} metalness={0.65} roughness={0.35} />
              </mesh>
            ))}

            {/* Top silver network patch switch */}
            <mesh position={[0, 1.04, 0.53]}>
              <boxGeometry args={[0.88, 0.12, 0.04]} />
              <meshStandardMaterial color={aluminum} metalness={0.75} roughness={0.28} />
            </mesh>

            {/* 7 Server Blades with silver handles & multi-color LEDs */}
            {[-0.92, -0.64, -0.36, -0.08, 0.2, 0.48, 0.76].map((y, idx) => (
              <group key={y} position={[0, y, 0.53]}>
                <mesh>
                  <boxGeometry args={[0.88, 0.21, 0.04]} />
                  <meshStandardMaterial color={darkBezel} metalness={0.45} roughness={0.5} />
                </mesh>
                {/* Silver rack-mount ears */}
                <mesh position={[-0.41, 0, 0.02]}>
                  <boxGeometry args={[0.04, 0.16, 0.02]} />
                  <meshStandardMaterial color={aluminum} metalness={0.85} roughness={0.2} />
                </mesh>
                <mesh position={[0.41, 0, 0.02]}>
                  <boxGeometry args={[0.04, 0.16, 0.02]} />
                  <meshStandardMaterial color={aluminum} metalness={0.85} roughness={0.2} />
                </mesh>
                {/* Perforated drive bay */}
                <mesh position={[-0.14, 0, 0.022]}>
                  <boxGeometry args={[0.44, 0.12, 0.015]} />
                  <meshStandardMaterial color="#0F172A" metalness={0.35} roughness={0.7} />
                </mesh>
                {/* Cyan activity LED */}
                <mesh position={[0.22, 0.03, 0.025]}>
                  <boxGeometry args={[0.08, 0.03, 0.015]} />
                  <meshStandardMaterial
                    color={accent}
                    emissive={accent}
                    emissiveIntensity={active ? 1.8 : 0.85}
                  />
                </mesh>
                {/* Green/Amber status LED */}
                <mesh position={[0.33, -0.03, 0.025]}>
                  <boxGeometry args={[0.04, 0.03, 0.015]} />
                  <meshStandardMaterial
                    color={idx % 3 === 0 ? '#10B981' : '#F59E0B'}
                    emissive={idx % 3 === 0 ? '#10B981' : '#F59E0B'}
                    emissiveIntensity={1.0}
                  />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

/* ── 2. Central API Gateway (Titanium Pedestal + Cobalt Waveguides + Glass Core) ── */
export function ApiGatewayModel({ active, accent }) {
  const outerRingRef = useRef(null);
  const innerRingRef = useRef(null);
  const coreRef = useRef(null);

  useFrame((_, delta) => {
    const mult = active ? 1.8 : 0.7;
    if (outerRingRef.current) outerRingRef.current.rotation.y += delta * 0.65 * mult;
    if (innerRingRef.current) innerRingRef.current.rotation.z -= delta * 0.85 * mult;
    if (coreRef.current) coreRef.current.rotation.y -= delta * 0.5 * mult;
  });

  return (
    <group>
      {/* Brushed aluminum & titanium octagonal base */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[1.15, 1.28, 0.24, 8]} />
        <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.85, 1.02, 0.45, 8]} />
        <meshStandardMaterial color={slateBody} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.92, 0.92, 0.08, 8]} />
        <meshStandardMaterial color={titanium} metalness={0.75} roughness={0.28} />
      </mesh>

      {/* 4 Cobalt-blue waveguide pylons */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => (
        <group
          key={idx}
          position={[Math.cos(angle) * 0.95, 0.85, Math.sin(angle) * 0.95]}
          rotation={[0, -angle, 0]}
        >
          <mesh>
            <boxGeometry args={[0.14, 0.95, 0.18]} />
            <meshStandardMaterial color={titanium} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.5, 0]}>
            <boxGeometry args={[0.09, 0.14, 0.09]} />
            <meshStandardMaterial color="#0284C7" emissive="#0284C7" emissiveIntensity={active ? 1.8 : 0.8} />
          </mesh>
        </group>
      ))}

      {/* Central routing core */}
      <group ref={coreRef} position={[0, 1.62, 0]}>
        <mesh>
          <octahedronGeometry args={[0.52, 0]} />
          <meshStandardMaterial
            color="#0284C7"
            emissive={accent}
            emissiveIntensity={active ? 1.1 : 0.45}
            metalness={0.7}
            roughness={0.18}
          />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.74, 0]} />
          <meshStandardMaterial color={slateBody} wireframe />
        </mesh>
      </group>

      {/* Dual counter-rotating telemetry rings */}
      <mesh ref={outerRingRef} position={[0, 1.62, 0]} rotation={[0.45, 0, 0.25]}>
        <torusGeometry args={[1.12, 0.045, 12, 40]} />
        <meshStandardMaterial color="#0284C7" metalness={0.75} roughness={0.22} />
      </mesh>
      <mesh ref={innerRingRef} position={[0, 1.62, 0]} rotation={[-0.55, 0.4, 0]}>
        <torusGeometry args={[0.92, 0.03, 10, 36]} />
        <meshStandardMaterial color={copper} metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

/* ── 3. MongoDB Cluster (Emerald-Anodized Cylinders + Copper Replication Pipes) ── */
export function DatabaseClusterModel({ active }) {
  const towers = [
    { pos: [0, 0.15], height: 2.05, radius: 0.52, primary: true },
    { pos: [-0.78, -0.65], height: 1.55, radius: 0.42, primary: false },
    { pos: [0.78, -0.65], height: 1.55, radius: 0.42, primary: false },
  ];

  return (
    <group>
      {/* Brushed steel hexagonal cluster base */}
      <mesh position={[0, 0.06, -0.25]}>
        <cylinderGeometry args={[1.45, 1.55, 0.12, 6]} />
        <meshStandardMaterial color={aluminum} metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Copper replication bridge pipes */}
      {[-0.4, 0.4].map((x, idx) => (
        <mesh
          key={idx}
          position={[x, 0.55, -0.25]}
          rotation={[0, idx === 0 ? -0.75 : 0.75, 0]}
        >
          <boxGeometry args={[0.95, 0.08, 0.1]} />
          <meshStandardMaterial color={copper} metalness={0.85} roughness={0.22} />
        </mesh>
      ))}

      {towers.map((t, idx) => (
        <group key={idx} position={[t.pos[0], t.height / 2 + 0.12, t.pos[1]]}>
          {/* Emerald-slate anodized storage cylinder */}
          <mesh>
            <cylinderGeometry args={[t.radius, t.radius, t.height, 24]} />
            <meshStandardMaterial
              color={t.primary ? '#065F46' : '#047857'}
              metalness={0.55}
              roughness={0.35}
            />
          </mesh>

          {/* Top & bottom brushed aluminum collars */}
          <mesh position={[0, t.height / 2, 0]}>
            <cylinderGeometry args={[t.radius + 0.04, t.radius + 0.04, 0.08, 24]} />
            <meshStandardMaterial color={aluminum} metalness={0.82} roughness={0.22} />
          </mesh>

          {/* 4 Vertical steel structural ribs */}
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, rIdx) => (
            <mesh
              key={rIdx}
              position={[Math.cos(ang) * (t.radius + 0.02), 0, Math.sin(ang) * (t.radius + 0.02)]}
            >
              <boxGeometry args={[0.05, t.height - 0.1, 0.05]} />
              <meshStandardMaterial color={titanium} metalness={0.75} roughness={0.3} />
            </mesh>
          ))}

          {/* Glowing emerald platter rings */}
          {[-0.45, 0, 0.45].map((ry) => (
            <mesh key={ry} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[t.radius + 0.015, 0.025, 8, 28]} />
              <meshStandardMaterial
                color="#10B981"
                emissive="#10B981"
                emissiveIntensity={active ? 1.4 : t.primary ? 0.7 : 0.45}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

/* ── 4. Redis Cache Server (Crimson Heatsink Array + Brushed Steel + Turbine Fans) ── */
export function CacheServerModel({ active }) {
  const fan1Ref = useRef(null);
  const fan2Ref = useRef(null);

  useFrame((_, delta) => {
    const speed = active ? 8 : 3.5;
    if (fan1Ref.current) fan1Ref.current.rotation.z += delta * speed;
    if (fan2Ref.current) fan2Ref.current.rotation.z -= delta * speed;
  });

  return (
    <group>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[1.75, 0.2, 1.25]} />
        <meshStandardMaterial color={titanium} metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <boxGeometry args={[1.6, 1.25, 1.08]} />
        <meshStandardMaterial color={aluminum} metalness={0.72} roughness={0.28} />
      </mesh>

      {/* Front crimson status bar */}
      <mesh position={[0, 1.22, 0.55]}>
        <boxGeometry args={[1.3, 0.12, 0.03]} />
        <meshStandardMaterial color="#DC2626" emissive="#DC2626" emissiveIntensity={active ? 1.4 : 0.65} />
      </mesh>

      {/* 6 Vertical crimson-anodized DIMM heatsink banks */}
      {[-0.55, -0.33, -0.11, 0.11, 0.33, 0.55].map((x) => (
        <group key={x} position={[x, 1.65, 0]}>
          <mesh>
            <boxGeometry args={[0.12, 0.52, 0.78]} />
            <meshStandardMaterial color="#B91C1C" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.27, 0]}>
            <boxGeometry args={[0.08, 0.04, 0.72]} />
            <meshStandardMaterial color={copper} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Dual front intake fans with copper hubs */}
      {[-0.42, 0.42].map((fx, idx) => (
        <group key={fx} position={[fx, 0.68, 0.55]}>
          <mesh>
            <torusGeometry args={[0.28, 0.04, 8, 24]} />
            <meshStandardMaterial color={darkBezel} metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.07, 0.07, 0.06, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color={copper} metalness={0.85} roughness={0.22} />
          </mesh>
          <group ref={idx === 0 ? fan1Ref : fan2Ref}>
            <mesh>
              <boxGeometry args={[0.46, 0.07, 0.03]} />
              <meshStandardMaterial color={slateBody} metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.46, 0.07, 0.03]} />
              <meshStandardMaterial color={slateBody} metalness={0.5} roughness={0.4} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/* ── 5. Load Balancer (Slate & Silver Chassis + Violet Waveguide Towers) ── */
export function LoadBalancerModel({ active }) {
  return (
    <group>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[1.85, 0.2, 1.35]} />
        <meshStandardMaterial color={aluminum} metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[1.65, 0.9, 1.15]} />
        <meshStandardMaterial color={slateBody} metalness={0.55} roughness={0.38} />
      </mesh>

      {/* Side silver cooling fins */}
      {[-0.85, 0.85].map((sx) => (
        <mesh key={sx} position={[sx, 0.65, 0]}>
          <boxGeometry args={[0.06, 0.7, 0.95]} />
          <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
        </mesh>
      ))}

      {/* Front traffic-split LED matrix */}
      <mesh position={[0, 0.82, 0.59]}>
        <boxGeometry args={[1.1, 0.08, 0.02]} />
        <meshStandardMaterial color="#7C3AED" emissive="#7C3AED" emissiveIntensity={active ? 1.5 : 0.7} />
      </mesh>
      {[-0.42, 0, 0.42].map((lx) => (
        <mesh key={lx} position={[lx, 0.52, 0.59]}>
          <boxGeometry args={[0.24, 0.18, 0.02]} />
          <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={active ? 1.4 : 0.65} />
        </mesh>
      ))}

      {/* 3 Violet-capped distribution towers */}
      {[-0.48, 0, 0.48].map((x) => (
        <group key={x} position={[x, 1.4, 0]}>
          <mesh>
            <boxGeometry args={[0.28, 0.62, 0.28]} />
            <meshStandardMaterial color={titanium} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.34, 0]}>
            <boxGeometry args={[0.22, 0.09, 0.22]} />
            <meshStandardMaterial color="#7C3AED" emissive="#7C3AED" emissiveIntensity={active ? 1.6 : 0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ── 6. Network Connection Hub (Titanium Switch + Cyan Fiber Ports + Gold Pins) ── */
export function NetworkHubModel({ active }) {
  const haloRef = useRef(null);
  useFrame((_, delta) => {
    if (haloRef.current) haloRef.current.rotation.y += delta * (active ? 1.2 : 0.4);
  });

  return (
    <group>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[1.1, 1.25, 0.5, 6]} />
        <meshStandardMaterial color={titanium} metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.92, 0.98, 0.12, 6]} />
        <meshStandardMaterial color={aluminum} metalness={0.82} roughness={0.22} />
      </mesh>

      {/* 6 Radial fiber-optic transceiver ports */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i * Math.PI) / 3;
        return (
          <group
            key={i}
            position={[Math.cos(angle) * 0.98, 0.32, Math.sin(angle) * 0.98]}
            rotation={[0, -angle, 0]}
          >
            <mesh>
              <boxGeometry args={[0.22, 0.22, 0.28]} />
              <meshStandardMaterial color={slateBody} metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0.12, 0, 0]}>
              <boxGeometry args={[0.03, 0.1, 0.14]} />
              <meshStandardMaterial color="#0284C7" emissive="#0284C7" emissiveIntensity={active ? 1.6 : 0.75} />
            </mesh>
          </group>
        );
      })}

      {/* Central optical tower with gold collar */}
      <mesh position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.26, 0.34, 0.9, 16]} />
        <meshStandardMaterial color={aluminum} metalness={0.78} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.22, 16]} />
        <meshStandardMaterial color="#0284C7" emissive="#0284C7" emissiveIntensity={active ? 1.7 : 0.85} />
      </mesh>

      <mesh ref={haloRef} position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.72, 0.028, 8, 32]} />
        <meshStandardMaterial color={copper} metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

/* ── 7. Monitoring Terminal (Aluminum Console + Multi-Color Live Telemetry Bars) ── */
export function MonitoringTerminalModel({ active }) {
  const barsRef = useRef(null);

  useFrame(({ clock }) => {
    if (!barsRef.current) return;
    const t = clock.getElapsedTime();
    barsRef.current.children.forEach((bar, i) => {
      const scaleY = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.2 + i * 0.9));
      bar.scale.y = scaleY;
    });
  });

  const barColors = ['#0284C7', '#10B981', '#0284C7', '#10B981', '#F59E0B', '#7C3AED'];

  return (
    <group>
      {/* Brushed aluminum pedestal & desk */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.95, 1.0, 0.75]} />
        <meshStandardMaterial color={titanium} metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.02, 0.22]} rotation={[0.18, 0, 0]}>
        <boxGeometry args={[1.65, 0.1, 0.65]} />
        <meshStandardMaterial color={aluminum} metalness={0.78} roughness={0.25} />
      </mesh>
      <mesh position={[0, 1.08, 0.28]} rotation={[0.18, 0, 0]}>
        <boxGeometry args={[1.15, 0.02, 0.28]} />
        <meshStandardMaterial color={darkBezel} metalness={0.4} roughness={0.6} />
      </mesh>

      {/* Main wide telemetry display */}
      <group position={[-0.18, 1.62, -0.05]} rotation={[-0.18, 0.08, 0]}>
        <mesh>
          <boxGeometry args={[1.45, 0.92, 0.07]} />
          <meshStandardMaterial color={darkBezel} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.04]}>
          <planeGeometry args={[1.32, 0.78]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        {/* Multi-color live telemetry bars */}
        <group ref={barsRef} position={[-0.42, -0.18, 0.05]}>
          {[0, 0.16, 0.32, 0.48, 0.64, 0.8].map((bx, idx) => (
            <mesh key={idx} position={[bx, 0.14, 0]}>
              <boxGeometry args={[0.09, 0.42, 0.01]} />
              <meshStandardMaterial
                color={barColors[idx]}
                emissive={barColors[idx]}
                emissiveIntensity={active ? 1.6 : 0.95}
              />
            </mesh>
          ))}
        </group>
      </group>

      {/* Secondary vertical log monitor */}
      <group position={[0.78, 1.62, 0.06]} rotation={[-0.14, -0.35, 0]}>
        <mesh>
          <boxGeometry args={[0.52, 0.92, 0.06]} />
          <meshStandardMaterial color={darkBezel} metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.44, 0.8]} />
          <meshStandardMaterial color="#0F172A" emissive="#7C3AED" emissiveIntensity={active ? 0.5 : 0.22} />
        </mesh>
      </group>
    </group>
  );
}

/* ── 8. Security & Auth Station (Steel Vault + Indigo Pylons + Gold/Violet Core) ── */
export function SecurityAuthModel({ active }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);

  useFrame((_, delta) => {
    const mult = active ? 1.8 : 0.8;
    if (outerRef.current) outerRef.current.rotation.y += delta * 0.65 * mult;
    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.95 * mult;
      innerRef.current.rotation.x += delta * 0.35 * mult;
    }
  });

  return (
    <group>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[1.05, 1.18, 0.28, 8]} />
        <meshStandardMaterial color={aluminum} metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.78, 0.92, 0.38, 8]} />
        <meshStandardMaterial color={slateBody} metalness={0.6} roughness={0.35} />
      </mesh>

      {/* 4 Armored indigo corner pylons */}
      {[Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].map((ang, idx) => (
        <group
          key={idx}
          position={[Math.cos(ang) * 0.92, 0.82, Math.sin(ang) * 0.92]}
          rotation={[0, -ang, 0]}
        >
          <mesh>
            <boxGeometry args={[0.14, 1.15, 0.14]} />
            <meshStandardMaterial color={titanium} metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.6, 0]}>
            <boxGeometry args={[0.09, 0.12, 0.09]} />
            <meshStandardMaterial color="#6D28D9" emissive="#6D28D9" emissiveIntensity={active ? 1.8 : 0.85} />
          </mesh>
        </group>
      ))}

      {/* Inner gold cryptographic prism */}
      <mesh ref={innerRef} position={[0, 1.55, 0]}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color={copper}
          emissive={copper}
          emissiveIntensity={active ? 1.1 : 0.4}
          metalness={0.85}
          roughness={0.18}
        />
      </mesh>

      {/* Outer violet containment shield */}
      <mesh ref={outerRef} position={[0, 1.55, 0]}>
        <icosahedronGeometry args={[0.72, 0]} />
        <meshStandardMaterial color="#6D28D9" emissive="#6D28D9" emissiveIntensity={active ? 1.2 : 0.55} wireframe />
      </mesh>
    </group>
  );
}
