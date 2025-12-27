import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EntityState, ParticleShape, VisualState } from '../types';

interface EntityParticlesProps {
  state: EntityState;
  overrideColor?: string; 
  reactionMode?: boolean; // Trigger specifically for strong emotions
}

const PARTICLE_COUNT = 8000;

const generateShapes = (count: number) => {
  const shapes: Record<ParticleShape, Float32Array> = {
    ORB: new Float32Array(count * 3),
    SPIRAL: new Float32Array(count * 3),
    TORUS: new Float32Array(count * 3),
    DNA: new Float32Array(count * 3),
    NEBULA: new Float32Array(count * 3),
    HEART: new Float32Array(count * 3),
  };

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;

    // ORB
    const theta = Math.acos(THREE.MathUtils.randFloatSpread(2));
    const phi = THREE.MathUtils.randFloatSpread(360);
    const rOrb = 2.0 + THREE.MathUtils.randFloat(-0.5, 0.5);
    shapes.ORB[i3] = rOrb * Math.sin(theta) * Math.cos(phi);
    shapes.ORB[i3 + 1] = rOrb * Math.sin(theta) * Math.sin(phi);
    shapes.ORB[i3 + 2] = rOrb * Math.cos(theta);

    // SPIRAL
    const tSpiral = i * 0.05;
    const rSpiral = 0.5 + Math.abs(Math.sin(i * 0.002)) * 3;
    shapes.SPIRAL[i3] = rSpiral * Math.cos(tSpiral);
    shapes.SPIRAL[i3 + 1] = (i / count) * 8 - 4;
    shapes.SPIRAL[i3 + 2] = rSpiral * Math.sin(tSpiral);

    // TORUS
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI * 2;
    const major = 3.0; const minor = 0.8;
    shapes.TORUS[i3] = (major + minor * Math.cos(v)) * Math.cos(u);
    shapes.TORUS[i3 + 1] = (major + minor * Math.cos(v)) * Math.sin(u);
    shapes.TORUS[i3 + 2] = minor * Math.sin(v);

    // DNA
    const tDna = (i / count) * Math.PI * 20;
    const radiusDna = 1.5;
    const strandOffset = (i % 2 === 0) ? 0 : Math.PI;
    shapes.DNA[i3] = Math.cos(tDna + strandOffset) * radiusDna;
    shapes.DNA[i3 + 1] = (i / count) * 10 - 5;
    shapes.DNA[i3 + 2] = Math.sin(tDna + strandOffset) * radiusDna;

    // NEBULA
    const rNeb = 5 * Math.random();
    const thetaNeb = Math.random() * Math.PI * 2;
    const phiNeb = Math.acos(2 * Math.random() - 1);
    shapes.NEBULA[i3] = rNeb * Math.sin(phiNeb) * Math.cos(thetaNeb);
    shapes.NEBULA[i3 + 1] = rNeb * Math.sin(phiNeb) * Math.sin(thetaNeb);
    shapes.NEBULA[i3 + 2] = rNeb * Math.cos(phiNeb);

    // HEART (3D Heart Formula)
    // x = 16sin^3(t)
    // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
    // plus random noise for volume
    const tHeart = Math.random() * Math.PI * 2;
    const yScale = Math.random(); // internal volume
    const x = 16 * Math.pow(Math.sin(tHeart), 3);
    const y = 13 * Math.cos(tHeart) - 5 * Math.cos(2 * tHeart) - 2 * Math.cos(3 * tHeart) - Math.cos(4 * tHeart);
    const z = (Math.random() - 0.5) * 4; // Thickness
    
    // Scale down
    shapes.HEART[i3] = x * 0.15 * yScale;
    shapes.HEART[i3 + 1] = y * 0.15 * yScale + 0.5; // Lift up slightly
    shapes.HEART[i3 + 2] = z * yScale;
  }
  return shapes;
};

export const EntityParticles: React.FC<EntityParticlesProps> = ({ state, overrideColor, reactionMode }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const [currentShape, setCurrentShape] = useState<ParticleShape>('ORB');
  const shapePositions = useMemo(() => generateShapes(PARTICLE_COUNT), []);
  const positions = useMemo(() => new Float32Array(PARTICLE_COUNT * 3), []);
  
  const randomOffsets = useMemo(() => {
    const arr = new Float32Array(PARTICLE_COUNT);
    for(let i=0; i<PARTICLE_COUNT; i++) arr[i] = Math.random() * 100;
    return arr;
  }, []);

  useEffect(() => {
    if (reactionMode) {
        setCurrentShape('HEART');
    } else {
        if (state === 'SPEAKING') setCurrentShape('DNA');
        else if (state === 'ANALYZING') setCurrentShape('SPIRAL');
        else if (state === 'LISTENING') setCurrentShape('NEBULA');
        else setCurrentShape('ORB');
    }
  }, [state, reactionMode]);

  const visualState: VisualState = useMemo(() => {
    let baseColor = overrideColor || '#00ffff';
    
    // Override color strongly if reacting
    if (reactionMode) baseColor = '#ff0055'; // Hot pink/Red for heart

    switch (state) {
      case 'IDLE': return { color: baseColor, speed: 0.2, dispersion: 0.5, noiseStrength: 0.1 };
      case 'LISTENING': return { color: '#ffffff', speed: 0.5, dispersion: 1.2, noiseStrength: 0.3 };
      case 'ANALYZING': return { color: baseColor, speed: 1.5, dispersion: 0.8, noiseStrength: 0.5 };
      case 'SPEAKING': return { color: baseColor, speed: 0.8, dispersion: 0.2, noiseStrength: 0.8 };
      default: return { color: baseColor, speed: 0.2, dispersion: 0.5, noiseStrength: 0.1 };
    }
  }, [state, overrideColor, reactionMode]);

  useFrame((rootState, delta) => {
    if (!pointsRef.current) return;

    const attributes = pointsRef.current.geometry.attributes.position;
    const array = attributes.array as Float32Array;
    const time = rootState.clock.getElapsedTime();
    const lerpFactor = (reactionMode ? 3.0 : 1.0) * delta; // Faster morph for reaction

    const targetPositions = shapePositions[currentShape];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const i3 = i * 3;
        
        let tx = targetPositions[i3];
        let ty = targetPositions[i3 + 1];
        let tz = targetPositions[i3 + 2];

        const offset = randomOffsets[i];
        const noiseX = Math.sin(time * 0.5 + offset) * Math.cos(time * 0.3 + ty) * visualState.noiseStrength;
        const noiseY = Math.cos(time * 0.4 + offset) * Math.sin(time * 0.5 + tx) * visualState.noiseStrength;
        const noiseZ = Math.sin(time * 0.3 + offset) * visualState.noiseStrength;

        // Pulse Effect for Heart
        if (currentShape === 'HEART') {
            const beat = 1 + Math.sin(time * 10) * 0.05; // Heartbeat
            tx *= beat;
            ty *= beat;
            tz *= beat;
        } else if (state === 'SPEAKING') {
            const angle = (i / PARTICLE_COUNT) * Math.PI * 2 * 4;
            const wave = Math.sin(time * 8 + angle) * (0.2 + (i % 5)*0.05); 
            tx += wave;
            ty += Math.cos(time * 2 + i * 0.1) * 0.2;
            tz += wave;
        }

        array[i3] += (tx + noiseX - array[i3]) * lerpFactor;
        array[i3 + 1] += (ty + noiseY - array[i3 + 1]) * lerpFactor;
        array[i3 + 2] += (tz + noiseZ - array[i3 + 2]) * lerpFactor;
    }

    attributes.needsUpdate = true;

    // Rotation
    pointsRef.current.rotation.y = Math.sin(time * 0.1) * 0.2;
    pointsRef.current.rotation.z = Math.cos(time * 0.05) * 0.1;
    
    // Scale
    const breath = 1 + Math.sin(time * 0.5) * 0.05;
    pointsRef.current.scale.set(breath, breath, breath);

    // Color Lerp
    const material = pointsRef.current.material as THREE.PointsMaterial;
    const targetColor = new THREE.Color(visualState.color);
    // Instant color change if reacting
    if (reactionMode) material.color.set(targetColor);
    else material.color.lerp(targetColor, 0.05);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.025}
        color={visualState.color}
        transparent
        opacity={reactionMode ? 0.9 : 0.7}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};