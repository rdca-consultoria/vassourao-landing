#!/usr/bin/env bash
# SessionStart hook: puts the Node version from .nvmrc first on PATH for the
# session's later shell commands. Only Claude Code sets CLAUDE_ENV_FILE.
[ -n "$CLAUDE_ENV_FILE" ] || exit 0

export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
[ -s "$NVM_DIR/nvm.sh" ] || exit 0

cd "$CLAUDE_PROJECT_DIR" || exit 0
. "$NVM_DIR/nvm.sh" --no-use

if nvm use >/dev/null 2>&1; then
	printf 'export PATH="%s:$PATH"\n' "$(dirname "$(command -v node)")" >>"$CLAUDE_ENV_FILE"
else
	echo "nvm could not select the Node version in .nvmrc. Run: nvm install"
fi
