// VibeSystems Recursive 4-Pillar Generators (Compute / Scale / Logic / Data)
// Inspired by VibeCoding Idle: T2 produces T1, T3 produces T2, T4 produces T3!
window.VibeCode = window.VibeCode || {};

window.VibeCode.VibeSystemsData = (function () {
  const PILLARS = [
    {
      id: 'compute', tag: '</COMPUTE>', color: '#58a6ff',
      roleVi: 'Sinh Lines of Code mỗi giây (T2 đẻ T1, T3 đẻ T2, T4 đẻ T3)',
      roleEn: 'Generates Lines/sec (T2 builds T1, T3 builds T2, T4 builds T3)',
      tiers: [
        { id: 'c1', tier: 1, name: 'Single-Core CPU',        baseCost: 500,    growth: 1.25, output: 12,  unit: 'Lines/s' },
        { id: 'c2', tier: 2, name: 'On-Premise Server Rack', baseCost: 15000,  growth: 1.32, output: 0.25, unit: 'T1/s' },
        { id: 'c3', tier: 3, name: 'Hyperscale Data Center', baseCost: 4e5,    growth: 1.38, output: 0.2,  unit: 'T2/s' },
        { id: 'c4', tier: 4, name: 'AI Accelerator Grid',    baseCost: 1.5e7,  growth: 1.45, output: 0.15, unit: 'T3/s' }
      ]
    },
    {
      id: 'scale', tag: '</SCALE>', color: '#e06c5c',
      roleVi: 'Khuếch đại sức mạnh mỗi lần Tap (đệ quy T4 → T1)',
      roleEn: 'Amplifies Tap Power recursively (T4 → T1)',
      tiers: [
        { id: 's1', tier: 1, name: 'A Single PC',         baseCost: 800,    growth: 1.28, output: 8,    unit: '+Tap' },
        { id: 's2', tier: 2, name: 'A Public Website',    baseCost: 25000,  growth: 1.34, output: 0.22, unit: 'T1/s' },
        { id: 's3', tier: 3, name: 'Global User Base',    baseCost: 9e5,    growth: 1.40, output: 0.18, unit: 'T2/s' },
        { id: 's4', tier: 4, name: 'Internet of Things',  baseCost: 3.5e7,  growth: 1.46, output: 0.14, unit: 'T3/s' }
      ]
    },
    {
      id: 'logic', tag: '</LOGIC>', color: '#a371f7',
      roleVi: 'Tự động sinh Commits (₡) mỗi giây (đệ quy T4 → T1)',
      roleEn: 'Auto-generates Commits (₡)/sec recursively (T4 → T1)',
      tiers: [
        { id: 'l1', tier: 1, name: 'Simple Script',               baseCost: 2500,   growth: 1.30, output: 0.4,  unit: '₡/s' },
        { id: 'l2', tier: 2, name: 'Monolithic Application',      baseCost: 80000,  growth: 1.36, output: 0.2,  unit: 'T1/s' },
        { id: 'l3', tier: 3, name: 'Microservice Architecture',   baseCost: 3e6,    growth: 1.42, output: 0.16, unit: 'T2/s' },
        { id: 'l4', tier: 4, name: 'Foundational Neural Network', baseCost: 1.2e8,  growth: 1.48, output: 0.12, unit: 'T3/s' }
      ]
    },
    {
      id: 'data', tag: '</DATA>', color: '#3fb950',
      roleVi: 'Nhân hệ số lợi nhuận toàn Đế Chế (đệ quy T4 → T1)',
      roleEn: 'Global Empire Multiplier recursively (T4 → T1)',
      tiers: [
        { id: 'd1', tier: 1, name: 'Text Files',                    baseCost: 5000,   growth: 1.35, output: 0.06, unit: '+6% All' },
        { id: 'd2', tier: 2, name: 'SQL Database',                  baseCost: 2e5,    growth: 1.40, output: 0.18, unit: 'T1/s' },
        { id: 'd3', tier: 3, name: 'Data Lake',                     baseCost: 8e6,    growth: 1.45, output: 0.14, unit: 'T2/s' },
        { id: 'd4', tier: 4, name: 'Unstructured Training Corpora', baseCost: 4e8,    growth: 1.50, output: 0.10, unit: 'T3/s' }
      ]
    }
  ];

  return { PILLARS };
})();
