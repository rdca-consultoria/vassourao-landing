# The build context is the repository root. This stage extracts the versions that the
# image needs, so only a change to one of them rebuilds the slow layers below.
FROM node:26-trixie-slim AS versions
WORKDIR /versions
COPY .nvmrc package.json pnpm-lock.yaml ./
RUN set -e; \
	node -p 'process.versions.node.split(".")[0]' | diff - .nvmrc \
		|| { echo "Use the Node version from .nvmrc in both FROM lines"; exit 1; }; \
	mkdir out; \
	node -p 'require("./package.json").packageManager.split("+")[0]' >out/pnpm; \
	sed -n "s/^  '@playwright\/test@\([0-9.]*\)':\$/playwright@\1/p" pnpm-lock.yaml | head -n 1 >out/playwright; \
	grep -q . out/playwright

FROM node:26-trixie-slim
COPY --from=versions /versions/out /versions

RUN apt-get update \
	&& apt-get install -y --no-install-recommends ca-certificates git openssh-client \
	&& rm -rf /var/lib/apt/lists/*

RUN npm install --global "$(cat /versions/pnpm)"

# The browsers must match the Playwright version in the lockfile. The container has no
# display, so it needs only the headless build of Chromium.
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
RUN npx --yes "$(cat /versions/playwright)" install --with-deps --only-shell chromium webkit \
	&& rm -rf /var/lib/apt/lists/* /root/.npm
