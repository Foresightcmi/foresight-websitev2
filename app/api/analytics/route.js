import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { enforceApiSecurity, isAuthorizedAdminRequest } from '../../../lib/apiSecurity.js';

const execFilePromise = promisify(execFile);

function checkAdmin(request) {
  const url = new URL(request.url);
  return isAuthorizedAdminRequest({
    headers: request.headers,
    cookies: request.cookies,
    searchParams: url.searchParams,
  });
}

function readSnapshotBundle(cwd) {
  const ga4Path = path.join(cwd, 'data', 'analytics', 'snapshot-live.json');
  const gscPath = path.join(cwd, 'data', 'analytics', 'gsc-snapshot-latest.json');
  const leadsPath = path.join(cwd, 'data', 'leads.json');

  const ga4 = fs.existsSync(ga4Path) ? JSON.parse(fs.readFileSync(ga4Path, 'utf8')) : null;
  const gsc = fs.existsSync(gscPath) ? JSON.parse(fs.readFileSync(gscPath, 'utf8')) : null;
  const leads = fs.existsSync(leadsPath) ? JSON.parse(fs.readFileSync(leadsPath, 'utf8')) : [];
  return { ga4, gsc, leads };
}

export async function GET(request) {
  if (!checkAdmin(request)) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'private, no-store' } }
    );
  }
  try {
    const { ga4, gsc, leads } = readSnapshotBundle(process.cwd());
    return NextResponse.json(
      {
        success: true,
        ga4,
        gsc,
        leads,
        refreshedAt: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch (error) {
    console.error('Analytics load error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to load analytics' },
      { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
    );
  }
}

export async function POST(request) {
  if (!checkAdmin(request)) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'private, no-store' } }
    );
  }
  const sec = enforceApiSecurity(request, { routeKey: 'api-analytics', maxRequests: 10, windowMs: 60_000 });
  if (!sec.ok) return sec.response;

  const cwd = process.cwd();
  try {
    const ga4Run = await execFilePromise(process.execPath, ['scripts/fetch-ga4-analytics.mjs'], {
      cwd,
      timeout: 30_000,
    });
    const gscRun = await execFilePromise(process.execPath, ['scripts/fetch-gsc-analytics.mjs'], {
      cwd,
      timeout: 30_000,
    });

    const { ga4, gsc, leads } = readSnapshotBundle(cwd);
    return NextResponse.json(
      {
        success: true,
        output: `${ga4Run.stdout || ''}\n${gscRun.stdout || ''}`.trim(),
        ga4,
        gsc,
        leads,
        refreshedAt: new Date().toISOString(),
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    );
  } catch (error) {
    console.error('Analytics sync execution error:', error);
    try {
      const { ga4, gsc, leads } = readSnapshotBundle(cwd);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to refresh analytics',
          ga4,
          gsc,
          leads,
          fallback: true,
        },
        { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
      );
    } catch {
      return NextResponse.json(
        { success: false, error: 'Failed to load analytics' },
        { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
      );
    }
  }
}
