import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import blankSpace from "ts-blank-space";
import prettier from "prettier";

const projectConfig = JSON.parse(
	await readFile(new URL("../project.config.json", import.meta.url), "utf8"),
);
const sourceDirectory = path.resolve("src", projectConfig.assetDirectory, "ts");
const outputDirectory = path.resolve("dist", projectConfig.assetDirectory, "js");

async function getTypeScriptFiles(directory) {
    const entries = await readdir(directory, {
        withFileTypes: true,
    });

    const files = await Promise.all(
        entries.map(async (entry) => {
            const entryPath = path.join(directory, entry.name);

            if (entry.isDirectory()) {
                return getTypeScriptFiles(entryPath);
            }

            return entryPath.endsWith(".ts") ? [entryPath] : [];
        }),
    );

    return files.flat();
}

const sourceFiles = await getTypeScriptFiles(sourceDirectory);

for (const sourcePath of sourceFiles) {
    const relativePath = path.relative(sourceDirectory, sourcePath);
    const outputPath = path.join(
        outputDirectory,
        relativePath.replace(/\.ts$/, ".js"),
    );

    const sourceCode = await readFile(sourcePath, "utf8");
    const strippedCode = blankSpace(sourceCode);
    const formattedCode = await prettier.format(strippedCode, {
        filepath: outputPath,
        tabWidth: 4,
        useTabs: true,
    });

    await mkdir(path.dirname(outputPath), {
        recursive: true,
    });

    await writeFile(outputPath, formattedCode, "utf8");
}
