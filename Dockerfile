# Stage 1: Build the NestJS application
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Copy dependency files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies including devDependencies for the build stage
RUN npm install

# Copy the rest of the application files
COPY . .

# Generate Prisma Client and build the NestJS project
RUN npx prisma generate
RUN npm run build

# Remove development dependencies to keep the image slim
RUN npm prune --production

# Stage 2: Production runtime environment
FROM node:20-alpine AS runner

WORKDIR /usr/src/app

# Copy only the compiled code and production node_modules from the builder stage
COPY --from=builder /usr/src/app/package*.json ./
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/prisma ./prisma

EXPOSE 3000
ENV NODE_ENV=production

CMD ["node", "dist/src/main"]
