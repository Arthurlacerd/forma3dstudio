#!/usr/bin/env node
// Validates the mandatory monorepo structure defined in ARCHITECTURE.md (section 3)
// and in the master document (section 4). Zero dependencies: Node.js built-ins only.

import { existsSync, readdirSync, statSync } from "node:fs";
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

// Environment files must never exist in the repository tree (master document, section 8:
// security). Any `.env` or `.env.*` file is rejected, at any depth, except the documented
// template `.env.example`.
export const ALLOWED_ENV_FILES = new Set([".env.example"]);
const SKIPPED_DIRECTORIES = new Set([".git", "node_modules", ".venv", "target", "dist", "build"]);

export function isForbiddenEnvFile(fileName) {
  if (ALLOWED_ENV_FILES.has(fileName)) return false;
  return fileName === ".env" || fileName.startsWith(".env.");
}

/**
 * Lists environment files under `rootDir` (relative POSIX paths), skipping tooling folders.
 * @param {string} rootDir
 * @returns {string[]}
 */
export function findForbiddenEnvFiles(rootDir, relativeDir = "") {
  const found = [];
  for (const entry of readdirSync(join(rootDir, relativeDir), { withFileTypes: true })) {
    const relativePath = relativeDir ? `${relativeDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!SKIPPED_DIRECTORIES.has(entry.name)) {
        found.push(...findForbiddenEnvFiles(rootDir, relativePath));
      }
    } else if (isForbiddenEnvFile(entry.name)) {
      found.push(relativePath);
    }
  }
  return found;
}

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

  for (const file of findForbiddenEnvFiles(rootDir)) {
    errors.push(`forbidden file present (secrets must not be committed): ${file}`);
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
