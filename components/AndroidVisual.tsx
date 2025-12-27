import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EntityState } from '../types';

interface AndroidVisualProps {
  state: EntityState;
  color: string;
  reactionMode?: boolean;
}

const PARTICLE_COUNT = 3000;

export const AndroidVisual: React.FC<AndroidVisualProps> = ({ state, color, reactionMode }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Generate a Bust (Head + Torso) using mathematical geometry
  const particles = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
        let x = 0, y = 0, z = 0;
        
        // Distribution logic to form a body
        const seed = Math.random();
        
        if (seed < 0.35) {
            // HEAD (Sphere-ish with tapered chin)
            const u = Math.random() * Math.PI * 2;
            const v = Math.random() * Math.PI;
            let r = 0.55; 
            // Chin taper
            if (v > 2) r *= 0.8; 
            
            x = r * Math.sin(v) * Math.cos(u);
            y = r * Math.cos(v) + 0.6; // Shift up
            z = r * Math.sin(v) * Math.sin(u) * 0.85; // Slightly flattened depth
        } 
        else if (seed < 0.45) {
            // NECK (Cylinder)
            const u = Math.random() * Math.PI * 2;
            const h = Math.random() * 0.3;
            const r = 0.22;
            x = r * Math.cos(u);
            y = h - 0.05;
            z = r * Math.sin(u);
        }
        else {
            // SHOULDERS & TORSO (Modified Ellipsoid/Parabola)
            const u = Math.random() * Math.PI * 2; // Angle
            const v = Math.random(); // Height factor downwards
            
            // Shoulders are wide, torso narrows slightly then waist
            const width = 1.4 - (v * 0.4); 
            const depth = 0.5 - (v * 0.1);
            
            x = (Math.cos(u) * width) * (0.8 + Math.random()*0.2); // Random scatter for hologram feel
            y = -v * 1.5; // Extends down
            z = Math.sin(u) * depth;

            // Cut off inner cylinder to make it a shell
            if (Math.abs(x) < 0.1 && z < 0.1) x += 0.5; 
        }

        pos[i * 3] = x;
        pos[i * 3 + 1] = y;
        pos[i * 3 + 2] = z;
    }
    return pos;
  }, []);

  useFrame((rootState) => {
    const time = rootState.clock.getElapsedTime();
    if (!pointsRef.current) return;

    const targetColor = new THREE.Color(reactionMode ? '#ff0055' : color);
    const material = pointsRef.current.material as THREE.PointsMaterial;
    material.color.lerp(targetColor, 0.1);

    // Idle Movement: Subtle floating
    pointsRef.current.position.y = Math.sin(time * 0.5) * 0.05;
    pointsRef.current.rotation.y = Math.sin(time * 0.2) * 0.05; // Very slight head turn

    // State Animations
    if (state === 'SPEAKING') {
        // Voice visualization: Expand/Glitch horizontally
        const audioReact = Math.sin(time * 15) * 0.02;
        pointsRef.current.scale.set(1 + audioReact, 1 + audioReact, 1);
        material.opacity = 0.8 + Math.random() * 0.2;
        material.size = 0.025;
    } else if (state === 'ANALYZING') {
        // Thinking: Fast shimmer
        material.opacity = 0.4 + Math.abs(Math.sin(time * 5)) * 0.4;
        material.size = 0.02;
    } else if (state === 'LISTENING') {
        // Listening: Steady, brighter
        material.opacity = 0.9;
        material.size = 0.022;
    } else {
        // Idle
        material.opacity = 0.6;
        material.size = 0.02;
    }
  });

  return (
    <group position={[0, -0.2, 0]}>
       <points ref={pointsRef}>
           <bufferGeometry>
               <bufferAttribute 
                 attach="attributes-position" 
                 count={PARTICLE_COUNT} 
                 array={particles} 
                 itemSize={3} 
               />
           </bufferGeometry>
           <pointsMaterial 
             size={0.02} 
             transparent 
             opacity={0.6} 
             blending={THREE.AdditiveBlending} 
             depthWrite={false}
             sizeAttenuation={true}
           />
       </points>
       
       {/* Holographic Base Grid lines for "Cyberpunk" feel */}
       <gridHelper args={[4, 10, 0x00ffff, 0x000000]} position={[0, -1.8, 0]} rotation={[0, 0, 0]}>
          <meshBasicMaterial transparent opacity={0.1} color={color} blending={THREE.AdditiveBlending}/>
       </gridHelper>
    </group>
  );
};