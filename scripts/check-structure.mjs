#!/usr/bin/env node
// Validates the mandatory monorepo structure defined in ARCHITECTURE.md (section 3)
// and in the master document (section 4). Zero dependencies: Node.js built-ins only.

import { existsSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const REQUIRED_DIRECTORIES = [
  "apps/web",
  "apps/desktop",
  "packages/ui",
  "packages/editor-3d",
  "packages/project-core",
  "packages/asset-formats",
  "packages/shared-types",
  "backend/app/api",
  "backend/app/core",
  "backend/app/models",
  "backend/app/schemas",
  "backend/app/services",
  "backend/app/providers",
  "backend/app/workers",
  "backend/app/storage",
  "backend/tests",
  "infrastructure/docker",
  "infrastructure/deployment",
  "docs/architecture/adr",
  "docs/api",
  "docs/development",
];

export const REQUIRED_FILES = [
  "README.md",
  "ARCHITECTURE.md",
  "AGENTS.md",
  "ROADMAP.md",
  ".editorconfig",
  ".gitignore",
  ".gitattributes",
  ".env.example",
  ".nvmrc",
  ".python-version",
  "package.json",
  "pnpm-workspace.yaml",
  "docs/architecture/adr/README.md",
  "docs/architecture/adr/0000-template.md",
  ".github/pull_request_template.md",
];

// Files that must never exist in the repository tree (master document, section 8: security).
export const FORBIDDEN_FILES = [".env", "backend/.env", "apps/web/.env", "apps/desktop/.env"];

/**
 * Checks the repository at `rootDir`.
 * @param {string} rootDir
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function checkStructure(rootDir) {
  const errors = [];

  for (const dir of REQUIRED_DIRECTORIES) {
    const path = join(rootDir, dir);
    if (!existsSync(path) || !statSync(path).isDirectory()) {
      errors.push(`missing directory: ${dir}`);
    } else if (!existsSync(join(path, "README.md"))) {
      // Every module documents its responsibility (empty folders are not tracked by Git).
      errors.push(`missing responsibility README: ${dir}/README.md`);
    }
  }

  for (const file of REQUIRED_FILES) {
    const path = join(rootDir, file);
    if (!existsSync(path) || !statSync(path).isFile()) {
      errors.push(`missing file: ${file}`);
    }
  }

  for (const file of FORBIDDEN_FILES) {
    if (existsSync(join(rootDir, file))) {
      errors.push(`forbidden file present (secrets must not be committed): ${file}`);
    }
  }

  return { ok: errors.length === 0, errors };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const rootDir = resolve(process.argv[2] ?? join(fileURLToPath(import.meta.url), "..", ".."));
  const { ok, errors } = checkStructure(rootDir);
  if (ok) {
    console.log(
      `Structure OK: ${REQUIRED_DIRECTORIES.length} directories, ${REQUIRED_FILES.length} files, no forbidden files.`,
    );
  } else {
    console.error(`Structure check failed (${errors.length} problem(s)):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exitCode = 1;
  }
}
