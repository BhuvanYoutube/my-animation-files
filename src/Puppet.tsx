import React from 'react';
import {GEO} from './geo';

// Flat-shaded material with a small emissive floor so the unlit side of a shape
// never goes black with only one light source.
export const Mat: React.FC<{color: string; ei?: number}> = ({color, ei = 0.42}) => {
  return (
    <meshStandardMaterial
      color={color}
      emissive={color}
      emissiveIntensity={ei}
      roughness={1}
      metalness={0}
      flatShading
    />
  );
};

// Round-head low-poly puppet built only from cylinders + spheres (~7 meshes).
export const Puppet: React.FC<{
  position: [number, number, number];
  scale?: number;
  rot?: number;
  color: string;
  skin?: string;
  hair?: string;
  seated?: boolean;
  arm?: number; // extra arm raise (radians)
  bob?: number; // vertical walk offset
}> = ({position, scale = 1, rot = 0, color, skin = '#e6b58c', hair = '#2f2119', seated = false, arm = 0, bob = 0}) => {
  const legTilt = seated ? Math.PI / 2.15 : 0;
  const legZ = seated ? 0.34 : 0;
  // Seated: legs lie forward on the cushion at hip height (local 0.55 ≈ body
  // bottom 0.62), and the caller drops the origin to seatTop - 0.62 * scale.
  const legY = seated ? 0.55 : 0.36;
  return (
    <group position={[position[0], position[1] + bob, position[2]]} scale={scale} rotation={[0, rot, 0]}>
      <mesh geometry={GEO.cyl} position={[-0.17, legY, legZ]} rotation={[legTilt, 0, 0]} scale={[0.17, 0.72, 0.17]}>
        <Mat color="#2c3550" />
      </mesh>
      <mesh geometry={GEO.cyl} position={[0.17, legY, legZ]} rotation={[legTilt, 0, 0]} scale={[0.17, 0.72, 0.17]}>
        <Mat color="#2c3550" />
      </mesh>
      <mesh geometry={GEO.cyl} position={[0, 1.02, 0]} scale={[0.46, 0.8, 0.46]}>
        <Mat color={color} />
      </mesh>
      <mesh geometry={GEO.cyl} position={[-0.33, 1.06, 0]} rotation={[0, 0, 0.3 + arm]} scale={[0.13, 0.6, 0.13]}>
        <Mat color={color} />
      </mesh>
      <mesh geometry={GEO.cyl} position={[0.33, 1.06, 0]} rotation={[0, 0, -0.3 - arm]} scale={[0.13, 0.6, 0.13]}>
        <Mat color={color} />
      </mesh>
      <mesh geometry={GEO.sphere} position={[0, 1.68, 0]} scale={[0.52, 0.55, 0.52]}>
        <Mat color={skin} ei={0.35} />
      </mesh>
      <mesh geometry={GEO.sphere} position={[0, 1.8, -0.03]} scale={[0.55, 0.36, 0.55]}>
        <Mat color={hair} ei={0.3} />
      </mesh>
    </group>
  );
};
