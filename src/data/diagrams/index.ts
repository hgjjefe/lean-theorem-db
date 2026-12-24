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
import coreExtras from './coreExtras.json';
import constructExtras from './constructExtras.json';
import olympiadDse from './olympiadDse.json';
import dklmExtras from './dklmExtras.json';
import tacticImo from './tacticImo.json';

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
  ...(coreExtras as unknown as Record<string, DiagramSpec>),
  ...(constructExtras as unknown as Record<string, DiagramSpec>),
  ...(olympiadDse as unknown as Record<string, DiagramSpec>),
  ...(dklmExtras as unknown as Record<string, DiagramSpec>),
  ...(tacticImo as unknown as Record<string, DiagramSpec>),
};

const DIAGRAMS_BY_FULLNAME: Record<string, DiagramSpec> = {};
for (const [key, spec] of Object.entries(DIAGRAMS)) {
  const sep = key.lastIndexOf('::');
  if (sep !== -1) {
    const fullName = key.slice(sep + 2);
    if (!DIAGRAMS_BY_FULLNAME[fullName]) {
      DIAGRAMS_BY_FULLNAME[fullName] = spec;
    }
  }
}

export function getDiagramForTheorem(id: string): DiagramSpec | undefined {
  if (DIAGRAMS[id]) return DIAGRAMS[id];
  const sep = id.lastIndexOf('::');
  if (sep !== -1) {
    return DIAGRAMS_BY_FULLNAME[id.slice(sep + 2)];
  }
  return undefined;
}
