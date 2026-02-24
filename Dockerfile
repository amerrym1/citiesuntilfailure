FROM node:18-bookworm-slim

WORKDIR /app

# Install build dependencies required to compile native addons (better-sqlite3)
RUN apt-get update && \
	apt-get install -y --no-install-recommends build-essential python3 libsqlite3-dev ca-certificates && \
	rm -rf /var/lib/apt/lists/*

COPY package*.json ./
# Use npm ci for reproducible installs (keep prebuilt binaries when possible)
RUN npm ci --production --unsafe-perm && \
	# Rebuild only better-sqlite3 from source so it matches this image's libc
	npm rebuild --build-from-source better-sqlite3 --unsafe-perm || true

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
