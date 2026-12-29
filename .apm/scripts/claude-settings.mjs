// APM has no primitive for Claude Code settings keys, so this merges
// .apm/claude-settings.json into .claude/settings.json after `apm install`.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const target = ".claude/settings.json";

function read(path) {
	try {
		return JSON.parse(readFileSync(path, "utf8"));
	} catch (error) {
		if (error.code === "ENOENT") return {};
		throw error;
	}
}

const settings = { ...read(target), ...read(".apm/claude-settings.json") };
mkdirSync(".claude", { recursive: true });
writeFileSync(target, `${JSON.stringify(settings, null, "\t")}\n`);
