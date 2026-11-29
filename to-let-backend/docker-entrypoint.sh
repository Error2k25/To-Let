#!/bin/sh
set -e

echo "Running Prisma db push..."
npx prisma db push --skip-generate

echo "Seeding database..."
node dist/prisma/seed.js || echo "Seeding completed or already seeded."

echo "Starting Fastify server..."
exec node dist/src/server.js
