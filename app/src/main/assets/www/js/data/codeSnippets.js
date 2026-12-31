// Authentic 16 Programming Languages (+ Custom User File) & Sandbox Outputs for Live Code Editor
window.VibeCode = window.VibeCode || {};

window.VibeCode.Snippets = {
  javascript: {
    name: 'JavaScript', badge: 'JS', color: '#f7df1e', file: 'src/empire.js',
    lines: [
      '// VibeCode Empire — Core Engine',
      'const empire = { status: "SCALING", bugs: 0 };',
      'async function shipFeature(ticket) {',
      '  const code = await ai.generate(ticket.prompt);',
      '  if (!code.hasTests) return console.warn("Ship anyway!");',
      '  empire.lines += code.tokens * 42;',
      '  return { merged: true, branch: "main" };',
      '}',
      'export default function runSprint(devs) {',
      '  return devs.map(d => d.writeCode()).reduce((a, b) => a + b, 0);',
      '}'
    ],
    runOutput: [
      '$ node src/empire.js',
      '✓ Tests: 12 passed, 0 failed (38ms)',
      '→ { merged: true, branch: "main", status: "SCALING" }'
    ]
  },
  python: {
    name: 'Python', badge: 'PY', color: '#3776ab', file: 'ai/train_model.py',
    lines: [
      '# Ask your AI to make money -> print("money")',
      'import neural_core as nc',
      'class AIOverseer(nc.Agent):',
      '    def __init__(self, nodes: int = 1024):',
      '        self.nodes = nodes',
      '        self.hallucination = 0.02',
      '    def train_epoch(self, dataset):',
      '        loss = nc.backprop(dataset, lr=3e-4)',
      '        print(f"[INFO] Loss converged: {loss:.5f}")',
      '        return "money" * self.nodes'
    ],
    runOutput: [
      '$ python ai/train_model.py',
      '[INFO] Loss converged: 0.00042 (1024 nodes)',
      '→ Output: "money" x 1024 — Profit deployed!'
    ]
  },
  html: {
    name: 'HTML', badge: 'H5', color: '#e34f26', file: 'public/index.html',
    lines: [
      '<!-- Pixel UI 32-Bit Dashboard -->',
      '<section class="dev-dashboard" data-theme="neon">',
      '  <header class="hud-bar">',
      '    <h1>VibeCode Empire</h1>',
      '    <span class="badge">LIVE 60FPS</span>',
      '  </header>',
      '  <main class="grid-layout">',
      '    <canvas id="pixel-desk" width="320" height="104"></canvas>',
      '    <button onclick="writeCode()">WRITE_CODE()</button>',
      '  </main>',
      '</section>'
    ],
    runOutput: [
      '✓ HTML5 Validator: 0 errors, 100% semantic',
      '→ Rendered <section.dev-dashboard> @ 60FPS (LCP: 0.4s)'
    ]
  },
  css: {
    name: 'CSS', badge: 'C3', color: '#2965f1', file: 'styles/neon.css',
    lines: [
      '/* Cyberpunk Dark IDE Tokens */',
      ':root { --neon: #58a6ff; --matrix: #3fb950; }',
      '.code-terminal {',
      '  display: grid; grid-template-columns: 1fr 1fr;',
      '  background: linear-gradient(180deg, #0b0e14, #141b2d);',
      '  border: 2px solid var(--neon);',
      '  box-shadow: 0 0 24px rgba(88, 166, 255, 0.35);',
      '  image-rendering: pixelated;',
      '}'
    ],
    runOutput: [
      '$ lightningcss styles/neon.css --minify',
      '✓ Compiled neon.css (312B gzip) • Pixel grid locked!'
    ]
  },
  typescript: {
    name: 'TypeScript', badge: 'TS', color: '#3178c6', file: 'core/pipeline.ts',
    lines: [
      '// Strict Type-Safe Pull Request Engine',
      'interface PullRequest {',
      '  id: number; branch: string; approved: boolean;',
      '}',
      'type MergeResult<T> = { ok: true; coins: number; payload: T };',
      'export function mergeToMain(pr: PullRequest): MergeResult<string> {',
      '  if (!pr.approved) throw new Error("Needs LGTM from Senior!");',
      '  return { ok: true, coins: pr.id * 5, payload: "DEPLOYED" };',
      '}'
    ],
    runOutput: [
      '$ tsc --noEmit core/pipeline.ts',
      '✓ Found 0 type errors. Strict mode passed!',
      '→ { ok: true, coins: 25, payload: "DEPLOYED" }'
    ]
  },
  sql: {
    name: 'SQL', badge: 'DB', color: '#e38c00', file: 'db/analytics.sql',
    lines: [
      '-- Production Telemetry Query',
      'SELECT developer_rank, SUM(lines_written) AS total_loc,',
      '       COUNT(bugs_squashed) AS hero_score',
      'FROM sprint_deployments',
      'WHERE environment = \'PRODUCTION\' AND merged_friday = FALSE',
      'GROUP BY developer_rank',
      'HAVING SUM(lines_written) > 1000000',
      'ORDER BY total_loc DESC LIMIT 10;'
    ],
    runOutput: [
      'rank              | total_loc | hero_score',
      '------------------+-----------+-----------',
      'STAFF ENGINEER    | 4,820,000 | 142 (1.8ms)'
    ]
  },
  react: {
    name: 'React', badge: '⚛️', color: '#61dafb', file: 'src/App.jsx',
    lines: [
      '// Reactive Component Tree',
      'import { useState, useEffect } from "react";',
      'export function VibeDashboard({ sprint }) {',
      '  const [lines, setLines] = useState(0);',
      '  useEffect(() => { document.title = `LOC: ${lines}`; }, [lines]);',
      '  return (',
      '    <button onClick={() => setLines(l => l + 100)}>',
      '      Ship Sprint v{sprint}.0',
      '    </button>',
      '  );',
      '}'
    ],
    runOutput: [
      '$ vite build src/App.jsx',
      '✓ Hydration clean • 0 unnecessary re-renders!'
    ]
  },
  nodejs: {
    name: 'Node.js', badge: 'ND', color: '#68a063', file: 'server/cluster.js',
    lines: [
      '// Non-blocking Event Loop Worker',
      'const cluster = require("node:cluster");',
      'const os = require("node:os");',
      'if (cluster.isPrimary) {',
      '  const cpus = os.cpus().length;',
      '  for (let i = 0; i < cpus; i++) cluster.fork();',
      '  console.log(`Cluster online with ${cpus} workers`);',
      '}'
    ],
    runOutput: [
      '$ node server/cluster.js',
      '→ Cluster online with 16 workers • Throughput: 92K req/s'
    ]
  },
  express: {
    name: 'Express', badge: 'EX', color: '#9ca3af', file: 'api/router.js',
    lines: [
      '// REST API Microservice Gateway',
      'const app = require("express")();',
      'app.use(express.json());',
      'app.post("/api/v1/deploy", (req, res) => {',
      '  if (req.body.day === "Friday") return res.status(403).json({ err: "NO!" });',
      '  res.json({ status: "SHIPPED", uptime: "99.99%" });',
      '});',
      'app.listen(8080, () => console.log("API listening on :8080"));'
    ],
    runOutput: [
      '$ curl -X POST :8080/api/v1/deploy',
      'HTTP/1.1 200 OK → {"status":"SHIPPED","uptime":"99.99%"}'
    ]
  },
  swift: {
    name: 'Swift', badge: 'SW', color: '#f05138', file: 'ios/RoadmapView.swift',
    lines: [
      '// Native iOS SwiftUI View',
      'import SwiftUI',
      'struct RoadmapView: View {',
      '    @State private var integrity: Double = 0.66',
      '    var body: some View {',
      '        VStack { Text("v2.0 Major Update").font(.headline) }',
      '            .padding()',
      '    }',
      '}'
    ],
    runOutput: [
      '$ swift build -c release',
      '✓ Build complete (1.1s) • 120Hz ProMotion ready!'
    ]
  },
  cpp: {
    name: 'C++', badge: 'C+', color: '#00599c', file: 'engine/render.cpp',
    lines: [
      '// High-Frequency 60FPS Frame Engine',
      '#include <iostream>',
      'struct QuantumBuffer { int qubits = 4096; double gain = 9.9; };',
      'int main() {',
      '    QuantumBuffer buf;',
      '    std::cout << "Compiled FPS: " << buf.qubits * 60 << std::endl;',
      '    return 0;',
      '}'
    ],
    runOutput: [
      '$ g++ -O3 engine/render.cpp && ./a.out',
      '→ Compiled FPS: 245760 • 0 memory leaks (valgrind OK)'
    ]
  },
  csharp: {
    name: 'C#', badge: 'C#', color: '#9b4f96', file: 'game/BossController.cs',
    lines: [
      '// Unity / .NET Production Incident Manager',
      'public class IncidentBoss : MonoBehaviour {',
      '    public int Health = 100;',
      '    public void ApplyHotfix(int power) {',
      '        Health = Mathf.Max(0, Health - power);',
      '        if (Health == 0) Debug.Log("PRODUCTION SAVED!");',
      '    }',
      '}'
    ],
    runOutput: [
      '$ dotnet run --configuration Release',
      '→ [Unity] PRODUCTION SAVED! IncidentBoss HP = 0'
    ]
  },
  java: {
    name: 'Java', badge: 'JV', color: '#ed8b00', file: 'enterprise/Factory.java',
    lines: [
      '// Enterprise Abstract Singleton Factory Bean',
      'public class RevenueServiceFactoryImpl {',
      '    public static long computeEnterpriseBonus(int devs) {',
      '        return (long) devs * 1024L * 42L;',
      '    }',
      '    public static void main(String[] args) {',
      '        System.out.println("JVM Warmed Up: " + computeEnterpriseBonus(12));',
      '    }',
      '}'
    ],
    runOutput: [
      '$ javac Factory.java && java RevenueServiceFactoryImpl',
      '→ JVM Warmed Up: 516096 (GC pause: 0.4ms)'
    ]
  },
  gamedev: {
    name: 'Mobile Game Dev', badge: '🎮', color: '#a855f7', file: 'game/pixel_loop.js',
    lines: [
      '// 32-Bit Pixel Art Canvas Loop',
      'function renderSprite(ctx, bot, dt) {',
      '  bot.y = 40 + Math.sin(bot.t * 3.2) * 4;',
      '  ctx.imageSmoothingEnabled = false;',
      '  ctx.fillStyle = "#38bdf8";',
      '  ctx.fillRect(bot.x, bot.y, 28, 22);',
      '  return "60 FPS LOCKED";',
      '}'
    ],
    runOutput: [
      '✓ Sprite batching: 1 draw call • Frame time: 2.1ms',
      '→ "60 FPS LOCKED" — Zero GC stutters!'
    ]
  },
  learnai: {
    name: 'Learn AI', badge: '🧠', color: '#22d3ee', file: 'ml/transformer.py',
    lines: [
      '# Self-Attention Matrix Scaling',
      'def scaled_dot_product(Q, K, V):',
      '    scores = matmul(Q, K.T) / sqrt(d_k)',
      '    weights = softmax(scores)',
      '    return matmul(weights, V)',
      '# Model accuracy reached 99.98% — initiating Overseer mode'
    ],
    runOutput: [
      '$ python ml/transformer.py --fp16',
      '✓ Attention converged • Val Acc: 99.98% • Tokens/s: 14,200'
    ]
  },
  vibecoding: {
    name: 'Vibe Coding', badge: '✨', color: '#e06c5c', file: 'vibe/prompt.vibe',
    lines: [
      '// VibeCoding Protocol v2026.9',
      'PROMPT: "Build a billion-dollar SaaS with 0 bugs and neon UI"',
      'AI_AGENT: Generating 42 files in 1.4 seconds...',
      'CHECK: Hallucination risk = 12% | Coffee level = CRITICAL',
      'RESULT: print("money") -> $999,999,999/sec deployed to main!'
    ],
    runOutput: [
      '$ vibe deploy --prod --no-friday',
      '✨ 42 files compiled • 0 errors • Coffee refilled!'
    ]
  },
  custom: {
    name: 'Custom JS', badge: '📝', color: '#3fb950', file: 'custom/sandbox.js',
    lines: [
      '// Paste real JS via ✏️ and press ▶ Run to execute!',
      'const devs = [12, 24, 42];',
      'const total = devs.reduce((a, b) => a + b, 0);',
      'console.log("Sprint LOC:", total * 100);',
      'console.log("Status: READY TO SHIP!");'
    ],
    runOutput: [
      '$ node custom/sandbox.js',
      '✓ Custom code executed cleanly!'
    ]
  }
};

// Multi-file packs per language (rotates on ▶ Run or ↻ Next File)
window.VibeCode.ExtraFiles = {
  javascript: [
    {
      file: 'api/rateLimiter.js',
      lines: [
        '// Sliding-Window Edge Rate Limiter',
        'const hits = new Map();',
        'export function allowRequest(ip, limit = 100) {',
        '  const count = (hits.get(ip) || 0) + 1;',
        '  hits.set(ip, count);',
        '  return count <= limit;',
        '}'
      ],
      runOutput: ['$ node api/rateLimiter.js', '✓ 100/100 requests allowed • DDoS blocked at 0.2ms']
    },
    {
      file: 'workers/edgeCache.js',
      lines: [
        '// Zero-Cold-Start Cloudflare Worker Cache',
        'export default {',
        '  async fetch(req, env) {',
        '    const hit = await caches.default.match(req);',
        '    if (hit) return hit;',
        '    return new Response("Edge 200 OK", { headers: { "Cache-Control": "max-age=60" } });',
        '  }',
        '};'
      ],
      runOutput: ['$ wrangler dev workers/edgeCache.js', '✓ Cache HIT ratio: 99.7% across 300+ PoPs']
    }
  ],
  python: [
    {
      file: 'rag/vector_search.py',
      lines: [
        '# Cosine Similarity Vector Retrieval',
        'import math',
        'def cosine_sim(a, b):',
        '    dot = sum(x * y for x, y in zip(a, b))',
        '    norm = math.sqrt(sum(x*x for x in a)) * math.sqrt(sum(y*y for y in b))',
        '    return round(dot / max(norm, 1e-9), 4)'
      ],
      runOutput: ['$ python rag/vector_search.py', '→ Top-1 match score: 0.9842 (3.1ms)']
    },
    {
      file: 'agents/auto_fixer.py',
      lines: [
        '# Autonomous PR Patch Agent',
        'async def resolve_ticket(issue: dict) -> str:',
        '    diff = await llm.plan_patch(issue["trace"])',
        '    if verify_tests(diff):',
        '        return f"Merged fix for #{issue[\'id\']}"',
        '    return "Escalated to Tech Lead"'
      ],
      runOutput: ['$ python agents/auto_fixer.py', '✓ Merged fix for #404 • 0 regressions!']
    }
  ],
  typescript: [
    {
      file: 'core/eventBus.ts',
      lines: [
        '// Strongly-Typed Pub/Sub Event Bus',
        'type Handler<T> = (payload: T) => void;',
        'export class EventBus<M extends Record<string, unknown>> {',
        '  private map = new Map<keyof M, Set<Handler<any>>>();',
        '  emit<K extends keyof M>(event: K, data: M[K]): void {',
        '    this.map.get(event)?.forEach(fn => fn(data));',
        '  }',
        '}'
      ],
      runOutput: ['$ tsc --strict core/eventBus.ts', '✓ Strict generics verified • 0 errors!']
    }
  ],
  react: [
    {
      file: 'hooks/useDebounce.jsx',
      lines: [
        '// Smooth Debounced Search Hook',
        'import { useState, useEffect } from "react";',
        'export function useDebounce(value, ms = 250) {',
        '  const [debounced, setDebounced] = useState(value);',
        '  useEffect(() => {',
        '    const id = setTimeout(() => setDebounced(value), ms);',
        '    return () => clearTimeout(id);',
        '  }, [value, ms]);',
        '  return debounced;',
        '}'
      ],
      runOutput: ['$ vitest hooks/useDebounce.jsx', '✓ 5/5 hook lifecycle tests passed!']
    }
  ],
  sql: [
    {
      file: 'db/cohort_retention.sql',
      lines: [
        '-- 7-Day Active Player Cohort Query',
        'WITH active_devs AS (',
        '  SELECT user_id, MIN(play_date) AS first_day',
        '  FROM telemetry_events GROUP BY user_id',
        ')',
        'SELECT first_day, COUNT(*) AS cohort_size',
        'FROM active_devs ORDER BY first_day DESC LIMIT 7;'
      ],
      runOutput: ['✓ Query plan: Index Only Scan (0.9ms) • D7 Retention: 68.4%']
    }
  ],
  nodejs: [
    {
      file: 'server/stream_zip.js',
      lines: [
        '// Zero-Copy Gzip Pipeline Stream',
        'const { pipeline } = require("node:stream/promises");',
        'const zlib = require("node:zlib");',
        'async function compressLog(src, dst) {',
        '  await pipeline(src, zlib.createGzip(), dst);',
        '  console.log("Compressed 1.2GB -> 94MB cleanly!");',
        '}'
      ],
      runOutput: ['$ node server/stream_zip.js', '→ Compressed 1.2GB -> 94MB (RSS: 28MB)']
    }
  ],
  express: [
    {
      file: 'api/healthCheck.js',
      lines: [
        '// Production Readiness & Liveness Probe',
        'app.get("/healthz", async (req, res) => {',
        '  const dbOk = await pool.ping();',
        '  res.status(dbOk ? 200 : 503).json({',
        '    ok: dbOk, uptime: process.uptime()',
        '  });',
        '});'
      ],
      runOutput: ['$ curl :8080/healthz', 'HTTP/1.1 200 OK → {"ok":true,"uptime":86400}']
    }
  ],
  html: [
    {
      file: 'public/pwa_card.html',
      lines: [
        '<!-- Accessible Semantic KPI Card -->',
        '<article class="kpi-card" aria-live="polite">',
        '  <h2>Active Production Users</h2>',
        '  <output id="dauCount">1,284,000</output>',
        '  <p class="sla-ok">99.99% Uptime SLA</p>',
        '</article>'
      ],
      runOutput: ['✓ Lighthouse Accessibility: 100/100 • Zero ARIA warnings']
    }
  ],
  css: [
    {
      file: 'styles/glass_hud.css',
      lines: [
        '/* Mobile-First Zero-Zoom Game HUD */',
        '.hud-chip {',
        '  display: inline-flex; align-items: center;',
        '  font-variant-numeric: tabular-nums;',
        '  touch-action: manipulation;',
        '  border: 1px solid rgba(88, 166, 255, 0.4);',
        '}'
      ],
      runOutput: ['✓ Stylelint: 0 warnings • Mobile CLS: 0.000']
    }
  ],
  swift: [
    {
      file: 'ios/HapticEngine.swift',
      lines: [
        '// Crisp Mechanical Keycap Haptics',
        'import UIKit',
        'final class HapticEngine {',
        '    private let gen = UIImpactFeedbackGenerator(style: .light)',
        '    func tap() { gen.impactOccurred(intensity: 0.85) }',
        '}'
      ],
      runOutput: ['$ swift test HapticEngineTests', '✓ Taptic feedback latency: < 4ms']
    }
  ],
  cpp: [
    {
      file: 'engine/ring_buffer.cpp',
      lines: [
        '// Lock-Free Telemetry Ring Buffer',
        'template <typename T, size_t N>',
        'struct RingBuffer {',
        '    T data[N]; size_t head = 0;',
        '    void push(const T& v) { data[head++ % N] = v; }',
        '};'
      ],
      runOutput: ['$ g++ -O3 -std=c++20 ring_buffer.cpp', '✓ 0 allocations • 420M ops/sec']
    }
  ],
  csharp: [
    {
      file: 'game/SaveVault.cs',
      lines: [
        '// Async Atomic Save Writer',
        'public static async Task SaveAsync(string json) {',
        '    var tmp = "save.tmp";',
        '    await File.WriteAllTextAsync(tmp, json);',
        '    File.Move(tmp, "save.json", overwrite: true);',
        '}'
      ],
      runOutput: ['$ dotnet test SaveVaultTests', '✓ Atomic write verified • 0 corrupt saves!']
    }
  ],
  java: [
    {
      file: 'enterprise/RateGuard.java',
      lines: [
        '// Thread-Safe Virtual Thread Executor',
        'try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {',
        '    exec.submit(() -> deployMicroservice("billing-v4"));',
        '    System.out.println("10,000 virtual threads ready!");',
        '}'
      ],
      runOutput: ['$ java --enable-preview RateGuard.java', '→ 10,000 virtual threads ready! (Heap: 18MB)']
    }
  ],
  gamedev: [
    {
      file: 'game/juice_shake.js',
      lines: [
        '// Micro Camera Shake + Crit Spark',
        'export function screenShake(cam, intensity = 6) {',
        '  cam.ox = (Math.random() - 0.5) * intensity;',
        '  cam.oy = (Math.random() - 0.5) * intensity;',
        '  return cam;',
        '}'
      ],
      runOutput: ['✓ Game Feel Juice: +100% Crit satisfaction @ 60fps']
    }
  ],
  learnai: [
    {
      file: 'ml/kv_cache.py',
      lines: [
        '# Transformer KV-Cache Token Decoding',
        'def append_kv(cache, k_new, v_new):',
        '    k = concat([cache["k"], k_new], axis=-2)',
        '    v = concat([cache["v"], v_new], axis=-2)',
        '    return {"k": k, "v": v}'
      ],
      runOutput: ['$ python ml/kv_cache.py', '✓ Decode speedup: 4.2x • 185 tok/s']
    }
  ],
  vibecoding: [
    {
      file: 'vibe/autopilot.vibe',
      lines: [
        '// Aria Autonomous Engineering Loop',
        'INTENT: "Refactor legacy spaghetti & keep SLA 99.99%"',
        'AGENTS: [HoverBot, Aria, CodeBot] -> SYNCED',
        'VERIFY: check-code.ps1 => ALL CHECKS PASSED',
        'DEPLOY: Cloudflare Pages -> LIVE in 14s!'
      ],
      runOutput: ['$ vibe ship --auto', '✨ Deployed globally • Zero downtime!']
    }
  ]
};
