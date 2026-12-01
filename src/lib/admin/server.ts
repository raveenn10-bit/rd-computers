import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import type { AdminFileKey } from '@/data/admin-types';

export const ADMIN_COOKIE = 'rd_admin';
const SESSION_HOURS = 12;

export const adminEnv = () => ({
  password: process.env.ADMIN_PASSWORD ?? process.env.admin_password ?? '',
  token: process.env.GITHUB_TOKEN ?? process.env.git_t ?? '',
  repo: process.env.GITHUB_REPO || 'raveenn10-bit/rd-computers',
  branch: process.env.GITHUB_BRANCH || 'main',
});

export const cloudflareEnv = () => ({
  url: (process.env.CLOUDFLARE_API_URL ?? process.env.CF_API_URL ?? '').replace(/\/$/, ''),
  secret: process.env.CLOUDFLARE_API_SECRET ?? process.env.CF_API_SECRET ?? '',
});

export const cloudflareConfigured = () => {
  const env = cloudflareEnv();
  return env.url.startsWith('https://') && env.secret.length >= 32;
};

const secret = () => `${process.env.ADMIN_SESSION_SECRET ?? ''}|${adminEnv().password}|rd-admin-v1`;
const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url');

export function passwordMatches(input: string) {
  const { password } = adminEnv();
  if (!password || password.length < 8) return false;
  const a = createHmac('sha256', 'cmp').update(input).digest();
  const b = createHmac('sha256', 'cmp').update(password).digest();
  return timingSafeEqual(a, b);
}

export function makeSession() {
  const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
  const payload = `admin.${exp}`;
  return { value: `${payload}.${sign(payload)}`, maxAge: SESSION_HOURS * 3600 };
}

export async function isAuthed() {
  const jar = await cookies();
  const v = jar.get(ADMIN_COOKIE)?.value;
  if (!v || !adminEnv().password) return false;
  const i = v.lastIndexOf('.');
  const payload = v.slice(0, i);
  const sig = v.slice(i + 1);
  const good = sign(payload);
  if (sig.length !== good.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return false;
  const exp = Number(payload.split('.')[1]);
  return Number.isFinite(exp) && exp > Date.now();
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === new URL(req.url).host || new URL(origin).host === req.headers.get('host'); } catch { return false; }
}

const cloudflare = async (path: string, init?: RequestInit) => {
  const env = cloudflareEnv();
  if (!cloudflareConfigured()) throw new Error('Cloudflare backend is not configured');
  const res = await fetch(`${env.url}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.secret}`, ...(init?.headers ?? {}) },
    cache: 'no-store',
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { error?: string };
    throw new Error(body.error || `Cloudflare request failed (${res.status})`);
  }
  return res;
};

export async function readCloudflareDocuments() {
  const res = await cloudflare('/api/admin/content');
  return (await res.json()) as {
    files: Partial<Record<AdminFileKey, { data: unknown; version: number; updatedAt: string }>>;
  };
}

export async function writeCloudflareDocument(key: AdminFileKey, data: unknown) {
  const res = await cloudflare(`/api/admin/content/${key}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return (await res.json()) as { ok: true; version: number; updatedAt: string };
}

export async function uploadCloudflareImage(file: Blob, name: string) {
  const form = new FormData();
  form.append('file', file, 'photo');
  form.append('name', name);
  const res = await cloudflare('/api/admin/upload', { method: 'POST', body: form });
  return (await res.json()) as { ok: true; url: string; key: string };
}

const gh = async (path: string, init?: RequestInit) => {
  const { token } = adminEnv();
  const res = await fetch(`${process.env.GITHUB_API_URL || 'https://api.github.com'}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'rd-computers-admin', ...(init?.headers ?? {}) },
    cache: 'no-store',
  });
  return res;
};

export async function readRepoFile(path: string): Promise<{ text: string; sha: string } | null> {
  const { repo, branch } = adminEnv();
  const res = await gh(`/repos/${repo}/contents/${encodeURI(path)}?ref=${encodeURIComponent(branch)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub read failed (${res.status})`);
  const j = (await res.json()) as { content: string; sha: string };
  return { text: Buffer.from(j.content, 'base64').toString('utf8'), sha: j.sha };
}

export async function writeRepoFile(path: string, content: Buffer | string, message: string, sha?: string) {
  const { repo, branch } = adminEnv();
  const body = { message, branch, content: (typeof content === 'string' ? Buffer.from(content, 'utf8') : content).toString('base64'), ...(sha ? { sha } : {}) };
  const res = await gh(`/repos/${repo}/contents/${encodeURI(path)}`, { method: 'PUT', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } });
  if (res.status === 409 || res.status === 422) throw Object.assign(new Error('conflict'), { status: 409 });
  if (!res.ok) throw new Error(`GitHub save failed (${res.status})`);
  const j = (await res.json()) as { content: { sha: string }; commit: { sha: string; html_url: string } };
  return { sha: j.content.sha, commit: j.commit.sha };
}

export async function deployState() {
  const { repo, branch } = adminEnv();
  const res = await gh(`/repos/${repo}/commits/${encodeURIComponent(branch)}/status`);
  if (!res.ok) return { state: 'unknown' as const };
  const j = (await res.json()) as { state: string; sha: string };
  return { state: j.state as 'success' | 'pending' | 'failure' | 'error', sha: j.sha };
}
