import type { DiagramSpec } from '../../types/diagram';
import abbrevs from './abbrevs.json';
import basicTheorems from './basicTheorems.json';
import diagrammatic from './diagrammatic.json';
import construct from './construct.json';
import triangleCenters from './triangleCenters.json';
import systemE from './systemE.json';
import rayTest from './rayTest.json';
import sbtwTest from './sbtwTest.json';
import common from './common.json';
import dklmBridge from './dklmBridge.json';
import dklmTactic from './dklmTactic.json';

export const DIAGRAMS: Record<string, DiagramSpec> = {
  ...(abbrevs as unknown as Record<string, DiagramSpec>),
  ...(basicTheorems as unknown as Record<string, DiagramSpec>),
  ...(diagrammatic as unknown as Record<string, DiagramSpec>),
  ...(construct as unknown as Record<string, DiagramSpec>),
  ...(triangleCenters as unknown as Record<string, DiagramSpec>),
  ...(systemE as unknown as Record<string, DiagramSpec>),
  ...(rayTest as unknown as Record<string, DiagramSpec>),
  ...(sbtwTest as unknown as Record<string, DiagramSpec>),
  ...(common as unknown as Record<string, DiagramSpec>),
  ...(dklmBridge as unknown as Record<string, DiagramSpec>),
  ...(dklmTactic as unknown as Record<string, DiagramSpec>),
};

export function getDiagramForTheorem(id: string): DiagramSpec | undefined {
  return DIAGRAMS[id];
}
