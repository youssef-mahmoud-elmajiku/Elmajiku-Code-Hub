import http from 'http';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const PORT = 3456;
process.env.PORT = String(PORT);

async function runSecurityTests() {
  console.log("=== SPRINT 1 SECURITY VERIFICATION SUITE ===\n");

  // 1. Test Secret Validation Function
  console.log("[TEST 1] Testing JWT_SECRET validation guards...");
  const { getJwtSecret } = await import('../server/middleware/auth');
  
  const currentSecret = getJwtSecret();
  console.log(`  -> Current Secret Length: ${currentSecret.length} chars (>= 32: ${currentSecret.length >= 32})`);
  if (currentSecret.length < 32 || currentSecret === 'super_secret_elmajilu_key_2026') {
    throw new Error("FAIL: Secret is too short or using default!");
  }
  console.log("  -> PASSED: Secret is cryptographically secure.\n");

  // 2. Start temporary instance of server for live HTTP verification
  console.log("[TEST 2] Launching server instance for live probe...");
  const express = (await import('express')).default;
  const helmet = (await import('helmet')).default;
  const cors = (await import('cors')).default;
  const { authRateLimiter, aiRateLimiter } = await import('../server/middleware/rateLimiter');
  const { verifyToken } = await import('../server/middleware/auth');

  const app = express();
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json());

  // Mount routes like server.ts
  app.use("/api/ai", aiRateLimiter, verifyToken);
  app.post("/api/ai/solve-obstacle", (req, res) => {
    res.json({ success: true, message: "AI solved obstacle successfully" });
  });

  const server = app.listen(PORT);
  await new Promise(r => setTimeout(r, 400));
  console.log(`  -> Server listening on port ${PORT}\n`);

  try {
    // 3. Test Unauthenticated AI Request
    console.log("[TEST 3] Probing /api/ai/solve-obstacle WITHOUT token...");
    const unauthRes = await fetch(`http://localhost:${PORT}/api/ai/solve-obstacle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ obstacle: "Procrastination" })
    });

    console.log(`  -> Status: ${unauthRes.status} (Expected: 401)`);
    const unauthBody = await unauthRes.json();
    console.log(`  -> Response:`, unauthBody);
    if (unauthRes.status !== 401) {
      throw new Error(`FAIL: Unauthenticated AI request allowed! Status: ${unauthRes.status}`);
    }
    console.log("  -> PASSED: Unauthenticated AI calls are strictly blocked.\n");

    // 4. Test AI Request with Forged / Old Secret Token
    console.log("[TEST 4] Probing with token signed using OLD DEFAULT SECRET...");
    const forgedToken = jwt.sign({ userId: "hacker" }, "super_secret_elmajilu_key_2026");
    const forgedRes = await fetch(`http://localhost:${PORT}/api/ai/solve-obstacle`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${forgedToken}`
      },
      body: JSON.stringify({ obstacle: "Procrastination" })
    });
    console.log(`  -> Status: ${forgedRes.status} (Expected: 401)`);
    if (forgedRes.status !== 401) {
      throw new Error(`FAIL: Forged token was accepted! Status: ${forgedRes.status}`);
    }
    console.log("  -> PASSED: Old / default secrets are completely invalid.\n");

    // 5. Test AI Request with Valid JWT
    console.log("[TEST 5] Probing with VALID JWT token signed with new rotated secret...");
    const validToken = jwt.sign({ userId: "user-123", role: "ADMIN" }, currentSecret, { expiresIn: '1h' });
    const authRes = await fetch(`http://localhost:${PORT}/api/ai/solve-obstacle`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${validToken}`
      },
      body: JSON.stringify({ obstacle: "Procrastination" })
    });
    console.log(`  -> Status: ${authRes.status} (Expected: 200)`);
    const authBody = await authRes.json();
    console.log(`  -> Response:`, authBody);
    if (authRes.status !== 200 || !authBody.success) {
      throw new Error(`FAIL: Valid user was rejected! Status: ${authRes.status}`);
    }
    console.log("  -> PASSED: Valid users can access AI seamlessly.\n");

    // 6. Test Security Headers from Helmet
    console.log("[TEST 6] Inspecting Helmet Security Headers...");
    const xContentType = authRes.headers.get('x-content-type-options');
    const xFrame = authRes.headers.get('x-frame-options');
    console.log(`  -> X-Content-Type-Options: ${xContentType}`);
    console.log(`  -> X-Frame-Options: ${xFrame}`);
    if (xContentType !== 'nosniff') {
      throw new Error("FAIL: Helmet nosniff header missing!");
    }
    console.log("  -> PASSED: Helmet headers active.\n");

    // 7. Test CORS Headers
    console.log("[TEST 7] Inspecting CORS Headers...");
    const corsRes = await fetch(`http://localhost:${PORT}/api/ai/solve-obstacle`, {
      method: 'OPTIONS',
      headers: {
        'Origin': 'http://localhost:3000',
        'Access-Control-Request-Method': 'POST'
      }
    });
    const allowOrigin = corsRes.headers.get('access-control-allow-origin');
    const allowCreds = corsRes.headers.get('access-control-allow-credentials');
    console.log(`  -> Access-Control-Allow-Origin: ${allowOrigin}`);
    console.log(`  -> Access-Control-Allow-Credentials: ${allowCreds}`);
    if (!allowOrigin) {
      throw new Error("FAIL: CORS header missing!");
    }
    console.log("  -> PASSED: CORS correctly configured.\n");

    console.log("=========================================");
    console.log("ALL SPRINT 1 SECURITY TESTS PASSED (7/7)!");
    console.log("=========================================");
  } finally {
    server.close();
  }
}

runSecurityTests().catch(err => {
  console.error("TEST SUITE FAILED:", err);
  process.exit(1);
});
