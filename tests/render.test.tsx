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
  it('renders App with hidden diagrams/details by default, 50 items per page, and all tabs', () => {
    const html = renderToStaticMarkup(React.createElement(App));
    expect(html).toContain('Lean Geometry Theorem Database');
    expect(html).toContain('>All<');
    expect(html).toContain('>Definitions<');
    expect(html).toContain('>Abbrevs<');
    expect(html).toContain('>BasicTheorems<');
    expect(html).toContain('>Construct<');
    expect(html).toContain('>Diagrammatic<');
    expect(html).toContain('>TriangleCenters<');
    expect(html).toContain('Show theorem name');
    expect(html).toContain('Show premises &amp; conclusion');
    expect(html).toContain('Show file &amp; line');
    expect(html).toContain('Show private');
    expect(html).toContain('Premise ⊢ Conclusion');
    expect(html).toContain('Switch to Light Mode');
    expect(html).toContain('Switch to Dark Mode');

    // Hidden by default until toggled or clicked to expand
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
  });

  it('covers 100% of the 84 public declarations in Diagrammatic.lean with valid SVG diagrams', () => {
    const publicDiagrammatic = theoremIndex.theorems.filter(
      (t) => t.fileId === 'Diagrammatic' && !t.isPrivate
    );
    expect(publicDiagrammatic).toHaveLength(84);
    for (const entry of publicDiagrammatic) {
      expect(DIAGRAMS[entry.id], `Missing SVG diagram for ${entry.id}`).toBeDefined();
    }
  });

  it('renders all 106 SVG diagrams cleanly without NaN or undefined coordinates', () => {
    const entries = Object.entries(DIAGRAMS);
    expect(entries.length).toBeGreaterThanOrEqual(106);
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
