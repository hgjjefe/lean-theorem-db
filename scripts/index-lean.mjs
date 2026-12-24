import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseLeanFile,
  parseDiagramRuleAttributes,
  parseFileImports,
  parseFileOpenNamespaces,
  computeDependencies,
} from './lean-parser.mjs';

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
const fileInfoMap = new Map();

for (let idx = 0; idx < config.files.length; idx++) {
  const fileSpec = config.files[idx];
  const entries = [];
  let summaryRelPath = fileSpec.relPath || fileSpec.dir;
  let summaryAbsPath = path
    .resolve(config.leanProjectRoot, summaryRelPath)
    .replace(/\\/g, '/');

  if (fileSpec.dir) {
    const dirAbs = path.resolve(config.leanProjectRoot, fileSpec.dir);
    if (!fs.existsSync(dirAbs)) {
      throw new Error(`Configured Lean directory not found: ${dirAbs}`);
    }
    const leanFiles = fs
      .readdirSync(dirAbs)
      .filter((fn) => fn.endsWith('.lean'))
      .sort();

    for (const fn of leanFiles) {
      const stem = fn.replace(/\.lean$/, '');
      const relPath = `${fileSpec.dir}/${fn}`.replace(/\\/g, '/');
      const absPath = path.resolve(dirAbs, fn).replace(/\\/g, '/');
      const source = fs.readFileSync(absPath, 'utf8');
      const importKey = `${fileSpec.id}.${stem}`;

      fileInfoMap.set(importKey, {
        imports: parseFileImports(source),
        openNamespaces: parseFileOpenNamespaces(source),
        order: idx,
      });

      for (const [k, v] of parseDiagramRuleAttributes(source)) {
        globalDiagramRules.set(k, v);
      }

      const parsed = parseLeanFile(
        source,
        {
          id: fileSpec.id,
          relPath,
          absPath,
        },
        { includeRawBody: true }
      );

      const leadingCommentMatch = source.match(/\/-([^!][\s\S]*?)-\//);
      const fallbackDesc = leadingCommentMatch
        ? leadingCommentMatch[1]
            .replace(/^#+\s*/gm, '')
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean)
            .join(' ')
        : null;

      for (const e of parsed) {
        if (fileSpec.publicOnly && e.isPrivate) continue;
        e.id = `${fileSpec.id}::${stem}::${e.fullName}`;
        e._importKey = importKey;
        if (!e.section) e.section = `${stem}.lean`;
        if (!e.description && fallbackDesc) e.description = fallbackDesc;
        entries.push(e);
      }
    }
  } else {
    const absPath = summaryAbsPath;
    if (!fs.existsSync(absPath)) {
      throw new Error(`Configured Lean file not found: ${absPath}`);
    }

    const source = fs.readFileSync(absPath, 'utf8');
    fileInfoMap.set(fileSpec.id, {
      imports: parseFileImports(source),
      openNamespaces: parseFileOpenNamespaces(source),
      order: idx,
    });

    for (const [k, v] of parseDiagramRuleAttributes(source)) {
      globalDiagramRules.set(k, v);
    }
    const parsed = parseLeanFile(
      source,
      {
        id: fileSpec.id,
        relPath: fileSpec.relPath,
        absPath,
      },
      { includeRawBody: true }
    );
    for (const e of parsed) {
      if (fileSpec.publicOnly && e.isPrivate) continue;
      entries.push(e);
    }
  }

  allTheorems.push(...entries);
  fileSummaries.push({
    id: fileSpec.id,
    label: fileSpec.label,
    ...(fileSpec.group ? { group: fileSpec.group } : {}),
    relPath: summaryRelPath,
    absPath: summaryAbsPath,
    totalCount: entries.length,
    publicCount: entries.filter((e) => !e.isPrivate).length,
    definitionCount: entries.filter(
      (e) => !e.isPrivate && (e.kind === 'def' || e.kind === 'abbrev' || e.kind === 'structure')
    ).length,
  });
}

// Resolve any intermediate barrel import modules (e.g. `Theory.Abbrevs`) so transitive imports stay intact
const pendingModules = [];
for (const info of fileInfoMap.values()) {
  for (const imp of info.imports) {
    if (!fileInfoMap.has(imp)) pendingModules.push(imp);
  }
}
while (pendingModules.length > 0) {
  const modId = pendingModules.pop();
  if (!modId || fileInfoMap.has(modId)) continue;
  const modPath = path.resolve(
    config.leanProjectRoot,
    'GeometryTest',
    ...modId.split('.')
  ) + '.lean';
  if (!fs.existsSync(modPath)) continue;
  const modSource = fs.readFileSync(modPath, 'utf8');
  const modImports = parseFileImports(modSource);
  fileInfoMap.set(modId, {
    imports: modImports,
    openNamespaces: parseFileOpenNamespaces(modSource),
    order: 999,
  });
  for (const imp of modImports) {
    if (!fileInfoMap.has(imp)) pendingModules.push(imp);
  }
}

// Compute project-local `dependsOn` and `usedBy` references across all files
computeDependencies(allTheorems, fileInfoMap);

// Strip temporary internal fields before serializing JSON
for (const entry of allTheorems) {
  delete entry._rawBody;
  delete entry._importKey;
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

// Keep public/dependencies.html synced from GeometryTest/datafile/dependencies.html if present
const depGraphSource = path.resolve(
  config.leanProjectRoot,
  'GeometryTest',
  'datafile',
  'dependencies.html'
);
if (fs.existsSync(depGraphSource)) {
  const publicDir = path.join(projectRoot, 'public');
  fs.mkdirSync(publicDir, { recursive: true });
  fs.copyFileSync(depGraphSource, path.join(publicDir, 'dependencies.html'));
}

console.log(
  `Indexed ${allTheorems.length} declarations across ${fileSummaries.length} files -> src/data/theorems.json`
);
for (const f of fileSummaries) {
  console.log(
    `  - ${f.label}: ${f.publicCount} public (${f.totalCount} total, ${f.definitionCount} defs)`
  );
}
