# Recipe for building the verse server as a container (used by Hugging Face Spaces).
# Each line is one step; Hugging Face runs them on every push.

# Start from an official, small Linux image with Node.js 22 installed.
FROM node:22-slim

# Everything below happens inside /app in the container.
WORKDIR /app

# Install dependencies first (copied on their own so this slow step is cached
# when only the app code changes). --omit=dev skips development-only packages.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy the rest of the app (see .dockerignore for what is left out).
COPY . .

# Hugging Face sends traffic to port 7860 (matches app_port in README.md).
ENV NODE_ENV=production \
    PORT=7860
EXPOSE 7860

# Don't run as the all-powerful root user.
USER node

CMD ["node", "server/server.js"]
