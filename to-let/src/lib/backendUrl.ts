/**
 * Base URL of the Fastify backend.
 * Override with the BACKEND_URL environment variable if the backend
 * runs on a port other than 3000 (e.g. when Docker Desktop holds :3000).
 */
export const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3000";

export function backendApiPath(path: string): string {
  return `${BACKEND_URL}/api/v1${path.startsWith("/") ? "" : "/"}${path}`;
}
