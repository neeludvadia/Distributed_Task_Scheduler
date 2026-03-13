# Stage 1: Build the code
FROM node:18-alpine AS builder

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Stage 2: Run Production
FROM node:18-alpine

WORKDIR /usr/src/app

COPY package*.json ./
# Only install production dependencies!
RUN npm ci --only=production

# Copy compiled Javascript from Stage 1
COPY --from=builder /usr/src/app/dist ./dist

# By default, what does this container do? 
# We'll override this in docker-compose for the different roles.
CMD ["node", "dist/interfaces/http/server.js"]
