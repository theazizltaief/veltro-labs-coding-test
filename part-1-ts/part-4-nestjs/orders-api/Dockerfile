# ---- Stage 1: Build ----
# start from a small official Node.js image
FROM node:20-alpine AS builder

# set the working folder inside the container
WORKDIR /app

# copy just the dependency files first (not all the code yet)
COPY package*.json ./
COPY prisma ./prisma

# install ALL dependencies, including dev tools needed to build
RUN npm ci

# now copy the rest of the actual source code
COPY . .

# generate the Prisma Client (needs the schema, which is why we copied prisma/ early)
RUN npx prisma generate

# compile the TypeScript into plain JavaScript
RUN npm run build

# ---- Stage 2: Run ----
# start fresh from a clean, small image — none of the build tools carry over
FROM node:20-alpine

WORKDIR /app

# copy only what's needed to actually run the app
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci --omit=dev

# copy the compiled output and generated Prisma client from the build stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# tell Docker this container listens on port 3000
EXPOSE 3000

# the actual command that runs when the container starts
CMD ["node", "dist/main"]


# in a real production setup, I'll mount a persistent volume for the SQLite file,
# or better, use a real networked database (Postgres) instead of SQLite for containerized deployments