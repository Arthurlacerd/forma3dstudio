import { strict as assert } from "node:assert";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  REQUIRED_DIRECTORIES,
  REQUIRED_FILES,
  checkStructure,
  isForbiddenEnvFile,
} from "./check-structure.mjs";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const tempDirs = [];

function makeCompleteTree() {
  const root = mkdtempSync(join(tmpdir(), "forma3d-structure-"));
  tempDirs.push(root);
  for (const dir of REQUIRED_DIRECTORIES) {
    mkdirSync(join(root, dir), { recursive: true });
    writeFileSync(join(root, dir, "README.md"), "# module\n");
  }
  for (const file of REQUIRED_FILES) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), "\n");
  }
  return root;
}

after(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

test("the real repository passes the structure check", () => {
  const result = checkStructure(repoRoot);
  assert.deepEqual(result.errors, []);
  assert.equal(result.ok, true);
});

test("a complete tree passes", () => {
  assert.equal(checkStructure(makeCompleteTree()).ok, true);
});

test("reports a missing module directory", () => {
  const root = makeCompleteTree();
  rmSync(join(root, "packages/editor-3d"), { recursive: true });
  const result = checkStructure(root);
  assert.equal(result.ok, false);
  assert.ok(result.errors.includes("missing directory: packages/editor-3d"));
});

test("reports a module without its responsibility README", () => {
  const root = makeCompleteTree();
  rmSync(join(root, "backend/app/providers/README.md"));
  const result = checkStructure(root);
  assert.ok(result.errors.includes("missing responsibility README: backend/app/providers/README.md"));
});

test("reports a missing root document", () => {
  const root = makeCompleteTree();
  rmSync(join(root, "AGENTS.md"));
  assert.ok(checkStructure(root).errors.includes("missing file: AGENTS.md"));
});

test("rejects a committed .env file", () => {
  const root = makeCompleteTree();
  writeFileSync(join(root, ".env"), "SECRET=value\n");
  const result = checkStructure(root);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.includes("forbidden file present") && error.endsWith(".env")));
});

test("rejects environment-file variants at any depth", () => {
  const root = makeCompleteTree();
  writeFileSync(join(root, "backend/.env.production"), "SECRET=value\n");
  writeFileSync(join(root, "apps/web/.env.local"), "SECRET=value\n");
  writeFileSync(join(root, "apps/desktop/.env.development"), "SECRET=value\n");
  const result = checkStructure(root);
  assert.equal(result.ok, false);
  assert.ok(result.errors.some((error) => error.endsWith("backend/.env.production")));
  assert.ok(result.errors.some((error) => error.endsWith("apps/web/.env.local")));
  assert.ok(result.errors.some((error) => error.endsWith("apps/desktop/.env.development")));
});

test("keeps .env.example allowed at any depth", () => {
  const root = makeCompleteTree();
  writeFileSync(join(root, "backend/.env.example"), "KEY=\n");
  assert.deepEqual(checkStructure(root).errors, []);
});

test("allows only .env.example among environment files", () => {
  assert.equal(isForbiddenEnvFile(".env.example"), false);
  assert.equal(isForbiddenEnvFile(".env"), true);
  assert.equal(isForbiddenEnvFile(".env.local"), true);
  assert.equal(isForbiddenEnvFile(".environment-notes.md"), false);
  assert.equal(isForbiddenEnvFile("README.md"), false);
});
