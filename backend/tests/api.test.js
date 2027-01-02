import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { AdminUser } from '../src/models/index.js';
import { sanitizeRequest } from '../src/middleware/sanitizeRequest.js';

let server;
let baseUrl;

before(async () => {
  await connectDB();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    server.closeIdleConnections?.();
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

describe('Security & Sanitization Unit Tests', () => {
  it('strips MongoDB operator keys ($) and dot-path keys recursively', () => {
    const req = {
      body: { email: 'test@example.com', $ne: '', nested: { 'role.admin': true, ok: 1 } },
      query: { $gt: '0', search: 'seo' },
      params: { $where: '1==1', slug: 'delhi' },
    };
    sanitizeRequest(req, {}, () => {});
    assert.equal('$ne' in req.body, false);
    assert.equal('role.admin' in req.body.nested, false);
    assert.equal(req.body.nested.ok, 1);
    assert.equal('$gt' in req.query, false);
    assert.equal(req.query.search, 'seo');
    assert.equal('$where' in req.params, false);
    assert.equal(req.params.slug, 'delhi');
  });
});

describe('Health & SEO Endpoints', () => {
  it('GET /api/health reports connected DB', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.db, 'connected');
  });

  it('GET /robots.txt disallows /admin and references sitemap', async () => {
    const res = await fetch(`${baseUrl}/robots.txt`);
    const text = await res.text();
    assert.equal(res.status, 200);
    assert.match(text, /Disallow:\s*\/admin/);
    assert.match(text, /Sitemap:.*\/sitemap\.xml/);
  });

  it('GET /sitemap.xml includes locations, legal pages, and service-location combos', async () => {
    const res = await fetch(`${baseUrl}/sitemap.xml`);
    const xml = await res.text();
    assert.equal(res.status, 200);
    assert.match(xml, /\/locations<\/loc>/);
    assert.match(xml, /\/privacy-policy<\/loc>/);
    assert.match(xml, /\/terms<\/loc>/);
    assert.match(xml, /\/locations\/[^<]+\/delhi<\/loc>/);
  });
});

describe('Public Content API', () => {
  it('returns public site settings with Locations link in navbar', async () => {
    const res = await fetch(`${baseUrl}/api/settings/public`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    const labels = (body.data?.navbar?.links || []).map((l) => l.label);
    assert.ok(labels.includes('Locations'), 'Navbar should include Locations');
  });

  it('returns published services and active locations (Delhi, Hyderabad, Mumbai)', async () => {
    const [svcRes, locRes] = await Promise.all([
      fetch(`${baseUrl}/api/services`),
      fetch(`${baseUrl}/api/locations`),
    ]);
    const svcBody = await svcRes.json();
    const locBody = await locRes.json();
    assert.equal(svcRes.status, 200);
    assert.ok(svcBody.data.length >= 1);
    assert.equal(locRes.status, 200);
    const slugs = locBody.data.map((l) => l.slug);
    assert.ok(slugs.includes('delhi'));
    assert.ok(slugs.includes('hyderabad'));
    assert.ok(slugs.includes('mumbai'));
  });

  it('returns 200 for locations CMS page and location-service override lookup', async () => {
    const [pageRes, comboRes] = await Promise.all([
      fetch(`${baseUrl}/api/pages/locations`),
      fetch(`${baseUrl}/api/location-service-pages/local-seo-google-business/hyderabad`),
    ]);
    const pageBody = await pageRes.json();
    const comboBody = await comboRes.json();
    assert.equal(pageRes.status, 200);
    assert.equal(pageBody.data.slug, 'locations');
    assert.equal(comboRes.status, 200);
    assert.equal(comboBody.success, true);
  });

  it('returns at least 5 blog FAQs', async () => {
    const res = await fetch(`${baseUrl}/api/faqs?page=blog`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.ok(body.data.length >= 5, `Expected >= 5 blog FAQs, got ${body.data.length}`);
  });

  it('safely handles regex metacharacters in post search (ReDoS guard)', async () => {
    const nasty = encodeURIComponent('([a-z]+)+$');
    const res = await fetch(`${baseUrl}/api/posts?search=${nasty}`);
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.data));
  });
});

describe('Lead Validation', () => {
  it('rejects invalid lead payload with 400', async () => {
    const res = await fetch(`${baseUrl}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'A', email: 'not-an-email', type: 'seo_audit' }),
    });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });
});

describe('Admin Authentication & Access Control', () => {
  it('blocks unauthenticated access to protected admin routes with 401', async () => {
    for (const path of ['/api/admin/leads', '/api/admin/dashboard', '/api/admin/locations', '/api/admin/auth/me']) {
      const res = await fetch(`${baseUrl}${path}`);
      assert.equal(res.status, 401, `Expected 401 for ${path}, got ${res.status}`);
    }
  });

  it('rejects invalid admin password with 401', async () => {
    const res = await fetch(`${baseUrl}/api/admin/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'nonexistent-test@seopro.local', password: 'wrong-password-123' }),
    });
    assert.equal(res.status, 401);
  });

  it('logs in, accesses protected route with session cookie, and logs out cleanly', async () => {
    const testEmail = `test-runner-${Date.now()}@seopro.local`;
    const testPassword = 'TempTestPassword!2026';
    const passwordHash = await bcrypt.hash(testPassword, 10);
    const tempAdmin = await AdminUser.create({
      name: 'Test Runner Admin',
      email: testEmail,
      passwordHash,
      role: 'editor',
      active: true,
    });

    try {
      const loginRes = await fetch(`${baseUrl}/api/admin/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, password: testPassword }),
      });
      assert.equal(loginRes.status, 200);
      const rawCookie = loginRes.headers.get('set-cookie');
      assert.ok(rawCookie, 'Expected auth cookie on login');
      const cookie = rawCookie.split(';')[0];

      const meRes = await fetch(`${baseUrl}/api/admin/auth/me`, {
        headers: { Cookie: cookie },
      });
      assert.equal(meRes.status, 200);

      const locRes = await fetch(`${baseUrl}/api/admin/locations`, {
        headers: { Cookie: cookie },
      });
      assert.equal(locRes.status, 200);

      // Change admin email: reject wrong password, then succeed with correct password
      const badEmailRes = await fetch(`${baseUrl}/api/admin/auth/change-email`, {
        method: 'POST',
        headers: { Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ newEmail: `updated-${Date.now()}@seopro.local`, currentPassword: 'wrong' }),
      });
      assert.equal(badEmailRes.status, 401);

      const newEmail = `updated-${Date.now()}@seopro.local`;
      const changeEmailRes = await fetch(`${baseUrl}/api/admin/auth/change-email`, {
        method: 'POST',
        headers: { Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ newEmail, currentPassword: testPassword }),
      });
      assert.equal(changeEmailRes.status, 200);
      const changeEmailBody = await changeEmailRes.json();
      assert.equal(changeEmailBody.data.email, newEmail);

      const logoutRes = await fetch(`${baseUrl}/api/admin/auth/logout`, {
        method: 'POST',
        headers: { Cookie: cookie },
      });
      assert.equal(logoutRes.status, 200);
    } finally {
      await AdminUser.findByIdAndDelete(tempAdmin._id);
    }
  });
});
