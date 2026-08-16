FROM node:20-bullseye

WORKDIR /app

# Install system dependencies required by Playwright
RUN npx playwright install-deps chromium

COPY package*.json ./
COPY packages/types/package.json ./packages/types/
COPY server/package.json ./server/
COPY apps/web/package.json ./apps/web/
COPY apps/extension/package.json ./apps/extension/

RUN npm install

COPY . .

# Build shared types
RUN npm run build --workspace=packages/types

# Build server
RUN npm run build --workspace=server

# Install Playwright browsers (chromium only to save space)
RUN npx playwright install chromium

EXPOSE 4000

ENV PORT=4000
ENV NODE_ENV=production

# Start the server
CMD ["npm", "run", "start", "--workspace=server"]
