import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_NAME = "egg.jpg";
const TARGET_NAME = "entry.png";
const FALLBACK_TARGET = "/output/entry.png";

function scriptFolder(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function looksLikeDirectory(candidate: string): boolean {
  if (candidate.endsWith("/") || candidate.endsWith("\\")) {
    return true;
  }
  if (existsSync(candidate)) {
    return statSync(candidate).isDirectory();
  }
  // A not-yet-existing path with no file extension is treated as a folder.
  const tail = candidate.split(/[\\/]/).pop() ?? "";
  return !tail.includes(".");
}

function resolveTarget(cliArg: string | undefined): string {
  const makefunDir = (process.env.MAKEFUN_OUTPUT_DIR ?? "").trim();
  if (makefunDir !== "") {
    return join(makefunDir, TARGET_NAME);
  }

  const outputPath = (process.env.OUTPUT_PATH ?? "").trim();
  if (outputPath !== "") {
    return outputPath;
  }

  const arg = (cliArg ?? "").trim();
  if (arg !== "") {
    return looksLikeDirectory(arg) ? join(arg, TARGET_NAME) : arg;
  }

  return FALLBACK_TARGET;
}

function transfer(source: string, destination: string): void {
  mkdirSync(dirname(destination), { recursive: true });
  const bytes = readFileSync(source);
  writeFileSync(destination, bytes);
}

function run(): void {
  const folder = scriptFolder();
  const source = join(folder, SOURCE_NAME);
  const destination = resolveTarget(process.argv[2]);
  transfer(source, destination);
}

run();
