import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseLeanFile, parseDiagramRuleAttributes } from './lean-parser.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const configPath = path.join(projectRoot, 'lean-db.config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const outputDir = path.join(projectRoot, 'src', 'data');
const outputPath = path.join(outputDir, 'theorems.json');

if (!fs.existsSync(config.leanProjectRoot)) {
  if (fs.existsSync(outputPath)) {
    console.log(
      `Lean project root not found (${config.leanProjectRoot}); using committed src/data/theorems.json`
    );
    process.exit(0);
  }
  throw new Error(
    `Lean project root not found (${config.leanProjectRoot}) and no committed src/data/theorems.json exists.`
  );
}

const allTheorems = [];
const fileSummaries = [];
const globalDiagramRules = new Map();

for (const fileSpec of config.files) {
  const absPath = path
    .resolve(config.leanProjectRoot, fileSpec.relPath)
    .replace(/\\/g, '/');

  if (!fs.existsSync(absPath)) {
    throw new Error(`Configured Lean file not found: ${absPath}`);
  }

  const source = fs.readFileSync(absPath, 'utf8');
  for (const [k, v] of parseDiagramRuleAttributes(source)) {
    globalDiagramRules.set(k, v);
  }
  const entries = parseLeanFile(source, {
    id: fileSpec.id,
    relPath: fileSpec.relPath,
    absPath,
  });

  allTheorems.push(...entries);
  fileSummaries.push({
    id: fileSpec.id,
    label: fileSpec.label,
    ...(fileSpec.group ? { group: fileSpec.group } : {}),
    relPath: fileSpec.relPath,
    absPath,
    totalCount: entries.length,
    publicCount: entries.filter((e) => !e.isPrivate).length,
    definitionCount: entries.filter(
      (e) => !e.isPrivate && (e.kind === 'def' || e.kind === 'abbrev' || e.kind === 'structure')
    ).length,
  });
}

// Apply cross-file `[Diagram]` Aesop attributes (e.g. declared in Diagrammatic.lean for Abbrevs.lean lemmas)
for (const entry of allTheorems) {
  if (!entry.diagramRule) {
    const rule =
      globalDiagramRules.get(entry.fullName) ||
      globalDiagramRules.get(entry.name);
    if (rule) {
      entry.diagramRule = rule;
    }
  }
}

fs.mkdirSync(outputDir, { recursive: true });
const payload = {
  generatedAt: new Date().toISOString(),
  leanProjectRoot: config.leanProjectRoot,
  files: fileSummaries,
  theorems: allTheorems,
};

fs.writeFileSync(outputPath, JSON.stringify(payload, null, 2), 'utf8');

console.log(
  `Indexed ${allTheorems.length} declarations across ${fileSummaries.length} files -> src/data/theorems.json`
);
for (const f of fileSummaries) {
  console.log(
    `  - ${f.label}: ${f.publicCount} public (${f.totalCount} total, ${f.definitionCount} defs)`
  );
}
