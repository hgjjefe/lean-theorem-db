import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { GeometryDiagram } from '../src/components/GeometryDiagram';
import { DIAGRAMS } from '../src/data/diagrams';
import theoremIndexRaw from '../src/data/theorems.json';
import type { TheoremIndex } from '../src/types/theorem';

const theoremIndex = theoremIndexRaw as TheoremIndex;

describe('UI & SVG Diagram rendering', () => {
  it('renders App with hidden diagrams/details by default, 50 items per page, SystemE and grouped WhatIfTest tabs', () => {
    const html = renderToStaticMarkup(React.createElement(App));
    expect(html).toContain('Lean Geometry Theorem Database');
    expect(html).toContain('>All<');
    expect(html).toContain('>Definitions<');
    expect(html).toContain('>Abbrevs<');
    expect(html).toContain('>BasicTheorems<');
    expect(html).toContain('>Construct<');
    expect(html).toContain('>Diagrammatic<');
    expect(html).toContain('>SystemE<');
    expect(html).toContain('>TriangleCenters<');
    expect(html).toContain('tab-group-label');
    expect(html).toContain('>WhatIfTest<');
    expect(html).toContain('>Common<');
    expect(html).toContain('>DKLMBridge<');
    expect(html).toContain('>DKLMTactic<');
    expect(html).toContain('>RayTest<');
    expect(html).toContain('>SbtwTest<');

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

  it('covers 100% of public declarations across all 11 files (560 / 560)', () => {
    const allPublic = theoremIndex.theorems.filter((t) => !t.isPrivate);
    expect(allPublic).toHaveLength(560);
    for (const entry of allPublic) {
      expect(DIAGRAMS[entry.id], `Missing SVG diagram for ${entry.id}`).toBeDefined();
    }
  });

  it('renders all 560 SVG diagrams cleanly without NaN or undefined coordinates', () => {
    const entries = Object.entries(DIAGRAMS);
    expect(entries.length).toBeGreaterThanOrEqual(560);
    for (const [id, spec] of entries) {
      const svgHtml = renderToStaticMarkup(
        React.createElement(GeometryDiagram, { spec, width: 340, height: 210 })
      );
      expect(svgHtml, `Diagram ${id} should render an <svg>`).toContain('<svg');
      expect(svgHtml, `Diagram ${id} must not contain NaN`).not.toContain('NaN');
      expect(svgHtml, `Diagram ${id} must not contain undefined`).not.toContain('undefined');
    }
  });
});
