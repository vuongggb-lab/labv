// api/index.mjs
// Vercel Serverless Function for all /api/* routes
import { handleApiRequest } from '../server/apiHandler.mjs';

export default async function handler(req, res) {
  try {
    return await handleApiRequest(req, res);
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: err?.message || 'Internal Server Error' }));
  }
}
