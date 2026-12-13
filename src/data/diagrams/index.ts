import type { DiagramSpec } from '../../types/diagram';
import basicTheorems from './basicTheorems.json';
import diagrammatic from './diagrammatic.json';
import construct from './construct.json';
import triangleCenters from './triangleCenters.json';

export const DIAGRAMS: Record<string, DiagramSpec> = {
  ...(basicTheorems as unknown as Record<string, DiagramSpec>),
  ...(diagrammatic as unknown as Record<string, DiagramSpec>),
  ...(construct as unknown as Record<string, DiagramSpec>),
  ...(triangleCenters as unknown as Record<string, DiagramSpec>),
};

export function getDiagramForTheorem(id: string): DiagramSpec | undefined {
  return DIAGRAMS[id];
}
