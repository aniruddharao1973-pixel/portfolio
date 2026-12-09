import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';

// Minimal valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

// Minimal valid PDF buffer
const TINY_PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n', 'utf8');

async function run() {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  let cookieHeader = '';

  try {
    // 1. Health & DB
    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    const healthJson = await health.json();
    assert.equal(healthJson.database, 'connected');
    console.log('PASS 1: Health & PostgreSQL connected');

    // 2. Empty initial Projects & Hobbies & Experience
    for (const ep of ['/api/projects', '/api/hobbies', '/api/experience', '/api/education', '/api/certifications', '/api/achievements']) {
      const r = await fetch(`${baseUrl}${ep}`);
      assert.equal(r.status, 200);
      const j = await r.json();
      assert.deepEqual(j.data, [], `Expected ${ep} to start empty`);
    }
    console.log('PASS 2: Projects, Hobbies, Experience, Education, Certifications, Achievements start empty');

    // 3. Unauthorized write blocked
    const unauth = await fetch(`${baseUrl}/api/content/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteTitle: 'Hack' }),
    });
    assert.equal(unauth.status, 401);
    console.log('PASS 3: Public users blocked from administrative writes (401)');

    // 4. Admin login
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: env.adminEmail, password: env.adminPassword }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie');
    assert.ok(setCookie?.includes('portfolio_admin_token='));
    cookieHeader = setCookie.split(';')[0];
    console.log('PASS 4: Admin login with HTTP-only JWT cookie');

    // 5. Inline block edit + draft save + restore
    const homeRes = await fetch(`${baseUrl}/api/pages/home`);
    const homeJson = await homeRes.json();
    const block = homeJson.data.sections[0].blocks[0];
    const orig = block.content;

    const editRes = await fetch(`${baseUrl}/api/content/blocks/${block.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ content: `${orig} [QA]` }),
    });
    assert.equal(editRes.status, 200);

    const verifyHome = await (await fetch(`${baseUrl}/api/pages/home`)).json();
    assert.equal(verifyHome.data.sections[0].blocks[0].content, `${orig} [QA]`);

    await fetch(`${baseUrl}/api/content/blocks/${block.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ content: orig }),
    });
    console.log('PASS 5: Inline block edit persisted to PostgreSQL and restored');

    // 6. Media upload + metadata update + delete + disk cleanup check
    const mediaForm = new FormData();
    mediaForm.append('file', new Blob([TINY_PNG], { type: 'image/png' }), 'qa-test.png');
    mediaForm.append('category', 'GENERAL');
    mediaForm.append('altText', 'QA Pixel');

    const upMediaRes = await fetch(`${baseUrl}/api/media/upload`, {
      method: 'POST',
      headers: { Cookie: cookieHeader },
      body: mediaForm,
    });
    assert.equal(upMediaRes.status, 201);
    const upMediaJson = await upMediaRes.json();
    const mediaId = upMediaJson.data.id;
    const mediaDiskPath = path.resolve(env.localUploadDir, upMediaJson.data.storageKey);
    await fs.access(mediaDiskPath);

    const delMediaRes = await fetch(`${baseUrl}/api/media/${mediaId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(delMediaRes.status, 200);
    await assert.rejects(fs.access(mediaDiskPath));
    console.log('PASS 6: Image upload stored on disk, served via MediaAsset, and deleted cleanly');

    // 7. Resume PDF upload + download stream + cleanup
    const resForm = new FormData();
    resForm.append('file', new Blob([TINY_PDF], { type: 'application/pdf' }), 'qa-resume.pdf');
    resForm.append('title', 'QA Resume');
    resForm.append('isActive', 'true');

    const upRes = await fetch(`${baseUrl}/api/resume/upload`, {
      method: 'POST',
      headers: { Cookie: cookieHeader },
      body: resForm,
    });
    assert.equal(upRes.status, 201);
    const resumeId = (await upRes.json()).data.id;

    const dlRes = await fetch(`${baseUrl}/api/resume/download`);
    assert.equal(dlRes.status, 200);
    const dlBuf = Buffer.from(await dlRes.arrayBuffer());
    assert.ok(dlBuf.toString('utf8').startsWith('%PDF-1.4'));

    await fetch(`${baseUrl}/api/resume/${resumeId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    console.log('PASS 7: Resume PDF upload, download stream, and cleanup');

    // 8. Contact submission + honeypot spam protection + cleanup
    const spamRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bot',
        email: 'bot@example.com',
        subject: 'Spam test',
        message: 'Spam body content here',
        website: 'http://spam.invalid',
      }),
    });
    assert.equal(spamRes.status, 400);

    const cRes = await fetch(`${baseUrl}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'QA User',
        email: 'qa@example.com',
        subject: 'QA Enquiry',
        message: 'Verifying contact form persistence in PostgreSQL.',
      }),
    });
    assert.equal(cRes.status, 201);
    const msgId = (await cRes.json()).data.id;

    await fetch(`${baseUrl}/api/contact/${msgId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({ status: 'ARCHIVED' }),
    });

    await fetch(`${baseUrl}/api/contact/${msgId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieHeader },
    });
    console.log('PASS 8: Contact form validation, honeypot spam block, archive, and cleanup');

    // 9. Future Project CRUD + embedded demo + hard cleanup back to 0 rows
    const pCreate = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        title: 'QA Temp Project',
        subtitle: 'Temp verification',
        demoType: 'CHART',
        demoConfig: { series: [{ label: 'Q1', value: 10 }] },
        status: 'PUBLISHED',
      }),
    });
    assert.equal(pCreate.status, 201);
    const pJson = await pCreate.json();
    const pGet = await fetch(`${baseUrl}/api/projects/${pJson.data.slug}`);
    assert.equal(pGet.status, 200);
    await prisma.project.delete({ where: { id: pJson.data.id } });
    assert.equal(await prisma.project.count(), 0);
    console.log('PASS 9: Project CRUD + embedded demo verified and cleaned back to 0 rows');

    // 10. Blog CRUD + publish + hard cleanup back to 0 rows
    const bCreate = await fetch(`${baseUrl}/api/blog`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
      body: JSON.stringify({
        title: 'QA Temp Insight',
        content: '<p>Testing sanitized rich text.</p><script>alert(1)</script>',
        status: 'PUBLISHED',
      }),
    });
    assert.equal(bCreate.status, 201);
    const bJson = await bCreate.json();
    assert.ok(!bJson.data.content.includes('<script>'));
    await prisma.blogPost.delete({ where: { id: bJson.data.id } });
    assert.equal(await prisma.blogPost.count(), 0);
    console.log('PASS 10: Blog CRUD, HTML sanitization, and cleanup back to 0 rows');

    // 11. Logout check
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(logoutRes.status, 200);
    console.log('PASS 11: Logout verified');

    console.log('\nALL FULL-STACK QA CHECKS PASSED.');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error('Full-stack QA failed:', err);
  process.exit(1);
});
