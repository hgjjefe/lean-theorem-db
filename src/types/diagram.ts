export type DiagramRole = 'base' | 'given' | 'conclusion' | 'aux';

export interface PointSpecObject {
  x: number;
  y: number;
  label?: string;
  labelOffset?: [number, number];
  role?: DiagramRole;
  hidden?: boolean;
}

export type PointSpec = [number, number] | PointSpecObject;

export interface LineSpec {
  p1: string;
  p2: string;
  role?: DiagramRole;
  parallelMarks?: 1 | 2;
  dashed?: boolean;
  label?: string;
}

export interface RaySpec {
  from: string;
  through: string;
  role?: DiagramRole;
  dashed?: boolean;
}

export interface SegmentSpec {
  from: string;
  to: string;
  role?: DiagramRole;
  ticks?: 1 | 2 | 3;
  parallelMarks?: 1 | 2;
  dashed?: boolean;
  arrow?: boolean;
  label?: string;
}

export interface CircleSpec {
  center: string;
  through?: string;
  radius?: number;
  role?: DiagramRole;
  dashed?: boolean;
}

export interface PolygonSpec {
  vertices: string[];
  role?: DiagramRole;
  opacity?: number;
}

export interface HalfPlaneSpec {
  p1: string;
  p2: string;
  side: 'left' | 'right';
  role?: DiagramRole;
}

export interface AngleSpec {
  a: string;
  vertex: string;
  c: string;
  role?: DiagramRole;
  rightAngle?: boolean;
  arcs?: 1 | 2 | 3;
  label?: string;
  radius?: number;
}

export interface BetweenBracketSpec {
  from: string;
  mid: string;
  to: string;
  role?: DiagramRole;
  /** Positive places arc above the line, negative below (in SVG px) */
  offset?: number;
  label?: string;
}

export interface LabelSpec {
  x: number;
  y: number;
  text: string;
  role?: DiagramRole;
}

export interface DiagramSpec {
  signatureHash?: string;
  caption?: string;
  points: Record<string, PointSpec>;
  lines?: LineSpec[];
  rays?: RaySpec[];
  segments?: SegmentSpec[];
  circles?: CircleSpec[];
  polygons?: PolygonSpec[];
  halfPlanes?: HalfPlaneSpec[];
  angles?: AngleSpec[];
  betweenBrackets?: BetweenBracketSpec[];
  labels?: LabelSpec[];
}
