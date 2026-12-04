import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ProjectFile } from "./types.js";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);
export const projectRoot = path.resolve(currentDirectory, "../../project");

const editableExtensions = new Set([
  ".css",
  ".html",
  ".js",
  ".jsx",
  ".json",
  ".ts",
  ".tsx",
]);
const ignoredDirectories = new Set(["node_modules", "dist", ".vite"]);

function safeProjectPath(relativePath: string): string {
  const clean = relativePath.replaceAll("\\", "/").trim();
  if (!clean || clean.includes("..")) {
    throw new Error("Invalid file path");
  }

  const fullPath = path.resolve(projectRoot, clean);
  if (fullPath !== projectRoot && !fullPath.startsWith(projectRoot + path.sep)) {
    throw new Error("Invalid file path");
  }
  return fullPath;
}

function toProjectPath(filePath: string): string {
  return path.relative(projectRoot, filePath).split(path.sep).join("/");
}

async function walkProject(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) {
        files.push(...(await walkProject(fullPath)));
      }
      continue;
    }

    if (entry.isFile() && editableExtensions.has(path.extname(entry.name))) {
      files.push(fullPath);
    }
  }

  return files;
}

export async function listProjectFiles(): Promise<ProjectFile[]> {
  const paths = await walkProject(projectRoot);
  const files = await Promise.all(
    paths.map(async (filePath) => ({
      path: toProjectPath(filePath),
      content: await readFile(filePath, "utf8"),
    })),
  );

  return files.sort((left, right) => left.path.localeCompare(right.path));
}

export async function readProjectFile(relativePath: string): Promise<ProjectFile> {
  const fullPath = safeProjectPath(relativePath);
  const content = await readFile(fullPath, "utf8");
  return { path: toProjectPath(fullPath), content };
}

export async function writeProjectFile(relativePath: string, content: string): Promise<{ ok: true; path: string; bytes: number }> {
  const fullPath = safeProjectPath(relativePath);
  if (fullPath === projectRoot) {
    throw new Error("Cannot overwrite project root directory");
  }
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, content, "utf8");
  return { ok: true, path: toProjectPath(fullPath), bytes: content.length };
}