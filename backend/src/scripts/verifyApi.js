import assert from 'node:assert/strict';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

async function run() {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  let cookieHeader = '';

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.database, 'connected');
    console.log('PASS: GET /api/health -> 200 OK (database connected)');

    // 2. Projects initially empty
    const projRes = await fetch(`${baseUrl}/api/projects`);
    assert.equal(projRes.status, 200);
    const projJson = await projRes.json();
    assert.deepEqual(projJson.data, []);
    console.log('PASS: GET /api/projects -> 200 OK ([] empty)');

    // 3. Home page & blocks
    const homeRes = await fetch(`${baseUrl}/api/pages/home`);
    assert.equal(homeRes.status, 200);
    const homeJson = await homeRes.json();
    assert.ok(homeJson.data.sections.length >= 3);
    const firstBlock = homeJson.data.sections[0].blocks[0];
    assert.ok(firstBlock?.id);
    console.log(`PASS: GET /api/pages/home -> 200 OK (${homeJson.data.sections.length} sections)`);

    // 4. Unauthorized admin write blocked
    const unauthRes = await fetch(`${baseUrl}/api/content/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteTitle: 'Unauthorized Test' }),
    });
    assert.equal(unauthRes.status, 401);
    console.log('PASS: PUT /api/content/settings without auth -> 401 Unauthorized');

    // 5. Admin login
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: env.adminEmail,
        password: env.adminPassword,
      }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie');
    assert.ok(setCookie && setCookie.includes('portfolio_admin_token='));
    assert.ok(setCookie.toLowerCase().includes('httponly'));
    cookieHeader = setCookie.split(';')[0];
    console.log('PASS: POST /api/auth/login -> 200 OK + HTTP-only cookie');

    // 6. Auth /me
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(meRes.status, 200);
    const meJson = await meRes.json();
    assert.equal(meJson.data.email, env.adminEmail.toLowerCase());
    console.log('PASS: GET /api/auth/me -> 200 OK');

    // 7. Inline block update & restore
    const originalContent = firstBlock.content;
    const updatedContent = `${originalContent} [Verified]`;
    const updateBlockRes = await fetch(`${baseUrl}/api/content/blocks/${firstBlock.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ content: updatedContent }),
    });
    assert.equal(updateBlockRes.status, 200);

    const checkHomeRes = await fetch(`${baseUrl}/api/pages/home`);
    const checkHomeJson = await checkHomeRes.json();
    const updatedBlock = checkHomeJson.data.sections[0].blocks.find((b) => b.id === firstBlock.id);
    assert.equal(updatedBlock.content, updatedContent);

    // Restore original content
    const restoreRes = await fetch(`${baseUrl}/api/content/blocks/${firstBlock.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookieHeader,
      },
      body: JSON.stringify({ content: originalContent }),
    });
    assert.equal(restoreRes.status, 200);
    console.log('PASS: PUT /api/content/blocks/:id -> persisted & restored cleanly');

    // 8. Contact form create, admin list, and cleanup delete
    const contactRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'QA Verification',
        email: 'qa@example.com',
        subject: 'API Verification Check',
        message: 'Testing contact persistence and cleanup.',
      }),
    });
    assert.equal(contactRes.status, 201);
    const contactJson = await contactRes.json();
    const msgId = contactJson.data.id;

    const listContactRes = await fetch(`${baseUrl}/api/contact`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(listContactRes.status, 200);
    const listContactJson = await listContactRes.json();
    assert.ok(listContactJson.data.some((m) => m.id === msgId));

    const delContactRes = await fetch(`${baseUrl}/api/contact/${msgId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(delContactRes.status, 200);
    console.log('PASS: POST/GET/DELETE /api/contact -> persisted and cleaned up');

    // 9. Admin overview
    const overviewRes = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(overviewRes.status, 200);
    const overviewJson = await overviewRes.json();
    assert.equal(overviewJson.data.counts.projectsCount, 0);
    assert.equal(overviewJson.data.counts.skillsCount, 32);
    console.log('PASS: GET /api/admin/overview -> 200 OK (real counts verified)');

    // 10. GitHub unconfigured state
    const ghRes = await fetch(`${baseUrl}/api/github`);
    assert.equal(ghRes.status, 200);
    const ghJson = await ghRes.json();
    assert.equal(ghJson.data.configured, false);
    console.log('PASS: GET /api/github -> 200 OK ({ configured: false })');

    // 11. SEO routes
    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapText = await sitemapRes.text();
    assert.ok(sitemapText.includes('<urlset'));

    const robotsRes = await fetch(`${baseUrl}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    const robotsText = await robotsRes.text();
    assert.ok(robotsText.includes('Disallow: /admin'));
    console.log('PASS: GET /sitemap.xml & /robots.txt -> 200 OK');

    console.log('\nALL STAGE 1 API CHECKS PASSED.');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
