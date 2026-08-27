import { access, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const [, , mode, inputName] = process.argv;
const rootDirectory = process.cwd();
const configPath = path.join(rootDirectory, "project.config.json");
const packagePath = path.join(rootDirectory, "package.json");
const packageLockPath = path.join(rootDirectory, "package-lock.json");

function normalizeName(value) {
	return value?.trim().toLowerCase().replace(/-assets$/, "");
}

function validateName(value) {
	if (!value || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
		throw new Error(
			"名前は半角小文字・数字・ハイフンのケバブケースで指定してください。例: sample-site",
		);
	}
}

async function fileExists(filePath) {
	try {
		await access(filePath);
		return true;
	} catch {
		return false;
	}
}

async function readJson(filePath) {
	return JSON.parse(await readFile(filePath, "utf8"));
}

async function writeJson(filePath, value) {
	await writeFile(filePath, `${JSON.stringify(value, null, 4)}\n`, "utf8");
}

async function renameAssetDirectory(config, projectName) {
	const nextAssetDirectory = `${projectName}-assets`;

	if (config.assetDirectory === nextAssetDirectory) {
		return;
	}

	const currentPath = path.join(rootDirectory, "src", config.assetDirectory);
	const nextPath = path.join(rootDirectory, "src", nextAssetDirectory);

	if (!(await fileExists(currentPath))) {
		throw new Error(`現在のアセットディレクトリが見つかりません: ${currentPath}`);
	}

	if (await fileExists(nextPath)) {
		throw new Error(`変更先のディレクトリがすでに存在します: ${nextPath}`);
	}

	await rename(currentPath, nextPath);
	config.assetDirectory = nextAssetDirectory;
}

async function updatePackageName(projectName) {
	const packageJson = await readJson(packagePath);
	packageJson.name = projectName;
	await writeJson(packagePath, packageJson);

	if (await fileExists(packageLockPath)) {
		const packageLock = await readJson(packageLockPath);
		packageLock.name = projectName;

		if (packageLock.packages?.[""]) {
			packageLock.packages[""].name = projectName;
		}

		await writeJson(packageLockPath, packageLock);
	}
}

const projectName = normalizeName(inputName);
validateName(projectName);

const config = await readJson(configPath);

if (mode === "setup") {
	if (config.initialized) {
		throw new Error(
			"初期設定は完了済みです。アセット名の変更には npm run rename:assets -- 新しい名前 を使用してください。",
		);
	}

	await renameAssetDirectory(config, projectName);
	await updatePackageName(projectName);
	config.projectName = projectName;
	config.initialized = true;
	await writeJson(configPath, config);

	console.log(`\n初期設定が完了しました: ${config.assetDirectory}`);
	console.log("\n次に打つコマンド（2/3）:");
	console.log("npm.cmd install");
	console.log("\n依存関係の導入後に打つコマンド（3/3）:");
	console.log("npm.cmd run dev\n");
} else if (mode === "rename-assets") {
	await renameAssetDirectory(config, projectName);
	await writeJson(configPath, config);

	console.log(`\nアセットディレクトリを ${config.assetDirectory} へ変更しました。`);
	console.log("\n次に打つコマンド:");
	console.log("npm.cmd run build\n");
} else {
	throw new Error("未対応の実行モードです。");
}
