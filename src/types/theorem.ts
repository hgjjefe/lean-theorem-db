export type DeclarationKind = 'theorem' | 'lemma' | 'def' | 'abbrev' | 'structure';

export interface TheoremEntry {
  id: string;
  fileId: string;
  relPath: string;
  absPath: string;
  line: number;
  kind: DeclarationKind;
  isPrivate: boolean;
  namespace: string;
  name: string;
  fullName: string;
  section: string | null;
  description: string | null;
  statement: string;
  params: string[];
  premises: string[];
  conclusion: string;
  isIff: boolean;
  iffSides?: [string, string];
  predicates: string[];
  diagramRule?: string;
  attributes?: string[];
  signatureHash: string;
  dependsOn?: string[];
  usedBy?: string[];
}

export interface FileSummary {
  id: string;
  label: string;
  group?: string;
  relPath: string;
  absPath: string;
  totalCount: number;
  publicCount: number;
  definitionCount: number;
}

export interface TheoremIndex {
  generatedAt: string;
  leanProjectRoot: string;
  files: FileSummary[];
  theorems: TheoremEntry[];
}

export type ActiveTab = 'All' | 'Definitions' | string;

export type SearchMode = 'all' | 'name' | 'premises' | 'conclusion' | 'split';

export interface SearchQuery {
  mode: SearchMode;
  text: string;
  premiseText: string;
  conclusionText: string;
}

export interface SearchMatch {
  entry: TheoremEntry;
  score: number;
  matchedFields: Array<'name' | 'description' | 'premises' | 'conclusion'>;
  matchedTerms: string[];
}

export function isDefinitionKind(kind: DeclarationKind): boolean {
  return kind === 'def' || kind === 'abbrev' || kind === 'structure';
}
