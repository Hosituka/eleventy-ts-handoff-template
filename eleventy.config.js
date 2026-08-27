import prettier from "prettier";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";

const projectConfig = JSON.parse(
    readFileSync(new URL("./project.config.json", import.meta.url), "utf8"),
);
const assetDirectory = projectConfig.assetDirectory;

function buildTypeScript() {
    const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";

    return new Promise((resolve, reject) => {
        const buildProcess = spawn(npmCommand, ["run", "build:ts"], {
            stdio: "inherit",
            shell: process.platform === "win32",
        });

        buildProcess.once("error", reject);
        buildProcess.once("close", (exitCode) => {
            if (exitCode === 0) {
                resolve();
                return;
            }

            reject(
                new Error(
                    `TypeScriptのビルドに失敗しました。終了コード: ${exitCode}`,
                ),
            );
        });
    });
}

export default function (eleventyConfig) {
    eleventyConfig.addWatchTarget(`./src/${assetDirectory}/ts/`);
    eleventyConfig.on("eleventy.beforeWatch", async (changedFiles) => {
        if (!changedFiles.some((filePath) => filePath.endsWith(".ts"))) {
            return;
        }

        try {
            await buildTypeScript();
        } catch (error) {
            console.error(
                "TypeScriptにエラーがあるため、直前の正常なJSを配信します。",
            );
            console.error(error);
        }
    });

    eleventyConfig.addPassthroughCopy({
        [`src/${assetDirectory}/css`]: `${assetDirectory}/css`,
        [`src/${assetDirectory}/images`]: `${assetDirectory}/images`,
    });

    eleventyConfig.addGlobalData("assetBase", `/${assetDirectory}`);

    eleventyConfig.addTransform("format-html", async function (content) {
        if (this.page.outputPath?.endsWith(".html")) {
            return prettier.format(content, {
                parser: "html",
                tabWidth: 4,
                useTabs: true,
                printWidth: 120,
            });
        }

        return content;
    });

    return {
        dir: {
            input: "src",
            output: "dist",
            includes: "_includes",
            data: "_data",
        },
        templateFormats: ["njk"],
        htmlTemplateEngine: "njk",
    };
}
