import { rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(scriptDirectory, "..");
const outputDirectory = resolve(projectDirectory, "dist");

if (dirname(outputDirectory) !== projectDirectory) {
    throw new Error(`削除対象がプロジェクト直下ではありません: ${outputDirectory}`);
}

await rm(outputDirectory, { recursive: true, force: true });

