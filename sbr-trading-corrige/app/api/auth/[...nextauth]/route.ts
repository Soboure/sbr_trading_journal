/**
 * Routes HTTP d'Auth.js (/api/auth/session, /api/auth/signin, etc.).
 * Le nom de dossier `[...nextauth]` capture toutes les URL sous /api/auth/.
 */
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
