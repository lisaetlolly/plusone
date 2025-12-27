import React from 'react';
import { EntityParticles } from './EntityParticles';
import { EntityState, VisualMode } from '../types';

interface VisualManagerProps {
  mode: VisualMode;
  state: EntityState;
  color?: string;
  reactionMode?: boolean;
}

export const VisualManager: React.FC<VisualManagerProps> = ({ state, color, reactionMode }) => {
  const safeColor = color || '#00ffff';

  // Always return particles. Other modes have been purged as requested.
  return <EntityParticles state={state} overrideColor={safeColor} reactionMode={reactionMode} />;
};