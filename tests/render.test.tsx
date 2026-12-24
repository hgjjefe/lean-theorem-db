import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { GeometryDiagram } from '../src/components/GeometryDiagram';
import { TheoremCard } from '../src/components/TheoremCard';
import { DIAGRAMS, getDiagramForTheorem } from '../src/data/diagrams';
import theoremIndexRaw from '../src/data/theorems.json';
import type { TheoremIndex } from '../src/types/theorem';

const theoremIndex = theoremIndexRaw as TheoremIndex;

describe('UI & SVG Diagram rendering', () => {
  it('renders App with hidden diagrams/details by default, 50 items per page, and collapsible folder blocks', () => {
    const html = renderToStaticMarkup(React.createElement(App));
    expect(html).toContain('Lean Geometry Theorem Database');
    expect(html).toContain('>All<');
    expect(html).toContain('>Definitions<');
    expect(html).toContain('>Diagrammatic<');
    expect(html).toContain('>SystemE<');
    expect(html).toContain('>TriangleCenters<');
    expect(html).toContain('>IMO<');

    // Collapsible folder blocks
    expect(html).toContain('tab-group-toggle');
    expect(html).toContain('>Core<');
    expect(html).toContain('>Defs<');
    expect(html).toContain('>ToPoly<');
    expect(html).toContain('>Basic<');
    expect(html).toContain('>Diagram<');
    expect(html).toContain('>Quad<');
    expect(html).toContain('>Triangle<');
    expect(html).toContain('>Transform<');

    expect(html).toContain('>Construct<');
    expect(html).toContain('>Line<');
    expect(html).toContain('>Circle<');
    expect(html).toContain('>Tangent<');
    expect(html).toContain('>Inter<');

    expect(html).toContain('>DSEReasons<');
    expect(html).toContain('>BasicTheorems<');
    expect(html).toContain('>CircleTheorems<');

    expect(html).toContain('>Olympiad<');
    expect(html).toContain('>Circles<');

    expect(html).toContain('>Tactic<');
    expect(html).toContain('>Perp<');

    expect(html).toContain('>DKLM<');
    expect(html).toContain('>SbtwTest<');
    expect(html).toContain('>RayTest<');
    expect(html).toContain('>DKLMBridge<');
    expect(html).toContain('>Common<');
    expect(html).toContain('>DKLMTactic<');
    expect(html).toContain('>Extras<');

    expect(html).toContain('dep-graph-btn');
    expect(html).toContain('>Dependency Graph<');

    expect(html).toContain('Show theorem name');
    expect(html).toContain('Show premises &amp; conclusion');
    expect(html).toContain('Show file &amp; line');
    expect(html).toContain('Show private');
    expect(html).toContain('search-toggle-btn');
    expect(html).toContain('>Search<');
    expect(html).toContain('Switch to Light Mode');
    expect(html).toContain('Switch to Dark Mode');

    // Search block, headers, breakdowns, file:line pills, private lemmas, and diagrams are hidden by default
    expect(html).not.toContain('search-section');
    expect(html).not.toContain('card-header');
    expect(html).not.toContain('pc-breakdown');
    expect(html).not.toContain('file-line-pill');
    expect(html).not.toContain('private-badge');
    expect(html).not.toContain('expanded-drawer');
    expect(html).not.toContain('<svg');

    // Defaults to 50 items per page
    const cardMatches = html.match(/<article class="theorem-card/g) ?? [];
    expect(cardMatches).toHaveLength(50);
    expect(html).toContain('aria-label="Pagination"');
    expect(html).toContain('1–50');
    expect(html).toContain('Show all diagrams');
    expect(html).toContain('aria-label="Diagram display size"');
  });

  it('covers 100% of public declarations across all 25 indexed entries (including Tactic and IMO) with SVG diagrams', () => {
    const allPublic = theoremIndex.theorems.filter((t) => !t.isPrivate);
    expect(allPublic.length).toBeGreaterThanOrEqual(780);
    for (const entry of allPublic) {
      expect(getDiagramForTheorem(entry.id), `Missing SVG diagram for ${entry.id}`).toBeDefined();
    }
  });

  it('renders all SVG diagrams cleanly without NaN or undefined coordinates', () => {
    const entries = Object.entries(DIAGRAMS);
    expect(entries.length).toBeGreaterThanOrEqual(820);
    for (const [id, spec] of entries) {
      const svgHtml = renderToStaticMarkup(
        React.createElement(GeometryDiagram, { spec, width: 340, height: 210 })
      );
      expect(svgHtml, `Diagram ${id} should render an <svg>`).toContain('<svg');
      expect(svgHtml, `Diagram ${id} must not contain NaN`).not.toContain('NaN');
      expect(svgHtml, `Diagram ${id} must not contain undefined`).not.toContain('undefined');
    }
  });

  it('renders Depends on and Used by chips inside expanded TheoremCard drawer', () => {
    const lookup = new Map(theoremIndex.theorems.map((t) => [t.id, t]));
    const extAng = lookup.get('Theory.DSEReasons.CircleTheorems::IsCyclicQuad.ext_ang');
    expect(extAng).toBeDefined();
    expect(extAng!.dependsOn).toContain('Theory.DSEReasons.CircleTheorems::IsCyclicQuad.opp_angs');
    expect(extAng!.dependsOn).toContain('Theory.DSEReasons.BasicTheorems::adj_angs_on_st_line');

    const html = renderToStaticMarkup(
      React.createElement(TheoremCard, {
        rowNumber: 1,
        entry: extAng!,
        diagram: getDiagramForTheorem(extAng!.id),
        entryLookup: lookup,
        expanded: true,
      })
    );
    expect(html).toContain('dep-block');
    expect(html).toContain('Depends on');
    expect(html).toContain('IsCyclicQuad.opp_angs');
    expect(html).toContain('adj_angs_on_st_line');

    // Foundational definition like Point caps Used by preview with "+N more" button
    const point = lookup.get('Theory.Core.Defs::Point');
    expect(point).toBeDefined();
    const pointHtml = renderToStaticMarkup(
      React.createElement(TheoremCard, {
        rowNumber: 1,
        entry: point!,
        entryLookup: lookup,
        expanded: true,
      })
    );
    expect(pointHtml).toContain('Used by');
    expect(pointHtml).toContain('dep-more-btn');
    expect(pointHtml).toContain('more</button>');

    // IMO 2013 P4 v2 tracks theorem & tactic dependencies cleanly
    const imoV2 = lookup.get('Problems.IMO::2013P4_v2::imo_2013_p4');
    expect(imoV2).toBeDefined();
    expect(imoV2!.dependsOn).toContain('Theory.Olympiad.Circles::miquel_point_circles');
    expect(imoV2!.dependsOn).toContain('Theory.Olympiad.Circles::power_of_point');
    expect(imoV2!.dependsOn).toContain('Theory.Tactic.Perp::GeoPerp.evalGeoPerp');
  });
});
