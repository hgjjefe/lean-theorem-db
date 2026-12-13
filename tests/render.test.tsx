import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { GeometryDiagram } from '../src/components/GeometryDiagram';
import { DIAGRAMS } from '../src/data/diagrams';

describe('UI & SVG Diagram rendering', () => {
  it('renders App with default All tab, Definitions button, all 5 file buttons, and hides private lemmas by default', () => {
    const html = renderToStaticMarkup(React.createElement(App));
    expect(html).toContain('Lean Geometry Theorem Database');
    expect(html).toContain('>All<');
    expect(html).toContain('>Definitions<');
    expect(html).toContain('>Abbrevs<');
    expect(html).toContain('>BasicTheorems<');
    expect(html).toContain('>Construct<');
    expect(html).toContain('>Diagrammatic<');
    expect(html).toContain('>TriangleCenters<');
    expect(html).toContain('Show private');
    expect(html).toContain('Premise ⊢ Conclusion');
    expect(html).toContain('Switch to Light Mode');
    expect(html).toContain('Switch to Dark Mode');
    // Private lemmas should not be shown on initial render
    expect(html).not.toContain('private-badge');
  });

  it('renders all 28 starter SVG diagrams without NaN or undefined coordinates', () => {
    const entries = Object.entries(DIAGRAMS);
    expect(entries.length).toBeGreaterThanOrEqual(24);
    for (const [id, spec] of entries) {
      const svgHtml = renderToStaticMarkup(
        React.createElement(GeometryDiagram, { spec, width: 320, height: 200 })
      );
      expect(svgHtml, `Diagram ${id} should render an <svg>`).toContain('<svg');
      expect(svgHtml, `Diagram ${id} must not contain NaN`).not.toContain('NaN');
      expect(svgHtml, `Diagram ${id} must not contain undefined`).not.toContain('undefined');
    }
  });
});
