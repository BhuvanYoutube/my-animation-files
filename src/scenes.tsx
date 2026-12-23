import React from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GEO} from './geo';
import {Puppet, Mat} from './Puppet';
import {S1_STORM} from './timeline';

export type SP = {frame: number; local: number; len: number};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const tt = (l: number, len: number) => Math.max(0, Math.min(1, l / len));

// Camera rig: position/look/roll/shake computed by the scene from the frame.
const Cam: React.FC<{
  pos: [number, number, number];
  look: [number, number, number];
  roll?: number;
  shake?: number;
  frame: number;
}> = ({pos, look, roll = 0, shake = 0, frame}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const sx = shake ? Math.sin(frame * 2.3) * shake + Math.sin(frame * 5.7) * shake * 0.5 : 0;
  const sy = shake ? Math.cos(frame * 3.1) * shake * 0.7 : 0;
  camera.position.set(pos[0] + sx, pos[1] + sy, pos[2]);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(look[0], look[1], look[2]);
  camera.updateProjectionMatrix();
  return null;
};

const Ground: React.FC<{color: string}> = ({color}) => (
  <mesh geometry={GEO.plane} rotation={[-Math.PI / 2, 0, 0]} scale={[70, 70, 1]}>
    <Mat color={color} ei={0.35} />
  </mesh>
);

const Tree: React.FC<{x: number; z: number; s: number; trunk?: string; leaf?: string}> = ({
  x,
  z,
  s,
  trunk = '#4a3524',
  leaf = '#1e5c33',
}) => (
  <>
    <mesh geometry={GEO.cyl} position={[x, 3 * s, z]} scale={[0.4 * s, 6 * s, 0.4 * s]}>
      <Mat color={trunk} ei={0.3} />
    </mesh>
    <mesh geometry={GEO.ico} position={[x, 6.2 * s, z]} scale={[3.2 * s, 2.7 * s, 3.2 * s]}>
      <Mat color={leaf} ei={0.4} />
    </mesh>
  </>
);

// ---------------------------------------------------------------- Scene 1
// Airplane cabin: mother + Juliane seated, storm hits mid-scene with
// lightning flashes on the windows and a camera shake.

const WIN_Z = [-4.5, -1.5, 1.5];

export const Scene1: React.FC<SP> = ({frame, local, len}) => {
  const t = tt(local, len);
  const storm = local >= S1_STORM;
  const cyc = local - S1_STORM;
  const fl = storm && cyc >= 0 && cyc < 7 ? 1 - cyc / 7 : 0;
  const pane = storm ? (fl > 0.35 ? '#e9f5ff' : '#46536b') : '#9fd0f5';
  const lightI = (storm ? 0.6 : 1.15) + fl * 3.2;
  const shake = storm ? 0.07 : 0;
  const camZ = mix(6.9, 5.7, t);
  const camY = mix(2.15, 1.85, t);

  const streaks: React.ReactNode[] = [];
  if (storm) {
    for (let i = 0; i < 6; i++) {
      const w = WIN_Z[Math.floor(i / 2)];
      const off = i % 2 === 0 ? -0.3 : 0.3;
      const y = 1.75 + ((((i * 0.27 - local * 0.14) % 0.7) + 0.7) % 0.7);
      streaks.push(
        <mesh key={i} geometry={GEO.box} position={[-2.5, y, w + off]} scale={[0.02, 0.28, 0.02]}>
          <meshBasicMaterial color="#d8ebff" />
        </mesh>
      );
    }
  }

  return (
    <>
      <color attach="background" args={['#141a26']} />
      <fog attach="fog" args={['#141a26', 16, 46]} />
      <directionalLight position={[1, 6, 5]} intensity={lightI} />
      <Cam pos={[0, camY, camZ]} look={[0, 1.5, -2]} shake={shake} frame={frame} />

      <mesh geometry={GEO.box} position={[0, -0.1, -1]} scale={[5.6, 0.2, 16]}>
        <Mat color="#3a3f4c" />
      </mesh>
      <mesh geometry={GEO.box} position={[0, 3.5, -1]} scale={[5.6, 0.15, 16]}>
        <Mat color="#4a5162" />
      </mesh>
      <mesh geometry={GEO.box} position={[-2.7, 1.7, -1]} scale={[0.18, 3.5, 16]}>
        <Mat color="#565e70" />
      </mesh>
      <mesh geometry={GEO.box} position={[2.7, 1.7, -1]} scale={[0.18, 3.5, 16]}>
        <Mat color="#565e70" />
      </mesh>
      <mesh geometry={GEO.box} position={[0, 1.7, -9]} scale={[5.6, 3.5, 0.2]}>
        <Mat color="#565e70" />
      </mesh>

      {WIN_Z.map((z) => (
        <React.Fragment key={z}>
          <mesh geometry={GEO.plane} position={[-2.58, 2.1, z]} rotation={[0, Math.PI / 2, 0]} scale={[1.3, 0.9, 1]}>
            <meshBasicMaterial color={pane} />
          </mesh>
          <mesh geometry={GEO.plane} position={[2.58, 2.1, z]} rotation={[0, -Math.PI / 2, 0]} scale={[1.3, 0.9, 1]}>
            <meshBasicMaterial color={pane} />
          </mesh>
        </React.Fragment>
      ))}
      {streaks}

      {[-1.3, 1.3].map((x) =>
        [0.5, -1.7, -3.9].map((z) => (
          <mesh key={`${x}:${z}`} geometry={GEO.box} position={[x, 0.55, z]} scale={[0.9, 1.1, 0.8]}>
            <Mat color="#2f6f8f" />
          </mesh>
        ))
      )}

      {/* seat top is world y 1.1; origin = 1.1 - 0.62 * scale */}
      <Puppet position={[-1.3, 0.573, -1.7]} scale={0.85} rot={-0.5} seated color="#7a5ea8" hair="#3a2a1e" />
      <Puppet position={[1.3, 0.654, -1.7]} scale={0.72} rot={-0.35} seated color="#c8434b" hair="#241a12" />
    </>
  );
};

// ---------------------------------------------------------------- Scene 2
// Waking alone in the jungle: camera rights itself from a fallen roll.

const TREES2: Array<[number, number, number]> = [
  [-4.2, -3, 1],
  [3.6, -4.5, 1.1],
  [-3.2, 2, 0.9],
  [4.6, 1.2, 1],
  [-5.5, 5.5, 1.2],
  [2.6, 6, 0.85],
  [-1.6, -6.5, 1.1],
  [5.8, -1, 0.95],
];

export const Scene2: React.FC<SP> = ({frame, local, len}) => {
  const t = tt(local, len);
  const camZ = mix(7.5, 5.5, t);
  const camY = mix(1.0, 1.5, t);
  const roll = mix(0.22, 0, Math.min(1, local / 90));
  const sway = -0.3 + Math.sin(local * 0.045) * 0.4;
  return (
    <>
      <color attach="background" args={['#15301f']} />
      <fog attach="fog" args={['#15301f', 8, 40]} />
      <directionalLight position={[4, 10, 3]} intensity={1.4} color="#e6f0ff" />
      <Cam pos={[0.4, camY, camZ]} look={[0, 1.3, 0]} roll={roll} frame={frame} />

      <Ground color="#27603a" />
      {TREES2.map(([x, z, s], i) => (
        <Tree key={i} x={x} z={z} s={s} />
      ))}
      <Puppet position={[0.2, 0, 1]} scale={0.9} rot={sway} color="#c8434b" hair="#241a12" arm={0.45} />
    </>
  );
};

// ---------------------------------------------------------------- Scene 3
// Following the stream: girl walks along it, camera tracks from the side.

const TREES3: Array<[number, number, number]> = [
  [-3.5, -5, 1],
  [-4.5, 0, 1.1],
  [-3.8, 5, 0.95],
  [5.2, -2, 1.05],
  [4.8, 7, 0.9],
];

export const Scene3: React.FC<SP> = ({frame, local, len}) => {
  const t = tt(local, len);
  const gz = mix(5, -6, t);
  const bob = Math.abs(Math.sin(local * 0.38)) * 0.07;
  const camZ = mix(2.5, -1.5, t);
  return (
    <>
      <color attach="background" args={['#1e4630']} />
      <fog attach="fog" args={['#1e4630', 10, 44]} />
      <directionalLight position={[6, 9, 4]} intensity={1.15} color="#fff3dd" />
      <Cam pos={[7.8, 2.4, camZ]} look={[0.5, 1.1, gz * 0.5]} frame={frame} />

      <Ground color="#2b6b3a" />
      <mesh geometry={GEO.box} position={[0, 0.03, 0]} scale={[1.8, 0.06, 50]}>
        <Mat color="#3f93c9" ei={0.55} />
      </mesh>
      {TREES3.map(([x, z, s], i) => (
        <Tree key={i} x={x} z={z} s={s} />
      ))}
      <Puppet position={[1.5, 0, gz]} scale={0.85} rot={Math.PI} color="#c8434b" hair="#241a12" arm={0.1} bob={bob} />
    </>
  );
};

// ---------------------------------------------------------------- Scene 4
// The rescue: shelter, river, rescue worker meets Juliane.

const TREES4: Array<[number, number, number]> = [
  [-6.5, -5, 1],
  [5.5, -5.5, 1.1],
];

export const Scene4: React.FC<SP> = ({frame, local, len}) => {
  const t = tt(local, len);
  const camPos: [number, number, number] = [mix(4, 2.6, t), mix(2.4, 2.0, t), mix(7.5, 5.8, t)];
  return (
    <>
      <color attach="background" args={['#254a33']} />
      <fog attach="fog" args={['#254a33', 10, 46]} />
      <directionalLight position={[5, 8, 4]} intensity={1.2} />
      <Cam pos={camPos} look={[-0.4, 1.3, -1.5]} frame={frame} />

      <Ground color="#41602f" />
      <mesh geometry={GEO.box} position={[0, 0.03, -7]} scale={[24, 0.06, 4]}>
        <Mat color="#3d8fc4" ei={0.55} />
      </mesh>

      <mesh geometry={GEO.box} position={[-2, 1.1, -3]} scale={[3, 2.2, 2.6]}>
        <Mat color="#6d4c2f" />
      </mesh>
      <mesh geometry={GEO.roof} position={[-2, 2.9, -3]} scale={[4.2, 1.4, 3.6]}>
        <Mat color="#8a3b2c" />
      </mesh>
      <mesh geometry={GEO.box} position={[-2, 0.75, -1.66]} scale={[0.9, 1.5, 0.1]}>
        <Mat color="#20160e" ei={0.15} />
      </mesh>

      {TREES4.map(([x, z, s], i) => (
        <Tree key={i} x={x} z={z} s={s} />
      ))}

      <Puppet position={[-0.6, 0, 0.6]} rot={1.12} scale={1.0} color="#35608f" skin="#c98d63" hair="#6a6a72" />
      <Puppet position={[1.1, 0, 1.4]} rot={-2.0} scale={0.85} color="#c8434b" hair="#241a12" arm={0.15} />
    </>
  );
};

// ---------------------------------------------------------------- Scene 5
// Dusk finale: wreckage by the river, camera pulls back, Juliane stands.

export const Scene5: React.FC<SP> = ({frame, local, len}) => {
  const t = tt(local, len);
  const camPos: [number, number, number] = [mix(1.2, 2.4, t), mix(1.7, 2.8, t), mix(5, 9.2, t)];
  return (
    <>
      <color attach="background" args={['#6b3a4a']} />
      <fog attach="fog" args={['#6b3a4a', 10, 70]} />
      <directionalLight position={[-4, 4, 6]} intensity={1.0} color="#ffd9a8" />
      <Cam pos={camPos} look={[0, 1.3, -3]} frame={frame} />

      <Ground color="#3e5a35" />
      <mesh geometry={GEO.box} position={[0, 0.04, -8]} scale={[30, 0.06, 5]}>
        <Mat color="#4a7fa5" ei={0.55} />
      </mesh>
      <mesh geometry={GEO.sphere} position={[-9, 4, -32]} scale={[7, 7, 0.3]}>
        <meshBasicMaterial color="#ffd9a0" />
      </mesh>

      <mesh geometry={GEO.cyl} position={[-1.8, 1.1, -3.5]} rotation={[0, 0.1, Math.PI / 2 + 0.12]} scale={[1.5, 3.4, 1.5]}>
        <Mat color="#c3c7cf" />
      </mesh>
      <mesh geometry={GEO.cyl} position={[2.2, 0.85, -4]} rotation={[0, 0, Math.PI / 2 - 0.25]} scale={[1.3, 1.9, 1.3]}>
        <Mat color="#b6bac2" />
      </mesh>
      <mesh geometry={GEO.box} position={[3.6, 1.0, -4.2]} rotation={[0, 0, 0.9]} scale={[1.4, 1.6, 0.25]}>
        <Mat color="#c3c7cf" />
      </mesh>
      <mesh geometry={GEO.box} position={[-0.5, 0.15, -1.5]} rotation={[0, 0.4, 0.2]} scale={[1.1, 0.3, 0.7]}>
        <Mat color="#a9adb6" />
      </mesh>
      <mesh geometry={GEO.box} position={[1.2, 0.1, -2.2]} rotation={[0, -0.6, 0]} scale={[0.7, 0.2, 0.5]}>
        <Mat color="#a9adb6" />
      </mesh>

      <Puppet position={[-3.6, 0, 1.2]} scale={0.9} rot={0.35} color="#c8434b" hair="#241a12" />
    </>
  );
};

// ---------------------------------------------------------------- switch

export const SceneSwitch: React.FC<{n: number; frame: number; local: number; len: number}> = ({
  n,
  frame,
  local,
  len,
}) => {
  if (n === 1) return <Scene1 frame={frame} local={local} len={len} />;
  if (n === 2) return <Scene2 frame={frame} local={local} len={len} />;
  if (n === 3) return <Scene3 frame={frame} local={local} len={len} />;
  if (n === 4) return <Scene4 frame={frame} local={local} len={len} />;
  return <Scene5 frame={frame} local={local} len={len} />;
};
