import { handleHealthCheck } from './health.ts';
import { handleOrderProcessing } from './orders.ts';
import { handleAdminOperations } from './admin.ts';
import { handleCartOperations } from './cart.ts';
import { handleProductsApi } from './products.ts';
import { handleNewsletterOperations } from './newsletter.ts';
import { handleSupportApi } from './support.ts';
import { handleGeminiProxy } from './gemini.ts';
import { getStoreDatabase } from '../server/db.ts';
import type { ApiRequest, ApiResponse } from './types.ts';

const MAX_BODY_BYTES = 4 * 1024 * 1024;

function readQueryFromRequest(req: any): {
  query: Record<string, string | string[]>;
  pathname: string;
} {
  const parsedUrl = new URL(req.url || '/api', 'http://localhost');
  const merged: Record<string, string | string[]> = {};

  for (const [key, value] of parsedUrl.searchParams.entries()) {
    const existing = merged[key];
    if (existing === undefined) {
      merged[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      merged[key] = [existing, value];
    }
  }

  try {
    if (req.query && typeof req.query === 'object') {
      for (const [key, value] of Object.entries(req.query)) {
        if (typeof value === 'string' || Array.isArray(value)) {
          merged[key] = value as string | string[];
        }
      }
    }
  } catch {
    // ignore getter errors from runtime query helpers
  }

  return { query: merged, pathname: parsedUrl.pathname };
}

async function readJsonBodyIfNeeded(req: any): Promise<any> {
  try {
    const existing = req.body;
    if (existing !== undefined) {
      if (Buffer.isBuffer(existing)) {
        const text = existing.toString('utf8').trim();
        if (!text) return {};
        try {
          return JSON.parse(text);
        } catch {
          return text;
        }
      }
      if (typeof existing === 'string') {
        const text = existing.trim();
        if (!text) return {};
        try {
          return JSON.parse(text);
        } catch {
          return existing;
        }
      }
      return existing;
    }
  } catch {
    // fall through to stream reader
  }

  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return undefined;
  }

  if (typeof req.on !== 'function' || req.readableEnded) {
    return undefined;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  await new Promise<void>((resolve, reject) => {
    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error('Request payload exceeds maximum 4MB limit.'));
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => resolve());
    req.on('error', (err: Error) => reject(err));
  });

  if (chunks.length === 0) return undefined;
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function normalizeVercelRequest(req: any, parsedBody: any): ApiRequest {
  const { query: rawQuery, pathname } = readQueryFromRequest(req);
  const pathParam = rawQuery.__path;
  delete rawQuery.__path;

  let subPath = Array.isArray(pathParam) ? pathParam.join('/') : pathParam || '';
  if (!subPath && pathname.startsWith('/api/')) {
    const candidate = pathname.slice('/api/'.length).replace(/^\/+/, '');
    if (candidate && candidate !== 'index' && candidate !== 'index.mjs') {
      subPath = candidate;
    }
  }
  const cleanSubPath = String(subPath).replace(/^\/+/, '');

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(rawQuery)) {
    if (Array.isArray(value)) {
      for (const v of value) searchParams.append(key, v);
    } else if (typeof value === 'string') {
      searchParams.set(key, value);
    }
  }
  const qs = searchParams.toString();

  const normalizedPath = cleanSubPath ? `/api/${cleanSubPath}` : '/api';
  const normalizedUrl = qs ? `${normalizedPath}?${qs}` : normalizedPath;

  const setProp = (prop: string, value: any) => {
    try {
      Object.defineProperty(req, prop, {
        value,
        writable: true,
        configurable: true,
        enumerable: true,
      });
    } catch {
      // ignore non-configurable runtime properties
    }
  };

  setProp('query', rawQuery);
  setProp('originalUrl', normalizedUrl);
  setProp('url', normalizedUrl);
  if (parsedBody !== undefined) {
    setProp('body', parsedBody);
  }

  return req as ApiRequest;
}

function normalizeVercelResponse(res: any): ApiResponse {
  if (typeof res.status !== 'function') {
    res.status = (code: number) => {
      res.statusCode = code;
      return res;
    };
  }
  if (typeof res.json !== 'function') {
    res.json = (data: any) => {
      if (!res.headersSent) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.end(JSON.stringify(data));
      return res;
    };
  }
  return res as ApiResponse;
}

export default async function handler(req: any, res: any) {
  const apiRes = normalizeVercelResponse(res);

  if (req.method?.toUpperCase() === 'OPTIONS') {
    apiRes.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    apiRes.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type, Authorization, X-Client-Instance-Id, X-Admin-Key'
    );
    return apiRes.status(204).end();
  }

  try {
    const parsedBody = await readJsonBodyIfNeeded(req);
    const apiReq = normalizeVercelRequest(req, parsedBody);
    const cleanPath = (apiReq.originalUrl || apiReq.url || '').split('?')[0].replace(/\/+$/, '');

    if (cleanPath === '/api/health') {
      return await handleHealthCheck(apiReq, apiRes);
    }

    getStoreDatabase();

    if (cleanPath === '/api/orders') {
      return await handleOrderProcessing(apiReq, apiRes);
    }
    if (cleanPath === '/api/admin' || cleanPath.startsWith('/api/admin/')) {
      return await handleAdminOperations(apiReq, apiRes);
    }
    if (cleanPath === '/api/products' || cleanPath.startsWith('/api/products/')) {
      return await handleProductsApi(apiReq, apiRes);
    }
    if (cleanPath === '/api/cart' || cleanPath.startsWith('/api/cart/')) {
      return await handleCartOperations(apiReq, apiRes);
    }
    if (cleanPath === '/api/newsletter' || cleanPath.startsWith('/api/newsletter/')) {
      return await handleNewsletterOperations(apiReq, apiRes);
    }
    if (cleanPath === '/api/support') {
      return await handleSupportApi(apiReq, apiRes);
    }
    if (cleanPath === '/api/gemini') {
      return await handleGeminiProxy(apiReq, apiRes);
    }

    return apiRes.status(404).json({ error: 'API endpoint not found.' });
  } catch (err: any) {
    console.error('[Vercel API] Unhandled error:', err);
    return apiRes.status(500).json({
      error: typeof err?.message === 'string' && err.message ? err.message : 'Internal server error processing API request.',
    });
  }
}
