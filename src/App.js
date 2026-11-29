import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2, ChevronRight, ChevronDown, Search, Eye,
  XCircle, Info, ShieldCheck, Settings,
  Pause, Play, ArrowDown, ArrowLeft, MoreHorizontal, RotateCw,
  Wrench, ExternalLink, Globe2, Layers,
  Check, Plus, Copy, Bell, Key, Hash,
  Activity, BookOpen, Grid, Pin, MessageSquare,
  Bot, Heart, Zap, Clock, VolumeX,
  Users, Lock, FileText, Trash2, UserPlus, Mail, Smartphone,
  Menu, X
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, ResponsiveContainer,
  CartesianGrid, Tooltip, BarChart, Bar, ReferenceArea, ReferenceLine,
  ComposedChart
} from 'recharts';

/* ═══════════════════════════════════════════════════════════════
   SEVERITY MODEL — weighted, not binary
   ─────────────────────────────────────────────────────────────── */

const SEVERITY = { ok: 0, minor: 1, major: 2, crit: 3 };

const deriveStatus = (sub) => {
  const scores = Object.values(sub).map(s => SEVERITY[s] ?? 0);
  const max = Math.max(...scores);
  const minorCount = scores.filter(s => s === 1).length;
  if (max >= 3) return 'critical';
  if (max >= 2 || minorCount >= 3) return 'attention';
  return 'healthy';
};

/* ═══════════════════════════════════════════════════════════════
   THE RUN — central object the cockpit revolves around
   ─────────────────────────────────────────────────────────────── */

const THE_RUN = {
  id: 'code-gen-7b/pretrain-v3',
  model: 'code-gen-7b',
  run: 'pretrain-v3',
  step: 8412,
  totalSteps: 50000,
  eta: '3d 11h',
  throughputPerGpu: 2285,
  gpuCount: 1024,
  expectedRanks: 1024,
  liveRanks: 1023,
  loss: 0.150,
  evalLoss: 0.317,
  gradNorm: 0.84,
  learningRate: 1.8e-4,
  config: '7B · bf16 · FSDP × 1024 × A100',
  startedAgo: '6d 12h',
  hoursSinceLastIncident: 8.2,
  owner: 'training-team',
  state: 'active',
  subSignals: { gradNorm: 'ok', lossSpikes: 'ok', throughput: 'ok', evalGap: 'major' }
};

/* ═══════════════════════════════════════════════════════════════
   MOCK DATA
   ─────────────────────────────────────────────────────────────── */

const activeRuns = [
  {
    id: 'code-gen-7b/pretrain-v3', model: 'code-gen-7b', run: 'pretrain-v3',
    step: 8412, totalSteps: 50000, eta: '3d 11h',
    throughputPerGpu: 2285, gpuCount: 1024, loss: 0.150,
    config: '7B · bf16 · FSDP × 1024 × A100', startedAgo: '6d 12h', owner: 'you',
    state: 'active', workspaceId: 'ml-research',
    subSignals: { gradNorm: 'ok', lossSpikes: 'ok', throughput: 'ok', evalGap: 'major' },
    sparkline: Array.from({ length: 24 }, (_, i) => 0.34 - i * 0.008 + Math.sin(i * 0.5) * 0.012),
  },
  {
    id: 'retrieval-encoder/ablation-4', model: 'retrieval-encoder', run: 'ablation-4',
    step: 14200, totalSteps: 20000, eta: '11h',
    throughputPerGpu: 4100, gpuCount: 4, loss: 0.087,
    config: '440M · bf16 · DDP × 4 × H100', startedAgo: '2d 3h', owner: 'you',
    state: 'active', workspaceId: 'ml-research',
    subSignals: { gradNorm: 'minor', lossSpikes: 'ok', throughput: 'ok', evalGap: 'ok' },
    sparkline: Array.from({ length: 24 }, (_, i) => 0.21 - i * 0.005 + Math.sin(i * 0.7) * 0.006),
  },
  {
    id: 'vision-base-3b/sft-r2', model: 'vision-base-3b', run: 'sft-r2',
    step: 2840, totalSteps: 8000, eta: '2d 14h',
    throughputPerGpu: 1820, gpuCount: 16, loss: 0.412,
    config: '3B · fp16 · ZeRO-3 × 16', startedAgo: '18h', owner: 'm. chen',
    state: 'active', workspaceId: 'ml-research',
    subSignals: { gradNorm: 'ok', lossSpikes: 'ok', throughput: 'ok', evalGap: 'ok' },
    sparkline: Array.from({ length: 24 }, (_, i) => 0.78 - i * 0.014 + Math.sin(i * 0.4) * 0.018),
  },
  {
    id: 'serving-distill-1b/online-v9', model: 'serving-distill-1b', run: 'online-v9',
    step: 22150, totalSteps: 30000, eta: '14h',
    throughputPerGpu: 3200, gpuCount: 8, loss: 0.064,
    config: '1B · bf16 · DDP × 8 × H100', startedAgo: '4d 1h', owner: 'serving-team',
    state: 'active', workspaceId: 'ml-prod',
    subSignals: { gradNorm: 'ok', lossSpikes: 'ok', throughput: 'minor', evalGap: 'ok' },
    sparkline: Array.from({ length: 24 }, (_, i) => 0.16 - i * 0.004 + Math.sin(i * 0.3) * 0.005),
  },
];

const workspaces = [
  {
    id: 'ml-research',
    name: 'ml-research',
    team: 'training-team',
    avatar: 'A',
    gradient: 'linear-gradient(135deg, var(--brand-500), var(--brand-700))',
    role: 'admin'
  },
];

// Derive runs-per-workspace from activeRuns (single source of truth)
const runsByWorkspace = (wsId) => activeRuns.filter(r => r.workspaceId === wsId);
const historicalByWorkspace = (wsId) =>
  // For demo: split historical roughly across first two workspaces
  wsId === 'ml-research' ? historicalRuns.filter((_, i) => i % 2 === 0)
  : wsId === 'ml-prod' ? historicalRuns.filter((_, i) => i % 2 === 1)
  : [];

// Derive run status for fleet view from sub-signals
const deriveRunStatus = (run) => {
  const order = { crit: 3, major: 2, minor: 1, ok: 0 };
  const max = Math.max(...Object.values(run.subSignals).map(s => order[s] || 0));
  if (max >= 3) return 'critical';
  if (max >= 2) return 'attention';
  if (max >= 1) return 'minor';
  return 'healthy';
};

const historicalRuns = [
  { id: 'vision-base-3b/sft-r1', state: 'failed', step: 3200, totalSteps: 8000, finalLoss: null,
    config: '3B · fp16 · ZeRO-3 × 16', startedAgo: '8h ago', duration: '4h 12m', owner: 'm. chen',
    failureReason: 'NaN loss at step 3,200' },
  { id: 'code-gen-7b/pretrain-v2', state: 'completed', step: 50000, totalSteps: 50000, finalLoss: 0.142,
    config: '7B · bf16 · FSDP × 8 × A100', startedAgo: '12d ago', duration: '6d 4h', owner: 'you',
    failureReason: null },
  { id: 'retrieval-encoder/ablation-3', state: 'completed', step: 20000, totalSteps: 20000, finalLoss: 0.094,
    config: '440M · bf16 · DDP × 4 × H100', startedAgo: '5d ago', duration: '2d 8h', owner: 'you',
    failureReason: null },
  { id: 'retrieval-encoder/ablation-2', state: 'cancelled', step: 8400, totalSteps: 20000, finalLoss: 0.131,
    config: '440M · bf16 · DDP × 4 × H100', startedAgo: '8d ago', duration: '1d 2h', owner: 'you',
    failureReason: 'Cancelled by owner — wrong dataset' },
  { id: 'code-gen-7b/pretrain-v1', state: 'failed', step: 12400, totalSteps: 50000, finalLoss: null,
    config: '7B · bf16 · FSDP × 8 × A100', startedAgo: '20d ago', duration: '2d 18h', owner: 'you',
    failureReason: 'Node failure on rank 3' },
  { id: 'vision-base-1b/sft-r4', state: 'completed', step: 6000, totalSteps: 6000, finalLoss: 0.388,
    config: '1B · fp16 · DDP × 8 · A100', startedAgo: '14d ago', duration: '14h', owner: 'm. chen',
    failureReason: null },
  { id: 'retrieval-encoder/ablation-1', state: 'completed', step: 20000, totalSteps: 20000, finalLoss: 0.156,
    config: '440M · bf16 · DDP × 4 × H100', startedAgo: '11d ago', duration: '2d 6h', owner: 'k. patel',
    failureReason: null },
  { id: 'vision-base-3b/sft-r0', state: 'failed', step: 480, totalSteps: 8000, finalLoss: null,
    config: '3B · fp16 · ZeRO-3 × 16', startedAgo: '15d ago', duration: '52m', owner: 'm. chen',
    failureReason: 'OOM during eval' },
  { id: 'code-gen-3b/baseline', state: 'completed', step: 30000, totalSteps: 30000, finalLoss: 0.198,
    config: '3B · bf16 · FSDP × 8 · A100', startedAgo: '22d ago', duration: '4d 1h', owner: 'k. patel',
    failureReason: null },
];

/* ═══════════════════════════════════════════════════════════════
   FUSED TIMELINE DATA — ML + system metrics on shared step axis
   ─────────────────────────────────────────────────────────────── */

const fusedTimeline = Array.from({ length: 84 }, (_, i) => {
  const step = (i + 1) * 100;
  const wallClock = new Date(Date.now() - (84 - i) * 1.8 * 60 * 60 * 1000).toISOString();

  const lossBase = 0.9 * Math.exp(-step / 3500) + 0.15;
  const divergenceStart = 4000;
  const divergence = step > divergenceStart
    ? Math.pow((step - divergenceStart) / 4400, 1.4) * 0.12
    : 0;

  const gpuTempBase = 67 + Math.sin(i / 8) * 1.5;
  const gpuTempDrift = step > 4500 ? Math.min(8, (step - 4500) / 500) : 0;
  const dataloaderStallBase = step > 7800 ? Math.min(3.2, (step - 7800) / 200) : 0.4 + Math.random() * 0.3;
  const nvlinkErrors = step > 6700 && step < 7000 ? Math.floor(Math.random() * 12) : 0;

  const throughputBase = 2300 - dataloaderStallBase * 60 - (nvlinkErrors > 0 ? 150 : 0);
  const gradNormBase = 0.84 + (nvlinkErrors > 0 ? 0.3 : 0) + (Math.random() - 0.5) * 0.08;

  return {
    step,
    wallClock,
    loss: lossBase + (Math.random() - 0.5) * 0.008,
    evalLoss: lossBase + 0.055 + divergence + (Math.random() - 0.5) * 0.012,
    gradNorm: gradNormBase,
    gpuTemp: gpuTempBase + gpuTempDrift + (Math.random() - 0.5) * 0.4,
    dataloaderStallMs: dataloaderStallBase * 1000,
    nvlinkErrors,
    throughputTokSec: throughputBase + (Math.random() - 0.5) * 30,
    liveRanks: nvlinkErrors > 4 ? 1023 : 1024,
  };
});

const trainingSteps = fusedTimeline.map(p => ({ step: p.step, loss: p.loss, evalLoss: p.evalLoss }));

const phaseTimingHistory = Array.from({ length: 100 }, (_, i) => {
  const step = 8313 + i;
  const dataDrift = i > 70 ? Math.pow((i - 70) / 30, 1.5) * 4 : 0;
  return {
    step,
    data: 8 + dataDrift + (Math.random() - 0.5) * 0.7,
    forward: 28 + (Math.random() - 0.5) * 1.4,
    backward: 46 + (Math.random() - 0.5) * 1.6,
    optimizer: 3 + (Math.random() - 0.5) * 0.3,
  };
});

const vitalSigns = {
  loss: {
    label: 'Loss', current: 0.150, unit: '', trend24h: -0.012, trendDir: 'up', severity: 'ok',
    spark: fusedTimeline.slice(-30).map(p => ({ x: p.step, y: p.loss })),
    detail: 'last 30 steps · 24h Δ −0.012',
  },
  gradNorm: {
    label: 'Grad norm', current: 0.84, unit: '', trend24h: 0.02, trendDir: 'neutral', severity: 'ok',
    spark: fusedTimeline.slice(-30).map(p => ({ x: p.step, y: p.gradNorm })),
    detail: 'σ = 0.12 · 24h Δ +0.02',
  },
  evalGap: {
    label: 'Eval/train gap', current: 0.167, unit: '', trend24h: 0.041, trendDir: 'down', severity: 'major',
    spark: Array.from({ length: 30 }, (_, i) => ({ x: i, y: 0.126 + (i / 29) * 0.041 + (Math.sin(i * 0.6) * 0.004) })),
    detail: 'widening since step 4k · 24h Δ +0.041',
  },
  throughput: {
    label: 'Throughput', current: 2285, unit: 'tok/s/GPU', trend24h: -32, trendDir: 'down', severity: 'minor',
    spark: fusedTimeline.slice(-30).map(p => ({ x: p.step, y: p.throughputTokSec })),
    detail: '24h Δ −1.4% · MFU 64%',
  },
  liveRanks: {
    label: 'Live ranks', current: '1023/1024', unit: '', trend24h: -1, trendDir: 'down', severity: 'minor',
    spark: fusedTimeline.slice(-30).map(p => ({ x: p.step, y: p.liveRanks })),
    detail: 'rank 47 disconnected 12s ago',
  },
};

const anomalyFeed = [
  { id: 'a-12', step: 8400, ts: '2m ago', severity: 'info',
    title: 'Checkpoint saved',
    detail: 's3://models/code-gen-7b/step-8400 · 412GB · 4m23s' },
  { id: 'a-11', step: 8388, ts: '14m ago', severity: 'minor',
    title: 'Rank 47 disconnected for 12s',
    detail: 'Rejoined at step 8389 · NVLink retry succeeded' },
  { id: 'a-10', step: 8200, ts: '1h ago', severity: 'minor',
    title: 'Dataloader stall detected',
    detail: 'Stall ms climbing since step 7,800 · investigate I/O' },
  { id: 'a-9', step: 7900, ts: '2h ago', severity: 'major',
    title: 'Eval/train gap exceeded threshold',
    detail: 'Gap 0.167 vs threshold 0.10 · widening since step 4,000' },
  { id: 'a-8', step: 6800, ts: '8h ago', severity: 'minor',
    title: 'NVLink errors on rack 3',
    detail: '11 errors over 200 steps · auto-recovered · see journal entry from j. park' },
  { id: 'a-7', step: 6000, ts: '12h ago', severity: 'info',
    title: 'Checkpoint saved',
    detail: 's3://models/code-gen-7b/step-6000 · 412GB · 4m18s' },
  { id: 'a-6', step: 5200, ts: '18h ago', severity: 'minor',
    title: 'GPU temp drifting up on rack 7',
    detail: 'Mean +6°C since step 4,500 · within thresholds' },
  { id: 'a-5', step: 4000, ts: '1d ago', severity: 'info',
    title: 'Data mix v3.2 phase started',
    detail: 'Annealing phase begins · LR decay activated' },
];

const teamMembers = {
  'priya.k':  { name: 'Priya K.',   role: 'on-call',   gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)', initials: 'PK' },
  'j.park':   { name: 'Jin Park',   role: 'infra',     gradient: 'linear-gradient(135deg, #06b6d4, #0e7490)', initials: 'JP' },
  's.lin':    { name: 'Sarah Lin',  role: 'research',  gradient: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', initials: 'SL' },
  'm.chen':   { name: 'Mei Chen',   role: 'research',  gradient: 'linear-gradient(135deg, #ec4899, #be185d)', initials: 'MC' },
  'k.patel':  { name: 'Kiran P.',   role: 'infra',     gradient: 'linear-gradient(135deg, #10b981, #047857)', initials: 'KP' },
  'system':   { name: 'Model Pulse', role: 'auto',      gradient: 'linear-gradient(135deg, #3f3f46, #18181b)', initials: 'MP' },
};

const journalEntries = [
  { id: 'j-pin-1', pinned: true, type: 'human', author: 'priya.k', step: 0, ts: '6d 12h ago',
    title: 'Run context · pinned',
    body: 'This run uses dataset mix v3.2 (50% code / 30% web / 20% instruct). LR ramp starts step 1k, peaks step 4k, cosine decay to step 50k. Annealing phase begins step 4k — eval/train gap is expected to widen during annealing. On-call rotation: Priya (Mon-Wed), Jin (Thu-Fri), Sarah (weekends).',
    reactions: { '👀': 4, '📌': 3 },
    replies: [] },
  { id: 'j-pin-2', pinned: true, type: 'human', author: 'j.park', step: 6800, ts: '8h ago',
    title: 'Known issue · NVLink errors on rack 3',
    body: 'Rack 3 has been throwing intermittent NVLink errors since step 6,800. Auto-recovery is working (12s outages, no data loss). DC ops aware, scheduled fix during next maintenance window. Suppress alerts for these unless rate exceeds 20/hour.',
    reactions: { '🙏': 6, '👍': 2 },
    replies: [] },
  { id: 'j-12', pinned: false, type: 'auto', author: 'system', step: 8400, ts: '2m ago',
    title: 'Checkpoint 8,400 saved',
    body: 's3://models/code-gen-7b/step-8400 · 412GB · 4m23s',
    reactions: {},
    replies: [] },
  { id: 'j-11', pinned: false, type: 'human', author: 'priya.k', step: 8388, ts: '14m ago',
    title: 'Rank 47 disconnect — investigated',
    body: 'Saw the 12s blip on rank 47. Same rack as the NVLink issue Jin flagged. Auto-rejoined cleanly, training continued without intervention. No action needed. Logging here so the next shift sees it.',
    reactions: { '👍': 2 },
    replies: [
      { id: 'r1', author: 'j.park', ts: '8m ago', body: 'Confirmed, this is the same rack 3 issue. Maintenance window is Thursday 02:00 UTC.' },
    ]},
  { id: 'j-10', pinned: false, type: 'auto', author: 'system', step: 8200, ts: '1h ago',
    title: 'Dataloader stall climbing',
    body: 'Stall ms drifted +47% over last 30 steps (0.4ms → 3.2ms). I/O contention suspected.',
    reactions: {},
    replies: [
      { id: 'r2', author: 'k.patel', ts: '52m ago', body: 'Looking — checkpoint write may be blocking the dataloader queue. Will increase prefetch depth.' },
    ]},
  { id: 'j-9', pinned: false, type: 'human', author: 's.lin', step: 7900, ts: '2h ago',
    title: 'Eval/train gap update',
    body: 'Gap is now 0.167 (alert fired at 0.10). This is expected during annealing — the model is overfitting to the training mix as LR decays. We discussed this in the run plan; not rolling back. Will reassess at step 12k when annealing midpoint hits.',
    reactions: { '👍': 4, '🧠': 2 },
    replies: [
      { id: 'r3', author: 'priya.k', ts: '1h 50m ago', body: 'Got it. Silenced the eval-gap alert until step 12k with this entry as the reason.' },
    ]},
  { id: 'j-8', pinned: false, type: 'auto', author: 'system', step: 6800, ts: '8h ago',
    title: 'NVLink errors on rack 3 (11 over 200 steps)',
    body: 'Auto-recovered. 12s training pause during retry. No NaN gradients detected. Linked to pinned entry from j.park · 8h ago.',
    reactions: {},
    replies: [] },
  { id: 'j-7', pinned: false, type: 'human', author: 'm.chen', step: 5200, ts: '18h ago',
    title: 'GPU temp on rack 7 — keeping an eye',
    body: 'Mean GPU temp on rack 7 has crept up +6°C since step 4,500. Within thresholds (max 78°C, threshold 85°C) but worth watching. DC reports HVAC is fine. If temp keeps climbing, we may want to throttle the rack.',
    reactions: { '👀': 3 },
    replies: [] },
  { id: 'j-6', pinned: false, type: 'human', author: 's.lin', step: 4000, ts: '1d ago',
    title: 'Annealing phase started',
    body: 'Switched to data mix v3.2 annealing schedule per run plan. LR decay activated. Eval gap will widen — this is expected. See pinned context for the full plan.',
    reactions: { '✅': 5 },
    replies: [] },
];

const RANK_COUNT = 1024;
const TIME_BUCKETS = 60;

const generateRankHeatmap = (metric) => {
  const data = [];
  for (let r = 0; r < RANK_COUNT; r++) {
    const row = [];
    for (let t = 0; t < TIME_BUCKETS; t++) {
      let value;
      if (metric === 'gradNorm') {
        let base = 0.84 + (Math.random() - 0.5) * 0.08;
        if (r === 47) base += 0.4 + Math.random() * 0.2;
        if (r === 412 && t > 30) base += 0.15 * ((t - 30) / 30);
        value = base;
      } else if (metric === 'loss') {
        let base = 0.150 + (Math.random() - 0.5) * 0.005;
        if (r === 47) base += 0.02;
        value = base;
      } else if (metric === 'gpuTemp') {
        let base = 67 + (Math.random() - 0.5) * 1.2;
        if (r >= 384 && r < 512) base += 4 + (t / TIME_BUCKETS) * 3;
        if (r === 412 && t > 30) base += 6 * ((t - 30) / 30);
        value = base;
      } else {
        let base = 2285 + (Math.random() - 0.5) * 60;
        if (r === 47) base -= 80;
        value = base;
      }
      row.push(value);
    }
    data.push(row);
  }
  return data;
};

const rankSummary = (heatmap, metric) => {
  const summary = heatmap.map((row, r) => ({
    rank: r,
    mean: row.reduce((s, v) => s + v, 0) / row.length,
    last: row[row.length - 1],
    series: row,
  }));
  const allMean = summary.reduce((s, x) => s + x.mean, 0) / summary.length;
  const allStd = Math.sqrt(summary.reduce((s, x) => s + (x.mean - allMean) ** 2, 0) / summary.length);
  return summary.map(x => {
    const z = allStd > 0 ? (x.mean - allMean) / allStd : 0;
    return { ...x, z, anomalous: Math.abs(z) > 2.5 };
  });
};

// Compute "% of cluster currently flagged" timeline.
// For each time bucket, count ranks whose value is >2σ off the bucket-wide mean.
const clusterFlaggedTimeline = (heatmap, metric) => {
  const result = [];
  for (let t = 0; t < TIME_BUCKETS; t++) {
    const colVals = heatmap.map(row => row[t]);
    const mean = colVals.reduce((s, v) => s + v, 0) / colVals.length;
    const std = Math.sqrt(colVals.reduce((s, v) => s + (v - mean) ** 2, 0) / colVals.length);
    let flagged = 0;
    for (const v of colVals) {
      const z = std > 0 ? (v - mean) / std : 0;
      // For throughput, low values are bad
      if (metric === 'throughput' ? z < -2 : Math.abs(z) > 2) flagged++;
    }
    result.push({
      bucket: t,
      step: t * 100, // 6000 steps / 60 buckets
      flaggedPct: (flagged / RANK_COUNT) * 100,
      flaggedCount: flagged,
    });
  }
  return result;
};

const alertDefinitions = [
  { id: 'ad-1', name: 'Loss spike', target: 'loss', type: 'baseline-relative',
    rule: 'loss > 5σ from EMA(10k)', severity: 'critical',
    routes: ['research-oncall', 'pagerduty'], perRank: false,
    silenced: false, silencedUntil: null, silenceReason: null },
  { id: 'ad-2', name: 'Eval/train gap widening', target: 'evalLoss - loss', type: 'baseline-relative',
    rule: 'gap > 3σ from rolling mean', severity: 'warning',
    routes: ['research-oncall'], perRank: false,
    silenced: true, silencedUntil: 'step 12,000',
    silenceReason: 'Expected during annealing — see Sarah\'s journal entry j-9',
    silencedBy: 'priya.k' },
  { id: 'ad-3', name: 'Gradient norm elevated', target: 'gradNorm', type: 'baseline-relative',
    rule: 'grad_norm > 3σ from EMA(1k)', severity: 'warning',
    routes: ['research-oncall'], perRank: true,
    silenced: false, silencedUntil: null, silenceReason: null },
  { id: 'ad-4', name: 'Per-rank loss anomaly', target: 'loss', type: 'baseline-relative',
    rule: 'rank_loss z-score > 2.5 vs cluster', severity: 'critical',
    routes: ['infra-oncall', 'research-oncall'], perRank: true,
    silenced: false, silencedUntil: null, silenceReason: null },
  { id: 'ad-5', name: 'Throughput regression', target: 'throughput', type: 'baseline-relative',
    rule: 'throughput < 90% of trailing 1h mean', severity: 'warning',
    routes: ['infra-oncall'], perRank: false,
    silenced: false, silencedUntil: null, silenceReason: null },
  { id: 'ad-6', name: 'NVLink errors', target: 'nvlink_errors', type: 'absolute',
    rule: 'errors > 20/hour', severity: 'critical',
    routes: ['infra-oncall', 'pagerduty'], perRank: true,
    silenced: true, silencedUntil: 'Thu 02:00 UTC',
    silenceReason: 'Rack 3 NVLink fix scheduled — see Jin\'s pinned entry',
    silencedBy: 'j.park' },
  { id: 'ad-7', name: 'Live rank count drop', target: 'liveRanks', type: 'absolute',
    rule: 'live_ranks < expected_ranks for > 60s', severity: 'critical',
    routes: ['infra-oncall', 'pagerduty'], perRank: false,
    silenced: false, silencedUntil: null, silenceReason: null },
];

const maintenanceWindows = [
  { id: 'mw-1', label: 'Annealing transition', startStep: 4000, endStep: 4200,
    suppressed: ['eval/train gap', 'grad norm'], note: 'Expected metric anomalies during phase change.' },
  { id: 'mw-2', label: 'NVLink rack 3 fix', startStep: 9200, endStep: 9400, scheduled: true,
    suppressed: ['NVLink errors', 'rank disconnects'], note: 'Scheduled DC maintenance · Thu 02:00 UTC.' },
];

const alertStream = [
  { id: 1, severity: 'warning', run: 'retrieval-encoder/ablation-4', step: 14100,
    message: 'Gradient norm elevated', detail: 'Last 80 steps avg 2.1, baseline 0.9. Possible instability.',
    timestamp: '14m ago', resolution: 'Reduce learning rate or enable gradient clipping',
    actions: [{ id: 'reduce-lr', label: 'Reduce LR by 50%', icon: 'wrench' }, { id: 'investigate', label: 'Open run', icon: 'external' }] },
  { id: 2, severity: 'info', run: 'code-gen-7b/pretrain-v3', step: 8000,
    message: 'Checkpoint saved', detail: 'Checkpoint saved to s3://models/code-gen-7b/step-8000',
    timestamp: '42m ago', resolution: null, actions: [] },
  { id: 3, severity: 'critical', run: 'vision-base-3b/sft-r1', step: 3200,
    message: 'NaN loss detected', detail: 'Training crashed at step 3200. Run terminated. Last healthy checkpoint: step 3100.',
    timestamp: '6h ago', resolution: 'Restart from checkpoint step-3100 with lower LR',
    actions: [{ id: 'restart', label: 'Restart from checkpoint', icon: 'rotate' }, { id: 'investigate', label: 'Open run', icon: 'external' }] },
  { id: 4, severity: 'warning', run: 'code-gen-7b/pretrain-v3', step: 7600,
    message: 'Throughput regression', detail: 'Tokens/sec dropped 8% sustained for 30 min. Node health check passed.',
    timestamp: '8h ago', resolution: 'Investigate data pipeline — possible I/O contention',
    actions: [{ id: 'investigate', label: 'Open run', icon: 'external' }] },
  { id: 5, severity: 'info', run: 'vision-base-3b/sft-r2', step: 0,
    message: 'Run started', detail: 'Training run initialized on 16 × H100, distributed ZeRO-3',
    timestamp: '18h ago', resolution: null, actions: [] },
];

const initialLogs = [
  { id: 'l-init-7', ts: '14:32:15.234', level: 'error', rank: 0, run: 'retrieval-encoder', msg: 'Gradient norm 2.14 exceeded threshold 1.5 — reducing LR to 1.2e-4' },
  { id: 'l-init-6', ts: '14:32:14.891', level: 'warn',  rank: 0, run: 'retrieval-encoder', msg: 'Feature distribution drift detected: embeddings KL=0.89 vs. epoch baseline' },
  { id: 'l-init-5', ts: '14:32:12.456', level: 'info',  rank: 2, run: 'code-gen-7b',       msg: 'Forward pass completed: batch=64, seq_len=2048, time=28.1ms' },
  { id: 'l-init-4', ts: '14:32:10.123', level: 'info',  rank: 0, run: 'code-gen-7b',       msg: 'Checkpoint health check passed (shard consistency verified)' },
  { id: 'l-init-3', ts: '14:32:08.789', level: 'warn',  rank: 5, run: 'code-gen-7b',       msg: 'GPU 5 utilization 76% (expected ≥85%). Possible straggler.' },
  { id: 'l-init-2', ts: '14:32:05.456', level: 'info',  rank: 0, run: 'vision-base-3b',    msg: 'Learning rate scheduled to 3.6e-4 (cosine schedule, step 2840)' },
  { id: 'l-init-1', ts: '14:32:02.123', level: 'info',  rank: 3, run: 'code-gen-7b',       msg: 'Backward pass completed: gradient reduction 46.2ms, all-reduce 3.1ms' },
  { id: 'l-init-0', ts: '14:31:58.891', level: 'info',  rank: 0, run: 'code-gen-7b',       msg: 'DataLoader prefetch queue: 4/4 batches buffered' },
];

const logTemplates = [
  { level: 'info', run: 'code-gen-7b',       msg: () => `Forward pass completed: batch=64, seq_len=2048, time=${(27 + Math.random() * 2).toFixed(1)}ms` },
  { level: 'info', run: 'code-gen-7b',       msg: () => `Backward pass completed: gradient reduction ${(45 + Math.random() * 2).toFixed(1)}ms, all-reduce ${(2.8 + Math.random() * 0.6).toFixed(1)}ms` },
  { level: 'info', run: 'retrieval-encoder', msg: () => `Step ${14200 + Math.floor(Math.random() * 50)}: loss=${(0.085 + Math.random() * 0.01).toFixed(4)}, lr=1.2e-4` },
  { level: 'warn', run: 'code-gen-7b',       msg: () => `GPU ${Math.floor(Math.random() * 8)} utilization ${(72 + Math.random() * 8).toFixed(0)}% (expected ≥85%). Possible straggler.` },
  { level: 'info', run: 'vision-base-3b',    msg: () => `DataLoader prefetch queue: ${Math.floor(Math.random() * 5)}/4 batches buffered` },
  { level: 'info', run: 'code-gen-7b',       msg: () => `All-reduce sync barrier completed in ${(2.9 + Math.random() * 0.4).toFixed(2)}ms` },
  { level: 'warn', run: 'retrieval-encoder', msg: () => `Gradient norm ${(1.9 + Math.random() * 0.3).toFixed(2)} approaching threshold 1.5` },
  { level: 'info', run: 'vision-base-3b',    msg: () => `Step ${2840 + Math.floor(Math.random() * 30)}: loss=${(0.41 + Math.random() * 0.02).toFixed(4)}` },
];

const RANKS = [0, 1, 2, 3, 4, 5, 6, 7];

const generateLogLine = () => {
  const tpl = logTemplates[Math.floor(Math.random() * logTemplates.length)];
  const now = new Date();
  const ts = `${String(now.getUTCHours()).padStart(2, '0')}:${String(now.getUTCMinutes()).padStart(2, '0')}:${String(now.getUTCSeconds()).padStart(2, '0')}.${String(now.getUTCMilliseconds()).padStart(3, '0')}`;
  return {
    id: `l-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    ts,
    level: tpl.level,
    rank: RANKS[Math.floor(Math.random() * RANKS.length)],
    run: tpl.run,
    msg: tpl.msg(),
  };
};

const klHistory = {
  token_distribution:    Array.from({ length: 24 }, () => 0.10 + Math.random() * 0.05),
  sequence_length:       Array.from({ length: 24 }, () => 0.30 + Math.random() * 0.08),
  batch_class_balance:   Array.from({ length: 24 }, (_, i) => 0.32 + (i / 23) * 0.55 + Math.random() * 0.06),
  attention_mask_density:Array.from({ length: 24 }, () => 0.04 + Math.random() * 0.02),
  vocab_coverage:        Array.from({ length: 24 }, () => 0.16 + Math.random() * 0.04),
  gradient_magnitude:    Array.from({ length: 24 }, (_, i) => i < 18 ? 0.4 + Math.random() * 0.1 : 0.4 + ((i - 17) / 6) * 0.85),
};

const dataIntegrityFeatures = [
  { name: 'token_distribution',     domain: 'input',    kl: 0.12, psi: 0.08, js: 0.06, status: 'ok',       sampleCount: 2_450_000, note: 'Within baseline for current epoch.' },
  { name: 'sequence_length',         domain: 'input',    kl: 0.34, psi: 0.22, js: 0.18, status: 'ok',       sampleCount: 2_450_000, note: 'Mild shift — expected after new shard.' },
  { name: 'batch_class_balance',     domain: 'input',    kl: 0.89, psi: 0.71, js: 0.54, status: 'warning',  sampleCount: 2_450_000, note: 'Class 3 underrepresented this window. Check sampler weights.' },
  { name: 'attention_mask_density',  domain: 'input',    kl: 0.05, psi: 0.03, js: 0.02, status: 'ok',       sampleCount: 2_450_000, note: 'Stable.' },
  { name: 'vocab_coverage',          domain: 'input',    kl: 0.18, psi: 0.14, js: 0.11, status: 'ok',       sampleCount: 2_450_000, note: 'Stable.' },
  { name: 'gradient_magnitude',      domain: 'training', kl: 1.24, psi: 0.98, js: 0.76, status: 'critical', sampleCount: 85_000,    note: 'Matches scheduled LR ramp at step 8,000 — confirm expected.' },
];

const incidentData = Array.from({ length: 24 }, (_, i) => {
  const bellCurve = Math.exp(-Math.pow((i - 14) / 5, 2));
  return {
    hour: `${i.toString().padStart(2, '0')}:00`,
    critical: Math.max(0, Math.round(bellCurve * 1.2 + (Math.random() - 0.3) * 0.6)),
    warning:  Math.max(0, Math.round(bellCurve * 2.5 + Math.random() * 1.2)),
    info:     Math.max(0, Math.round(1.5 + Math.cos(i / 4) * 1.2 + Math.random())),
  };
});

const designTokens = `
  @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');

  :root {
    --surface-base: #09090b;
    --surface-raised: #0f0f11;
    --surface-overlay: #15151a;
    --surface-hover: #1c1c22;
    --surface-active: #25252d;
    --border-subtle: #1e1e24;
    --border-default: #27272f;
    --border-strong: #34343e;
    --text-primary: #f4f4f5;
    --text-secondary: #a1a1aa;
    --text-tertiary: #71717a;
    --text-disabled: #52525b;
    --brand-300: #c4b5fd;
    --brand-500: #8b5cf6;
    --brand-600: #7c3aed;
    --brand-700: #6d28d9;
    --status-ok: #10b981;
    --status-warn: #f59e0b;
    --status-crit: #ef4444;
    --status-info: #3b82f6;
    --data-1: #8b5cf6;
    --data-2: #06b6d4;
    --data-3: #f59e0b;
    --data-4: #ec4899;
    --data-5: #10b981;
    --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
    --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px;
    --radius-sm: 6px; --radius-md: 8px; --radius-lg: 12px; --radius-xl: 16px;
    --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
    --dur-fast: 120ms; --dur-base: 200ms;
    --font-display: 'Geist', -apple-system, sans-serif;
    --font-ui: 'Inter', -apple-system, sans-serif;
    --font-mono: 'JetBrains Mono', ui-monospace, monospace;
    --focus-ring: 0 0 0 2px var(--surface-base), 0 0 0 4px var(--brand-500);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body, .mp-root {
    background: var(--surface-base);
    color: var(--text-primary);
    font-family: var(--font-ui);
    font-feature-settings: 'cv11', 'ss01';
    -webkit-font-smoothing: antialiased;
    line-height: 1.5;
    min-height: 100vh;
  }
  *:focus { outline: none; }
  *:focus-visible { box-shadow: var(--focus-ring); border-radius: var(--radius-sm); }
  .mp-app { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
  .mp-sidebar {
    background: var(--surface-raised);
    border-right: 1px solid var(--border-default);
    padding: var(--space-5) var(--space-3);
    position: sticky; top: 0; height: 100vh;
    overflow-y: auto;
    display: flex; flex-direction: column;
  }
  .mp-brand {
    padding: 0 var(--space-3) var(--space-5);
    margin-bottom: var(--space-3);
    border-bottom: 1px solid var(--border-subtle);
  }
  .mp-brand-name {
    font-family: var(--font-display);
    font-size: 20px; font-weight: 600; line-height: 1;
    letter-spacing: -0.03em;
    color: var(--text-primary);
  }
  .mp-brand-dot {
    display: inline-block;
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--brand-500);
    margin-left: 2px;
    vertical-align: 0.2em;
  }
  .mp-brand-meta {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.1em;
    margin-top: 6px;
    text-transform: uppercase;
  }
  .mp-workspace {
    margin: 0 0 var(--space-4);
    padding: var(--space-3);
    background: var(--surface-overlay);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    cursor: pointer;
    display: flex; align-items: center; gap: var(--space-3);
    transition: border-color var(--dur-base) var(--ease-out);
    width: 100%;
  }
  .mp-workspace:hover { border-color: var(--border-strong); }
  .mp-workspace-static { cursor: default; }
  .mp-workspace-static:hover { border-color: var(--border-default); }
  .mp-workspace-avatar {
    width: 28px; height: 28px;
    border-radius: var(--radius-sm);
    background: linear-gradient(135deg, var(--brand-500), var(--brand-700));
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-mono);
    font-size: 12px; font-weight: 700;
    color: white; flex-shrink: 0;
  }
  .mp-workspace-text { display: flex; flex-direction: column; flex: 1; min-width: 0; }
  .mp-workspace-name {
    font-size: 12px; font-weight: 600;
    color: var(--text-primary);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    text-align: left;
  }
  .mp-workspace-team {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    text-align: left;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .mp-nav { display: flex; flex-direction: column; gap: 1px; }
  .mp-nav-item {
    display: flex; align-items: center; gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    font-size: 13px; font-weight: 500;
    color: var(--text-secondary);
    border-radius: var(--radius-sm);
    cursor: pointer;
    border: none; background: transparent;
    width: 100%; text-align: left;
    font-family: var(--font-ui);
    position: relative;
    transition: all var(--dur-base) var(--ease-out);
  }
  .mp-nav-item:hover { background: var(--surface-hover); color: var(--text-primary); }
  .mp-nav-item.active { background: var(--surface-hover); color: var(--text-primary); }
  .mp-nav-item.active::before {
    content: ''; position: absolute;
    left: -11px; top: 50%; transform: translateY(-50%);
    width: 2px; height: 16px;
    background: var(--brand-500);
    border-radius: 0 2px 2px 0;
  }
  .mp-nav-item.disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .mp-nav-item.disabled:hover { background: transparent; color: var(--text-secondary); }
  .mp-nav-icon { width: 14px; height: 14px; color: var(--text-tertiary); flex-shrink: 0; }
  .mp-nav-item.active .mp-nav-icon { color: var(--text-primary); }

  /* Fleet page */
  .mp-fleet-list { display: flex; flex-direction: column; gap: 1px; background: var(--border-subtle); }
  .mp-fleet-row {
    display: grid;
    grid-template-columns: 12px 1.4fr 1fr 1fr 1fr auto 14px;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-5);
    background: var(--surface-base);
    cursor: pointer;
    transition: background var(--dur-fast) var(--ease-out);
  }
  .mp-fleet-row:hover { background: var(--surface-hover); }
  .mp-fleet-row.focused { background: rgba(99,102,241,0.05); }
  .mp-fleet-row.focused:hover { background: rgba(99,102,241,0.08); }
  .mp-fleet-status {
    width: 10px; height: 10px; border-radius: 50%;
  }
  .mp-fleet-status.healthy { background: var(--status-ok); }
  .mp-fleet-status.minor { background: var(--status-warn); }
  .mp-fleet-status.attention { background: var(--status-warn); animation: pulse-soft 2s ease-in-out infinite; }
  .mp-fleet-status.critical { background: var(--status-crit); animation: pulse-soft 1s ease-in-out infinite; }
  .mp-fleet-name-block { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .mp-fleet-run-id {
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    display: flex; align-items: center; gap: 8px;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .mp-fleet-run-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
  .mp-fleet-focus-pill {
    flex-shrink: 0;
    font-size: 9px;
    padding: 2px 6px;
    background: var(--brand-500);
    color: white;
    border-radius: 4px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 600;
  }
  .mp-fleet-config {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .mp-fleet-progress { display: flex; flex-direction: column; gap: 4px; }
  .mp-fleet-progress-text {
    font-family: var(--font-mono);
    font-size: 11px;
    display: flex; align-items: baseline; gap: 4px;
  }
  .mp-fleet-step { color: var(--text-primary); font-weight: 600; }
  .mp-fleet-total { color: var(--text-tertiary); }
  .mp-fleet-progress-bar {
    height: 4px;
    background: var(--surface-active);
    border-radius: 2px;
    overflow: hidden;
  }
  .mp-fleet-progress-fill { height: 100%; transition: width var(--dur-slow); }
  .mp-fleet-progress-fill.healthy { background: var(--status-ok); }
  .mp-fleet-progress-fill.minor { background: var(--status-warn); }
  .mp-fleet-progress-fill.attention { background: var(--status-warn); }
  .mp-fleet-progress-fill.critical { background: var(--status-crit); }
  .mp-fleet-eta {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
  }
  .mp-fleet-loss-block, .mp-fleet-throughput {
    display: flex; flex-direction: column; gap: 2px;
  }
  .mp-fleet-loss-lbl {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .mp-fleet-loss-val {
    font-family: var(--font-mono);
    font-size: 14px;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .mp-fleet-gpu-count {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
  }
  .mp-fleet-signals { display: flex; gap: 4px; align-items: center; }
  .mp-fleet-signal-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: var(--surface-active);
  }
  .mp-fleet-signal-dot.ok { background: var(--status-ok); opacity: 0.6; }
  .mp-fleet-signal-dot.minor { background: var(--status-warn); }
  .mp-fleet-signal-dot.major { background: var(--status-warn); animation: pulse-soft 2s ease-in-out infinite; }
  .mp-fleet-signal-dot.crit { background: var(--status-crit); animation: pulse-soft 1s ease-in-out infinite; }
  .mp-fleet-chevron { color: var(--text-tertiary); }

  /* Historical runs block */
  .mp-historical-list { display: flex; flex-direction: column; gap: 1px; background: var(--border-subtle); }
  .mp-historical-row {
    display: grid;
    grid-template-columns: 80px 1.5fr 1fr;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-3) var(--space-5);
    background: var(--surface-base);
  }
  .mp-historical-state {
    font-family: var(--font-mono);
    font-size: 9px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    padding: 3px 8px;
    border-radius: 3px;
    text-align: center;
    font-weight: 600;
  }
  .mp-historical-state.completed { background: rgba(16,185,129,0.12); color: var(--status-ok); }
  .mp-historical-state.failed { background: rgba(239,68,68,0.12); color: var(--status-crit); }
  .mp-historical-state.cancelled { background: var(--surface-active); color: var(--text-tertiary); }
  .mp-historical-name-block { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .mp-historical-id {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-primary);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .mp-historical-meta {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
  }
  .mp-historical-result { display: flex; align-items: center; gap: 8px; justify-content: flex-end; }
  .mp-historical-failure {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--status-crit);
    text-align: right;
  }

  /* Run pill */
  .mp-run-pill-wrap {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-4);
    padding-bottom: var(--space-3);
    border-bottom: 1px solid var(--border-subtle);
  }
  .mp-run-pill-back {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 6px 10px;
    background: transparent;
    border: 1px solid var(--border-subtle);
    color: var(--text-secondary);
    font-family: var(--font-mono);
    font-size: 11px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all var(--dur-fast) var(--ease-out);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .mp-run-pill-back:hover {
    background: var(--surface-hover);
    color: var(--text-primary);
    border-color: var(--border-default);
  }
  .mp-run-pill {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 6px 12px;
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all var(--dur-fast) var(--ease-out);
  }
  .mp-run-pill:hover { background: var(--surface-hover); border-color: var(--border-strong); }
  .mp-run-pill-status {
    width: 8px; height: 8px; border-radius: 50%;
  }
  .mp-run-pill-status.healthy { background: var(--status-ok); }
  .mp-run-pill-status.minor { background: var(--status-warn); }
  .mp-run-pill-status.attention { background: var(--status-warn); animation: pulse-soft 2s ease-in-out infinite; }
  .mp-run-pill-status.critical { background: var(--status-crit); animation: pulse-soft 1s ease-in-out infinite; }
  .mp-run-pill-id {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-primary);
    font-weight: 600;
  }
  .mp-run-pill-step {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    padding-left: 8px;
    border-left: 1px solid var(--border-subtle);
    margin-left: 2px;
  }
  .mp-run-pill-popover {
    position: absolute;
    top: calc(100% + 4px);
    left: 90px;
    width: 360px;
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    padding: var(--space-2);
    box-shadow: var(--shadow-lg);
    z-index: 90;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  /* Viewer banner */
  .mp-viewer-banner {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    background: rgba(99,102,241,0.06);
    border: 1px solid rgba(99,102,241,0.2);
    border-radius: var(--radius-sm);
    margin-bottom: var(--space-4);
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
  }
  .mp-viewer-banner svg { color: var(--brand-500); flex-shrink: 0; }
  .mp-nav-badge {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: 10px;
    padding: 2px 6px;
    background: var(--status-crit);
    color: white;
    border-radius: 4px;
    font-weight: 600;
  }
  .mp-nav-item.primary {
    background: rgba(139, 92, 246, 0.06);
    border: 1px solid rgba(139, 92, 246, 0.2);
  }
  .mp-nav-item.primary:hover {
    background: rgba(139, 92, 246, 0.1);
    border-color: rgba(139, 92, 246, 0.3);
  }
  .mp-nav-item.primary.active {
    background: rgba(139, 92, 246, 0.12);
    border-color: rgba(139, 92, 246, 0.35);
    color: var(--text-primary);
  }
  .mp-nav-item.primary .mp-nav-icon { color: var(--brand-500); }
  .mp-sidebar-footer {
    margin-top: auto;
    padding-top: var(--space-4);
    border-top: 1px solid var(--border-subtle);
    display: flex; flex-direction: column; gap: 1px;
  }
  .mp-sidebar-user-wrap {
    position: relative;
  }
  .mp-sidebar-user {
    display: flex; align-items: center; gap: var(--space-3);
    padding: var(--space-3);
    background: transparent;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: background var(--dur-base) var(--ease-out);
    width: 100%;
  }
  .mp-sidebar-user:hover { background: var(--surface-hover); }
  .mp-sidebar-user.open { background: var(--surface-hover); border-color: var(--border-default); }
  .mp-sidebar-user-menu {
    position: absolute;
    bottom: calc(100% + 6px);
    left: 0; right: 0;
    background: var(--surface-overlay);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    padding: 4px;
    box-shadow: 0 -16px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.02);
    z-index: 60;
    animation: ws-pop 160ms var(--ease-out);
  }
  .mp-sidebar-user-menu-head {
    padding: var(--space-2) var(--space-3) var(--space-3);
  }
  .mp-sidebar-user-menu-name {
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1.2;
  }
  .mp-sidebar-user-menu-email {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    margin-top: 2px;
  }
  .mp-sidebar-user-menu-divider {
    height: 1px;
    background: var(--border-subtle);
    margin: 4px 0;
  }
  .mp-sidebar-user-menu-item {
    display: flex; align-items: center; gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    width: 100%;
    border: none;
    background: transparent;
    border-radius: var(--radius-sm);
    cursor: pointer;
    color: var(--text-secondary);
    font-family: var(--font-ui);
    font-size: 13px;
    text-align: left;
    transition: background var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out);
  }
  .mp-sidebar-user-menu-item:hover {
    background: var(--surface-hover);
    color: var(--text-primary);
  }
  .mp-sidebar-user-menu-item.danger {
    color: var(--text-secondary);
  }
  .mp-sidebar-user-menu-item.danger:hover {
    background: rgba(239, 68, 68, 0.08);
    color: var(--status-crit);
  }
  .mp-sidebar-user-menu-item-text {
    display: flex; flex-direction: column; gap: 2px; flex: 1;
  }
  .mp-sidebar-user-menu-item-sub {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
  }
  .mp-sidebar-user-toggle {
    width: 28px; height: 16px;
    border-radius: 100px;
    background: var(--surface-active);
    position: relative;
    flex-shrink: 0;
    transition: background var(--dur-fast) var(--ease-out);
  }
  .mp-sidebar-user-toggle::after {
    content: '';
    position: absolute;
    width: 12px; height: 12px;
    border-radius: 50%;
    background: var(--text-tertiary);
    top: 2px; left: 2px;
    transition: all var(--dur-fast) var(--ease-out);
  }
  .mp-sidebar-user-toggle.on { background: var(--status-ok); }
  .mp-sidebar-user-toggle.on::after { left: 14px; background: white; }
  .mp-sidebar-user-avatar {
    width: 24px; height: 24px;
    border-radius: 50%;
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-mono);
    font-size: 10px; font-weight: 700;
    color: white; flex-shrink: 0;
  }
  .mp-sidebar-user-text { flex: 1; min-width: 0; text-align: left; }
  .mp-sidebar-user-name { font-size: 12px; font-weight: 500; color: var(--text-primary); }
  .mp-sidebar-user-role {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mp-main { padding: var(--space-8); overflow: hidden; min-width: 0; }
  .mp-page-header {
    margin-bottom: var(--space-6);
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-5);
  }
  .mp-page-header-text { display: flex; flex-direction: column; gap: var(--space-2); }
  .mp-page-title {
    font-family: var(--font-display);
    font-size: 30px; font-weight: 500; line-height: 1;
    letter-spacing: -0.03em;
    color: var(--text-primary);
  }
  .mp-page-sub { font-size: 13px; color: var(--text-secondary); }
  .mp-meta-strip { display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap; }
  .mp-meta-chip {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px var(--space-3);
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: 100px;
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-secondary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    font-weight: 500;
  }
  .mp-meta-chip.live { color: var(--status-ok); border-color: rgba(16, 185, 129, 0.25); }
  .mp-meta-chip.live .mp-meta-pulse {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--status-ok);
    animation: pulse-soft 2s ease-in-out infinite;
  }
  .mp-meta-chip.stale { color: var(--status-warn); border-color: rgba(245, 158, 11, 0.25); }
  .mp-meta-chip.disconnected { color: var(--status-crit); border-color: rgba(239, 68, 68, 0.25); }
  .mp-panel {
    background: transparent;
    border: none;
    border-top: 1px solid var(--border-subtle);
    border-radius: 0;
    padding: var(--space-5) 0;
    margin-bottom: 0;
  }
  .mp-panel:first-of-type { border-top: none; padding-top: 0; }
  .mp-panel.hero { padding: var(--space-5) 0; }
  .mp-panel-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: var(--space-5);
    gap: var(--space-5);
  }
  .mp-panel-title-block { display: flex; flex-direction: column; gap: 2px; }
  .mp-panel-title {
    font-family: var(--font-display);
    font-size: 18px; font-weight: 500; line-height: 1.1;
    letter-spacing: -0.02em;
    color: var(--text-primary);
  }
  .mp-panel-desc { font-size: 12px; color: var(--text-secondary); }
  .mp-stat-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }
  .mp-stat-cell {
    padding: var(--space-4);
    background: transparent;
    border: 1px solid var(--border-subtle);
    border-radius: 0;
    display: flex; flex-direction: column; gap: var(--space-2);
    transition: border-color var(--dur-base) var(--ease-out);
  }
  .mp-stat-cell:hover { border-color: var(--border-default); background: var(--surface-hover); }
  .mp-stat-lbl {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    display: flex; align-items: center; gap: var(--space-2);
  }
  .mp-stat-val {
    font-family: var(--font-mono);
    font-size: 28px; font-weight: 500; line-height: 1;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
  }
  .mp-stat-val .unit { font-size: 16px; color: var(--text-tertiary); margin-left: 2px; font-weight: 400; }
  .mp-stat-detail {
    font-family: var(--font-mono);
    font-size: 10px; color: var(--text-tertiary); line-height: 1.5;
  }
  .mp-stat-delta { font-family: var(--font-mono); font-size: 11px; font-weight: 500; }
  .mp-stat-delta.up { color: var(--status-ok); }
  .mp-stat-delta.down { color: var(--status-crit); }
  .mp-stat-delta.neutral { color: var(--text-tertiary); }
  .mp-skeleton {
    background: linear-gradient(90deg, var(--surface-active) 0%, var(--surface-hover) 50%, var(--surface-active) 100%);
    background-size: 200% 100%;
    border-radius: var(--radius-sm);
    animation: shimmer 1.4s ease-in-out infinite;
  }
  @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
  .mp-health-pill {
    display: inline-flex; align-items: center;
    gap: var(--space-2);
    padding: 5px 10px 5px 8px;
    border-radius: 100px;
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .mp-health-pill.healthy { background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); color: var(--status-ok); }
  .mp-health-pill.attention { background: rgba(245, 158, 11, 0.08); border: 1px solid rgba(245, 158, 11, 0.25); color: var(--status-warn); }
  .mp-health-pill.critical { background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.25); color: var(--status-crit); }
  .mp-health-pill.completed { background: rgba(59, 130, 246, 0.08); border: 1px solid rgba(59, 130, 246, 0.25); color: var(--status-info); }
  .mp-health-pill.failed { background: rgba(239, 68, 68, 0.08); border: 1px solid rgba(239, 68, 68, 0.25); color: var(--status-crit); }
  .mp-health-pill.cancelled { background: var(--surface-overlay); border: 1px solid var(--border-default); color: var(--text-tertiary); }
  .mp-health-pill-icon { width: 12px; height: 12px; flex-shrink: 0; }
  .mp-health-pill.healthy .mp-health-pill-icon { animation: pulse-soft 3s ease-in-out infinite; }
  .mp-health-pill.critical .mp-health-pill-icon { animation: pulse-soft 1.2s ease-in-out infinite; }
  @keyframes pulse-soft { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
  .mp-cockpit-banner {
    background: transparent;
    border: none;
    border-radius: 0;
    padding: var(--space-5) 0 var(--space-6);
    margin-bottom: 0;
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: var(--space-5);
    position: relative;
    border-bottom: 1px solid var(--border-subtle);
  }
  .mp-cockpit-banner.attention { background: linear-gradient(180deg, rgba(245,158,11,0.05), transparent 60%); }
  .mp-cockpit-banner.critical  { background: linear-gradient(180deg, rgba(239,68,68,0.06), transparent 60%); }
  .mp-cockpit-banner-status { display: flex; align-items: center; gap: var(--space-3); }
  .mp-cockpit-status-icon {
    width: 40px; height: 40px;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .mp-cockpit-banner.healthy .mp-cockpit-status-icon { background: rgba(16, 185, 129, 0.1); color: var(--status-ok); }
  .mp-cockpit-banner.attention .mp-cockpit-status-icon { background: rgba(245, 158, 11, 0.1); color: var(--status-warn); }
  .mp-cockpit-banner.critical .mp-cockpit-status-icon { background: rgba(239, 68, 68, 0.1); color: var(--status-crit); }
  .mp-cockpit-status-icon svg { animation: pulse-soft 3s ease-in-out infinite; }
  .mp-cockpit-banner-text { display: flex; flex-direction: column; gap: 2px; }
  .mp-cockpit-banner-headline {
    font-family: var(--font-display);
    font-size: 22px; font-weight: 500;
    color: var(--text-primary);
    letter-spacing: -0.02em;
    line-height: 1.1;
  }
  .mp-cockpit-banner-meta {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-secondary);
    letter-spacing: 0.02em;
  }
  .mp-cockpit-banner-meta strong { color: var(--text-primary); font-weight: 600; }
  .mp-cockpit-banner-actions { display: flex; gap: var(--space-2); }
  .mp-vitals-strip {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 0;
    background: transparent;
    border: none;
    border-top: 1px solid var(--border-subtle);
    border-bottom: 1px solid var(--border-subtle);
    border-radius: 0;
    overflow: visible;
    margin: 0 0 var(--space-5);
  }
  .mp-vital-cell {
    background: transparent;
    padding: var(--space-4) var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    position: relative;
    transition: background var(--dur-fast) var(--ease-out);
    border-left: 1px solid var(--border-subtle);
  }
  .mp-vital-cell:first-child { border-left: none; }
  .mp-vital-cell:hover { background: var(--surface-hover); }
  .mp-vital-cell.severity-minor { background: rgba(245,158,11,0.03); }
  .mp-vital-cell.severity-major { background: rgba(245,158,11,0.06); }
  .mp-vital-cell.severity-crit  { background: rgba(239,68,68,0.07); }
  .mp-vital-cell.severity-minor::after,
  .mp-vital-cell.severity-major::after,
  .mp-vital-cell.severity-crit::after {
    content: '';
    position: absolute;
    top: var(--space-3); right: var(--space-3);
    width: 6px; height: 6px;
    border-radius: 50%;
  }
  .mp-vital-cell.severity-minor::after { background: var(--status-warn); }
  .mp-vital-cell.severity-major::after { background: var(--status-warn); animation: pulse-soft 2s ease-in-out infinite; }
  .mp-vital-cell.severity-crit::after { background: var(--status-crit); animation: pulse-soft 1s ease-in-out infinite; }
  .mp-vital-label {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .mp-vital-value { display: flex; align-items: baseline; gap: 6px; }
  .mp-vital-current {
    font-family: var(--font-mono);
    font-size: 20px; font-weight: 500;
    color: var(--text-primary);
    line-height: 1;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }
  .mp-vital-unit { font-family: var(--font-mono); font-size: 11px; color: var(--text-tertiary); }
  .mp-vital-spark { height: 28px; margin: 4px -2px; }
  .mp-vital-detail {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    line-height: 1.4;
  }
  .mp-fused-timeline {
    background: var(--surface-base);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: var(--space-5);
  }
  .mp-fused-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-4);
    gap: var(--space-3);
    flex-wrap: wrap;
  }
  .mp-fused-metric-toggles { display: flex; gap: var(--space-2); flex-wrap: wrap; }
  .mp-metric-toggle {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px 10px;
    border-radius: 100px;
    border: 1px solid var(--border-default);
    background: var(--surface-raised);
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-secondary);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    cursor: pointer;
    transition: all var(--dur-fast) var(--ease-out);
    font-weight: 500;
  }
  .mp-metric-toggle:hover { border-color: var(--border-strong); }
  .mp-metric-toggle.on {
    background: var(--surface-active);
    color: var(--text-primary);
    border-color: var(--border-strong);
  }
  .mp-metric-toggle-dot { width: 8px; height: 8px; border-radius: 2px; }
  .mp-fused-cursor-info {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mp-fused-strips {
    display: flex;
    flex-direction: column;
    gap: 0;
  }
  .mp-fused-strip {
    display: grid;
    grid-template-columns: 110px 1fr;
    align-items: stretch;
    border-bottom: 1px dashed var(--border-subtle);
  }
  .mp-fused-strip:last-child { border-bottom: none; }
  .mp-fused-strip-label {
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 var(--space-3);
    border-left: 3px solid var(--brand-500);
    background: var(--surface-base);
  }
  .mp-fused-strip-name {
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 600;
    color: var(--text-primary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mp-fused-strip-val {
    font-family: var(--font-mono);
    font-size: 14px;
    margin-top: 4px;
    font-variant-numeric: tabular-nums;
  }
  .mp-journal-flag { cursor: pointer; }
  .mp-anomaly-list { display: flex; flex-direction: column; gap: 1px; }
  .mp-anomaly-row {
    display: grid;
    grid-template-columns: auto auto 1fr auto;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    background: var(--surface-base);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    align-items: center;
    cursor: pointer;
    transition: border-color var(--dur-fast) var(--ease-out);
  }
  .mp-anomaly-row:hover { border-color: var(--border-strong); }
  .mp-anomaly-sev { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
  .mp-anomaly-sev.info { background: var(--text-tertiary); }
  .mp-anomaly-sev.minor { background: var(--status-warn); opacity: 0.7; }
  .mp-anomaly-sev.major { background: var(--status-warn); }
  .mp-anomaly-sev.critical { background: var(--status-crit); animation: pulse-soft 2s ease-in-out infinite; }
  .mp-anomaly-step {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
    min-width: 56px;
    font-variant-numeric: tabular-nums;
  }
  .mp-anomaly-content { display: flex; align-items: baseline; gap: var(--space-3); min-width: 0; }
  .mp-anomaly-title {
    font-size: 12px;
    color: var(--text-primary);
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .mp-anomaly-detail {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .mp-anomaly-time {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
    white-space: nowrap;
  }
  .mp-journal-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-4);
    gap: var(--space-3);
    flex-wrap: wrap;
  }
  .mp-journal-presence {
    display: flex; align-items: center;
    gap: var(--space-3);
    padding: 6px var(--space-3);
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: 100px;
  }
  .mp-presence-dots { display: flex; }
  .mp-presence-dot {
    width: 22px; height: 22px;
    border-radius: 50%;
    border: 2px solid var(--surface-raised);
    margin-left: -6px;
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-mono);
    font-size: 9px; font-weight: 700;
    color: white;
  }
  .mp-presence-dot:first-child { margin-left: 0; }
  .mp-presence-text {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-secondary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mp-journal-compose {
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    padding: var(--space-4);
    margin-bottom: var(--space-4);
    display: flex; flex-direction: column;
    gap: var(--space-3);
  }
  .mp-journal-compose-head { display: flex; align-items: center; gap: var(--space-3); }
  .mp-journal-compose-textarea {
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-family: var(--font-ui);
    font-size: 13px;
    padding: var(--space-3);
    min-height: 60px;
    resize: vertical;
    outline: none;
    width: 100%;
  }
  .mp-journal-compose-textarea:focus { border-color: var(--brand-500); }
  .mp-journal-compose-textarea::placeholder { color: var(--text-tertiary); }
  .mp-journal-compose-foot {
    display: flex; justify-content: space-between; align-items: center;
    gap: var(--space-3);
  }
  .mp-journal-compose-meta {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
  }
  .mp-journal-section-label {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin: var(--space-5) 0 var(--space-3);
    display: flex; align-items: center; gap: var(--space-2);
  }
  .mp-journal-section-label:first-child { margin-top: 0; }
  .mp-journal-entry {
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    padding: var(--space-4) var(--space-5);
    margin-bottom: var(--space-3);
    display: flex; flex-direction: column;
    gap: var(--space-3);
    position: relative;
  }
  .mp-journal-entry.pinned {
    background: linear-gradient(180deg, var(--surface-raised), rgba(196, 181, 253, 0.02));
    border-color: rgba(196, 181, 253, 0.2);
  }
  .mp-journal-entry.auto {
    background: var(--surface-base);
    border-style: dashed;
  }
  .mp-journal-entry-head { display: flex; align-items: flex-start; gap: var(--space-3); }
  .mp-journal-avatar {
    width: 32px; height: 32px;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-mono);
    font-size: 11px; font-weight: 700;
    color: white;
    flex-shrink: 0;
  }
  .mp-journal-avatar.system {
    background: var(--surface-active);
    color: var(--text-secondary);
    border: 1px dashed var(--border-strong);
  }
  .mp-journal-entry-meta {
    flex: 1;
    display: flex; flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
  .mp-journal-entry-author-row {
    display: flex; align-items: baseline;
    gap: var(--space-2);
    flex-wrap: wrap;
  }
  .mp-journal-entry-author { font-size: 13px; font-weight: 600; color: var(--text-primary); }
  .mp-journal-entry-role {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 1px 6px;
    border: 1px solid var(--border-default);
    border-radius: 100px;
  }
  .mp-journal-entry-role.auto {
    color: var(--brand-300);
    border-color: rgba(196, 181, 253, 0.25);
  }
  .mp-journal-entry-step-time {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
  }
  .mp-journal-pin-badge {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--brand-300);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    display: inline-flex; align-items: center; gap: 4px;
  }
  .mp-journal-entry-title {
    font-size: 14px; font-weight: 600;
    color: var(--text-primary);
    line-height: 1.3;
    margin-top: 2px;
  }
  .mp-journal-entry-body {
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.6;
    padding-left: 44px;
  }
  .mp-journal-entry-foot {
    display: flex; align-items: center;
    gap: var(--space-3);
    padding-left: 44px;
  }
  .mp-journal-reaction {
    display: inline-flex; align-items: center;
    gap: 4px;
    padding: 3px 8px;
    background: var(--surface-overlay);
    border: 1px solid var(--border-default);
    border-radius: 100px;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
    cursor: pointer;
    transition: all var(--dur-fast) var(--ease-out);
  }
  .mp-journal-reaction:hover {
    border-color: var(--border-strong);
    background: var(--surface-hover);
  }
  .mp-journal-reaction.add {
    color: var(--text-tertiary);
    border-style: dashed;
  }
  .mp-journal-reply-btn {
    display: inline-flex; align-items: center;
    gap: 4px;
    background: transparent;
    border: none;
    color: var(--text-tertiary);
    font-family: var(--font-mono);
    font-size: 11px;
    cursor: pointer;
    padding: 3px 8px;
    border-radius: 100px;
    transition: color var(--dur-fast) var(--ease-out);
  }
  .mp-journal-reply-btn:hover { color: var(--text-primary); }
  .mp-journal-replies {
    margin-left: 44px;
    padding-left: var(--space-3);
    border-left: 2px solid var(--border-subtle);
    display: flex; flex-direction: column;
    gap: var(--space-3);
  }
  .mp-journal-reply { display: flex; gap: var(--space-3); align-items: flex-start; }
  .mp-journal-reply-avatar {
    width: 24px; height: 24px;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-mono);
    font-size: 9px; font-weight: 700;
    color: white;
    flex-shrink: 0;
  }
  .mp-journal-reply-body { flex: 1; }
  .mp-journal-reply-head {
    display: flex; align-items: baseline;
    gap: var(--space-2);
    margin-bottom: 2px;
  }
  .mp-journal-reply-author { font-size: 12px; font-weight: 600; color: var(--text-primary); }
  .mp-journal-reply-time { font-family: var(--font-mono); font-size: 10px; color: var(--text-tertiary); }
  .mp-journal-reply-text { font-size: 12px; color: var(--text-secondary); line-height: 1.5; }
  .mp-rank-toolbar {
    display: flex; align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    margin-bottom: var(--space-4);
    flex-wrap: wrap;
  }
  .mp-rank-summary {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-3);
    margin-bottom: var(--space-4);
  }
  /* Ranks page — metric bar */
  .mp-rank-metric-bar {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    margin-bottom: var(--space-4);
    flex-wrap: wrap;
  }
  .mp-rank-metric-help {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
  }

  /* Vocabulary legend — explains "rank", "rack", "window" before any data */
  .mp-rank-vocab {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4) var(--space-5);
    padding: var(--space-3) var(--space-4);
    background: var(--surface-base);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    margin-bottom: var(--space-4);
  }
  .mp-rank-vocab-row {
    display: flex;
    align-items: baseline;
    gap: var(--space-2);
  }
  .mp-rank-vocab-key {
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    color: var(--text-primary);
  }
  .mp-rank-vocab-eq {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
  }
  .mp-rank-vocab-val {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
  }

  /* Run-event legend (above rack cards when something is expanded) */
  .mp-rank-event-legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    background: rgba(99,102,241,0.04);
    border: 1px solid rgba(99,102,241,0.15);
    border-radius: var(--radius-sm);
    margin-bottom: var(--space-3);
  }
  .mp-rank-event-legend-lbl {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    font-weight: 600;
  }
  .mp-rank-event-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
  }
  .mp-rank-event-chip.mean { color: var(--text-tertiary); }
  .mp-rank-event-marker {
    width: 14px;
    height: 0;
    border-top: 1px dashed currentColor;
    border-color: var(--text-tertiary);
    flex-shrink: 0;
  }

  /* Annotated sparkline ("RankSparkline" component) */
  .mp-rsl-block {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-width: 0;
  }
  .mp-rsl-y-axis {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 36px;
    padding: 1px 0;
    flex-shrink: 0;
  }
  .mp-rsl-y-tick {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    line-height: 1;
    letter-spacing: 0.02em;
    text-align: right;
    min-width: 32px;
  }
  .mp-rsl-chart-wrap {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .mp-rsl-axis {
    display: flex;
    justify-content: space-between;
    margin-top: 2px;
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
  }
  .mp-rsl-trend {
    font-family: var(--font-mono);
    font-size: 9px;
    padding: 3px 8px;
    border-radius: 100px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 600;
    flex-shrink: 0;
    white-space: nowrap;
  }
  .mp-rsl-trend.stable     { background: var(--surface-active); color: var(--text-tertiary); }
  .mp-rsl-trend.rising,
  .mp-rsl-trend.falling    { background: rgba(245,158,11,0.12); color: var(--status-warn); }
  .mp-rsl-trend.worsening  { background: rgba(239,68,68,0.12); color: var(--status-crit); }
  .mp-rsl-trend.recovering { background: rgba(16,185,129,0.12); color: var(--status-ok); }

  /* Ranks page — rack cards */
  .mp-rack-grid {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .mp-rack-card {
    background: var(--surface-base);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    overflow: hidden;
    transition: border-color var(--dur-fast) var(--ease-out);
  }
  .mp-rack-card:hover { border-color: var(--border-default); }
  .mp-rack-card.expanded { border-color: var(--border-default); }
  .mp-rack-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: var(--space-4) var(--space-5);
    background: transparent;
    border: none;
    cursor: pointer;
    text-align: left;
    transition: background var(--dur-fast) var(--ease-out);
    color: inherit;
  }
  .mp-rack-card-head:hover { background: var(--surface-hover); }
  .mp-rack-card-head:disabled { cursor: default; }
  .mp-rack-card-head:disabled:hover { background: transparent; }
  .mp-rack-card-head:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--brand-500); }
  .mp-rack-card-left {
    display: flex; align-items: center; gap: var(--space-4);
  }
  .mp-rack-card-status {
    width: 12px; height: 12px; border-radius: 50%;
    flex-shrink: 0;
  }
  .mp-rack-card-status.healthy { background: var(--status-ok); opacity: 0.5; }
  .mp-rack-card-status.minor { background: var(--status-warn); }
  .mp-rack-card-status.attention {
    background: var(--status-warn);
    animation: pulse-soft 2s ease-in-out infinite;
  }
  .mp-rack-card-status.critical {
    background: var(--status-crit);
    animation: pulse-soft 1s ease-in-out infinite;
  }
  .mp-rack-card-name-block {
    display: flex; flex-direction: column; gap: 2px;
  }
  .mp-rack-card-name {
    font-family: var(--font-ui);
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
  }
  .mp-rack-card-range {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
  }
  .mp-rack-card-right {
    display: flex; align-items: center; gap: var(--space-5);
  }
  .mp-rack-card-healthy {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mp-rack-card-stat {
    display: flex; flex-direction: column; gap: 2px;
    align-items: flex-end;
  }
  .mp-rack-card-stat-num {
    font-family: var(--font-mono);
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .mp-rack-card-stat.severe .mp-rack-card-stat-num { color: var(--status-crit); }
  .mp-rack-card-stat-lbl {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .mp-rack-card-chev {
    color: var(--text-tertiary);
    transition: transform var(--dur-fast) var(--ease-out);
  }
  .mp-rack-card-body {
    padding: 0 var(--space-5) var(--space-4);
    border-top: 1px dashed var(--border-subtle);
  }
  .mp-rack-rank-list {
    display: flex; flex-direction: column;
    margin-top: var(--space-3);
  }
  .mp-rack-card-body-title {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-weight: 600;
    margin: var(--space-3) 0 var(--space-2);
  }
  .mp-rack-rank-row {
    display: grid;
    grid-template-columns: 100px 200px minmax(220px, 1fr) 80px;
    gap: var(--space-4);
    align-items: center;
    padding: var(--space-3);
    border-radius: var(--radius-sm);
    transition: background var(--dur-fast) var(--ease-out);
  }
  .mp-rack-rank-row + .mp-rack-rank-row { border-top: 1px solid var(--border-subtle); }
  .mp-rack-rank-row:hover { background: var(--surface-hover); }
  .mp-rack-rank-row.severe { background: rgba(239, 68, 68, 0.04); }
  .mp-rack-rank-row.severe:hover { background: rgba(239, 68, 68, 0.08); }

  .mp-rank-row-id-block {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .mp-rank-row-gpu {
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 700;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .mp-rank-row-id-sub {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
  }
  .mp-rank-row-headline {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .mp-rank-row-metric {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-weight: 600;
  }
  .mp-rank-row-val {
    font-family: var(--font-mono);
    font-size: 16px;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    line-height: 1;
  }
  .mp-rank-row-cluster {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    margin-top: 2px;
  }

  .mp-rack-card-footnote {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    margin-top: var(--space-3);
    padding-top: var(--space-3);
    border-top: 1px dashed var(--border-subtle);
    letter-spacing: 0.04em;
    line-height: 1.6;
  }

  .mp-rank-id {
    font-family: var(--font-mono);
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
    min-width: 50px;
  }
  .mp-rank-stat-lbl {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mp-rank-stat-val {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .mp-rank-z {
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    padding: 2px 8px;
    border-radius: 100px;
  }
  .mp-rank-z.severe {
    background: rgba(239, 68, 68, 0.1);
    color: var(--status-crit);
    border: 1px solid rgba(239, 68, 68, 0.25);
  }
  .mp-rank-z.warn {
    background: rgba(245, 158, 11, 0.1);
    color: var(--status-warn);
    border: 1px solid rgba(245, 158, 11, 0.25);
  }
  .mp-alert-defs-list { display: flex; flex-direction: column; gap: var(--space-3); }
  .mp-alert-def {
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    padding: var(--space-4) var(--space-5);
    display: flex; flex-direction: column;
    gap: var(--space-3);
  }
  .mp-alert-def.silenced { opacity: 0.7; border-style: dashed; }
  .mp-alert-def-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-3);
  }
  .mp-alert-def-title-row {
    display: flex; align-items: center;
    gap: var(--space-3);
    flex-wrap: wrap;
  }
  .mp-alert-def-title { font-size: 14px; font-weight: 600; color: var(--text-primary); }
  .mp-alert-def-rule {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
    padding: 2px 8px;
    background: var(--surface-base);
    border: 1px solid var(--border-subtle);
    border-radius: 4px;
  }
  .mp-alert-def-routes { display: flex; gap: 4px; flex-wrap: wrap; }
  .mp-alert-def-route {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    padding: 2px 6px;
    background: var(--surface-overlay);
    border-radius: 4px;
    letter-spacing: 0.04em;
  }
  .mp-alert-def-meta {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
    line-height: 1.5;
  }
  .mp-alert-def-silenced {
    background: var(--surface-overlay);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    padding: var(--space-3) var(--space-4);
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    font-size: 12px;
    color: var(--text-secondary);
    line-height: 1.5;
  }
  .mp-alert-def-silenced-icon { color: var(--text-tertiary); flex-shrink: 0; margin-top: 1px; }
  .mp-alert-def-silenced-meta {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    margin-top: 4px;
    letter-spacing: 0.04em;
  }
  .mp-maintenance-window {
    display: grid;
    grid-template-columns: auto 1fr auto;
    gap: var(--space-4);
    padding: var(--space-4) var(--space-5);
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    align-items: center;
  }
  .mp-maintenance-window.scheduled { border-color: rgba(59, 130, 246, 0.3); }
  .mp-maintenance-window.active {
    border-color: rgba(245, 158, 11, 0.3);
    background: linear-gradient(180deg, var(--surface-raised), rgba(245, 158, 11, 0.02));
  }
  .mp-maintenance-icon {
    width: 32px; height: 32px;
    border-radius: var(--radius-sm);
    display: flex; align-items: center; justify-content: center;
    background: var(--surface-overlay);
    color: var(--text-secondary);
    flex-shrink: 0;
  }
  .mp-maintenance-icon.scheduled { color: var(--status-info); }
  .mp-maintenance-icon.active { color: var(--status-warn); }
  .mp-maintenance-text { display: flex; flex-direction: column; gap: 4px; }
  .mp-maintenance-title { font-size: 13px; font-weight: 600; color: var(--text-primary); }
  .mp-maintenance-detail {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
    line-height: 1.5;
  }
  .mp-maintenance-window-range {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    text-align: right;
    white-space: nowrap;
    letter-spacing: 0.04em;
  }
  .mp-run-strip {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--space-5) var(--space-6);
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-lg);
    margin-bottom: var(--space-5);
    gap: var(--space-6);
  }
  .mp-run-strip-left { display: flex; align-items: center; gap: var(--space-5); }
  .mp-run-name-block { display: flex; flex-direction: column; gap: 2px; }
  .mp-run-name {
    font-family: var(--font-mono);
    font-size: 14px; font-weight: 600;
    color: var(--text-primary);
    letter-spacing: -0.01em;
  }
  .mp-run-config { font-family: var(--font-mono); font-size: 11px; color: var(--text-tertiary); }
  .mp-run-reason {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--status-warn);
    margin-top: 4px;
    display: flex; align-items: center; gap: 6px;
  }
  .mp-run-strip-right { display: flex; gap: var(--space-8); }
  .mp-run-strip-stat { display: flex; flex-direction: column; gap: var(--space-2); }
  .mp-run-strip-stat-val {
    font-family: var(--font-mono);
    font-size: 14px; font-weight: 500;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .mp-run-strip-stat-secondary {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    margin-top: 2px;
  }
  .mp-anatomy-bar {
    display: flex;
    height: 60px;
    border-radius: var(--radius-sm);
    overflow: hidden;
    margin-bottom: var(--space-3);
  }
  .mp-anatomy-seg {
    display: flex; flex-direction: column; justify-content: center; align-items: center;
    padding: var(--space-2);
    transition: filter var(--dur-base) var(--ease-out);
    cursor: pointer;
    min-width: 40px;
  }
  .mp-anatomy-seg:hover { filter: brightness(1.15); }
  .mp-anatomy-seg.data { background: #3f3f46; }
  .mp-anatomy-seg.fwd  { background: var(--brand-700); }
  .mp-anatomy-seg.bwd  { background: var(--brand-500); }
  .mp-anatomy-seg.opt  { background: var(--data-2); }
  .mp-aseg-lbl {
    font-family: var(--font-mono);
    font-size: 10px; font-weight: 500;
    color: rgba(255, 255, 255, 0.85);
    letter-spacing: 0.08em; text-transform: uppercase;
  }
  .mp-aseg-val {
    font-family: var(--font-mono);
    font-size: 12px; font-weight: 600;
    color: #fff; margin-top: 2px;
    font-variant-numeric: tabular-nums;
  }
  .mp-anatomy-ticks { position: relative; height: 18px; margin-bottom: var(--space-5); }
  .mp-anatomy-tick {
    position: absolute; top: 0;
    display: flex; flex-direction: column; align-items: center;
    transform: translateX(-50%);
  }
  .mp-anatomy-tick-mark { width: 1px; height: 4px; background: var(--border-strong); }
  .mp-anatomy-tick-lbl {
    font-family: var(--font-mono);
    font-size: 10px; color: var(--text-tertiary);
    margin-top: 2px; font-variant-numeric: tabular-nums;
  }
  .mp-anatomy-legend {
    display: flex; flex-wrap: wrap; gap: var(--space-5);
    padding-top: var(--space-4);
    border-top: 1px solid var(--border-subtle);
  }
  .mp-alegend-item { display: flex; align-items: center; gap: var(--space-2); }
  .mp-alegend-dot { width: 8px; height: 8px; border-radius: 2px; }
  .mp-alegend-dot.data { background: #3f3f46; }
  .mp-alegend-dot.fwd { background: var(--brand-700); }
  .mp-alegend-dot.bwd { background: var(--brand-500); }
  .mp-alegend-dot.opt { background: var(--data-2); }
  .mp-alegend-name { font-size: 12px; color: var(--text-secondary); font-weight: 500; }
  .mp-alegend-pct {
    font-family: var(--font-mono);
    font-size: 11px; color: var(--text-tertiary);
    font-variant-numeric: tabular-nums;
  }
  .mp-chart-wrap {
    background: var(--surface-base);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    padding: var(--space-5);
    margin-bottom: var(--space-3);
  }
  .mp-chart-legend {
    display: flex; align-items: center;
    gap: var(--space-5);
    flex-wrap: wrap;
  }
  .mp-chart-legend-chip {
    display: inline-flex; align-items: center; gap: var(--space-2);
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary); font-weight: 500;
  }
  .mp-chart-legend-line { width: 16px; height: 2px; border-radius: 1px; }
  .mp-chart-legend-line.solid { background: var(--brand-500); }
  .mp-chart-legend-line.dashed { background: repeating-linear-gradient(90deg, var(--data-2) 0 4px, transparent 4px 8px); }
  .mp-chart-legend-val {
    font-family: var(--font-mono);
    font-size: 11px; font-weight: 600;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .mp-chart-legend-delta {
    margin-left: auto;
    font-family: var(--font-mono);
    font-size: 11px; color: var(--text-tertiary);
    font-variant-numeric: tabular-nums;
  }
  .mp-tip {
    background: var(--surface-overlay);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-sm);
    padding: var(--space-3) var(--space-4);
    font-family: var(--font-mono);
    font-size: 11px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.4);
    min-width: 140px;
  }
  .mp-tip-ts {
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-bottom: 6px;
  }
  .mp-tip-row {
    display: flex; justify-content: space-between; gap: var(--space-4);
    align-items: baseline; padding: 2px 0;
  }
  .mp-tip-name { color: var(--text-secondary); display: inline-flex; align-items: center; gap: 6px; }
  .mp-tip-dot { width: 8px; height: 8px; border-radius: 2px; }
  .mp-tip-val { color: var(--text-primary); font-weight: 600; font-variant-numeric: tabular-nums; }
  .mp-health-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-3);
  }
  .mp-health-cell {
    padding: var(--space-5);
    background: var(--surface-base);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    display: flex; flex-direction: column; gap: var(--space-2);
    position: relative;
  }
  .mp-health-cell::before {
    content: ''; position: absolute;
    left: 0; top: 16px; bottom: 16px;
    width: 2px; border-radius: 0 2px 2px 0;
  }
  .mp-health-cell.ok::before { background: var(--status-ok); }
  .mp-health-cell.warn::before { background: var(--status-warn); }
  .mp-health-cell.crit::before { background: var(--status-crit); }
  .mp-run-row {
    display: grid;
    grid-template-columns: auto 2fr 1fr 1fr 1fr auto;
    align-items: center;
    padding: var(--space-4) var(--space-5);
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    margin-bottom: var(--space-2);
    gap: var(--space-5);
    cursor: pointer;
    transition: border-color var(--dur-base) var(--ease-out);
  }
  .mp-run-row:hover { border-color: var(--border-strong); }
  .mp-run-row-name { display: flex; flex-direction: column; gap: 2px; }
  .mp-run-row-title { font-family: var(--font-mono); font-size: 13px; font-weight: 600; color: var(--text-primary); }
  .mp-run-row-config { font-family: var(--font-mono); font-size: 10px; color: var(--text-tertiary); }
  .mp-run-row-progress { display: flex; flex-direction: column; gap: 4px; }
  .mp-run-row-progress-bar { height: 3px; background: var(--surface-active); border-radius: 2px; overflow: hidden; }
  .mp-run-row-progress-fill { height: 100%; background: var(--brand-500); border-radius: 2px; }
  .mp-run-row-progress-fill.failed { background: var(--status-crit); }
  .mp-run-row-progress-fill.cancelled { background: var(--text-disabled); }
  .mp-run-row-progress-fill.completed { background: var(--status-info); }
  .mp-run-row-stat {
    font-family: var(--font-mono);
    font-size: 11px; color: var(--text-secondary);
    display: flex; flex-direction: column; gap: 1px;
  }
  .mp-run-row-stat-val { color: var(--text-primary); font-weight: 600; font-variant-numeric: tabular-nums; }
  .mp-alert-row {
    display: grid;
    grid-template-columns: auto 1fr auto auto;
    align-items: flex-start;
    gap: var(--space-5);
    padding: var(--space-5);
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-left: 3px solid var(--border-default);
    border-radius: var(--radius-md);
    margin-bottom: var(--space-2);
  }
  .mp-alert-row.critical { border-left-color: var(--status-crit); }
  .mp-alert-row.warning { border-left-color: var(--status-warn); }
  .mp-alert-row.info { border-left-color: var(--status-info); }
  .mp-alert-icon {
    width: 32px; height: 32px;
    display: flex; align-items: center; justify-content: center;
    border-radius: var(--radius-sm);
    flex-shrink: 0;
  }
  .mp-alert-row.critical .mp-alert-icon { background: rgba(239, 68, 68, 0.1); color: var(--status-crit); }
  .mp-alert-row.warning .mp-alert-icon { background: rgba(245, 158, 11, 0.1); color: var(--status-warn); }
  .mp-alert-row.info .mp-alert-icon { background: rgba(59, 130, 246, 0.1); color: var(--status-info); }
  .mp-alert-body { display: flex; flex-direction: column; gap: 4px; }
  .mp-alert-title { font-size: 14px; font-weight: 600; color: var(--text-primary); }
  .mp-alert-detail { font-size: 12px; color: var(--text-secondary); line-height: 1.5; }
  .mp-alert-resolution {
    margin-top: var(--space-2);
    padding: var(--space-3);
    background: var(--surface-base);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-sm);
    font-size: 12px;
    color: var(--text-secondary);
    display: flex; flex-direction: column; gap: var(--space-3);
  }
  .mp-alert-resolution-text { display: flex; gap: var(--space-2); align-items: flex-start; }
  .mp-alert-resolution-text strong {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 600;
    flex-shrink: 0;
    min-width: 56px;
    margin-top: 2px;
  }
  .mp-alert-actions { display: flex; gap: var(--space-2); flex-wrap: wrap; }
  .mp-alert-meta {
    display: flex; flex-direction: column; align-items: flex-end;
    gap: 4px;
    font-family: var(--font-mono);
    font-size: 10px; color: var(--text-tertiary);
    white-space: nowrap;
  }
  .mp-alert-meta-run { color: var(--text-secondary); font-weight: 600; }
  .mp-empty {
    padding: var(--space-10) var(--space-5);
    text-align: center;
    background: var(--surface-raised);
    border: 1px dashed var(--border-default);
    border-radius: var(--radius-md);
    color: var(--text-tertiary);
    font-size: 13px;
  }
  .mp-empty-mono { font-family: var(--font-mono); font-size: 11px; margin-top: 4px; }
  .mp-log-toolbar {
    display: flex; align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
    padding: var(--space-3) var(--space-4);
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
  }
  .mp-log-toolbar-spacer { flex: 1; }
  .mp-log-stream {
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    overflow: hidden;
    font-family: var(--font-mono);
    font-size: 12px;
    max-height: 560px;
    overflow-y: auto;
    position: relative;
  }
  .mp-log-stream-header,
  .mp-log-row {
    display: grid;
    grid-template-columns: 100px 50px 40px 140px 1fr;
    padding: 7px var(--space-4);
    gap: var(--space-3);
    align-items: baseline;
    border-bottom: 1px solid var(--border-subtle);
  }
  .mp-log-stream-header {
    background: var(--surface-base);
    border-bottom: 1px solid var(--border-default);
    position: sticky; top: 0; z-index: 1;
    font-size: 10px;
    color: var(--text-tertiary);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 600;
  }
  .mp-log-row {
    color: var(--text-secondary);
    transition: background var(--dur-fast) var(--ease-out);
  }
  .mp-log-row:hover { background: var(--surface-hover); }
  .mp-log-row:last-child { border-bottom: none; }
  .mp-log-row.fresh { animation: log-flash var(--dur-base) var(--ease-out); }
  @keyframes log-flash {
    0% { background: rgba(139, 92, 246, 0.15); }
    100% { background: transparent; }
  }
  .mp-log-ts { color: var(--text-tertiary); font-size: 11px; }
  .mp-log-level {
    text-align: center;
    font-size: 10px; font-weight: 700;
    letter-spacing: 0.05em;
    padding: 2px 4px;
    border-radius: 3px;
  }
  .mp-log-level.info { color: var(--text-tertiary); }
  .mp-log-level.warn { color: var(--status-warn); background: rgba(245, 158, 11, 0.08); }
  .mp-log-level.error { color: var(--status-crit); background: rgba(239, 68, 68, 0.08); }
  .mp-log-rank { color: var(--text-tertiary); font-size: 11px; }
  .mp-log-run { color: var(--text-primary); font-weight: 500; font-size: 11px; }
  .mp-log-msg { color: var(--text-secondary); font-size: 12px; line-height: 1.5; }
  .mp-feature-table {
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-lg);
    overflow: hidden;
  }
  .mp-feature-table-header,
  .mp-feature-row-head {
    display: grid;
    grid-template-columns: 2fr 1fr 1.2fr 90px 1fr auto auto;
    align-items: center;
    padding: var(--space-4) var(--space-5);
    gap: var(--space-4);
  }
  .mp-feature-table-header {
    background: var(--surface-base);
    border-bottom: 1px solid var(--border-default);
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-weight: 600;
  }
  .mp-feature-row { border-bottom: 1px solid var(--border-subtle); }
  .mp-feature-row:last-child { border-bottom: none; }
  .mp-feature-row-head { cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
  .mp-feature-row-head:hover { background: var(--surface-hover); }
  .mp-feature-row-expand {
    padding: var(--space-4) var(--space-5) var(--space-5) calc(var(--space-5) + var(--space-4));
    background: var(--surface-base);
    border-top: 1px solid var(--border-subtle);
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: var(--space-5);
  }
  .mp-feature-expand-item { display: flex; flex-direction: column; gap: 4px; }
  .mp-feature-expand-lbl {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .mp-feature-expand-val {
    font-family: var(--font-mono);
    font-size: 14px; font-weight: 500;
    color: var(--text-primary);
    font-variant-numeric: tabular-nums;
  }
  .mp-feature-expand-note {
    font-size: 12px; color: var(--text-secondary);
    line-height: 1.5;
    grid-column: 1 / -1;
    margin-top: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--border-subtle);
  }
  .mp-feature-name { font-family: var(--font-mono); font-size: 13px; color: var(--text-primary); font-weight: 500; }
  .mp-feature-domain {
    font-family: var(--font-mono);
    font-size: 10px; color: var(--text-tertiary);
    text-transform: uppercase; letter-spacing: 0.08em;
  }
  .mp-feature-kl-cell { display: flex; align-items: center; gap: var(--space-3); }
  .mp-feature-kl-bar {
    flex: 1;
    height: 4px;
    background: var(--surface-active);
    border-radius: 2px;
    overflow: hidden;
  }
  .mp-feature-kl-fill {
    height: 100%; border-radius: 2px;
    transition: width var(--dur-base) var(--ease-out);
  }
  .mp-feature-kl-fill.ok { background: var(--status-ok); }
  .mp-feature-kl-fill.warn { background: var(--status-warn); }
  .mp-feature-kl-fill.crit { background: var(--status-crit); }
  .mp-feature-stat {
    font-family: var(--font-mono);
    font-size: 13px; color: var(--text-primary);
    font-variant-numeric: tabular-nums;
    min-width: 42px;
    text-align: right;
  }
  .mp-feature-stat.high { color: var(--status-warn); }
  .mp-feature-stat.critical { color: var(--status-crit); }
  .mp-feature-status { width: 8px; height: 8px; border-radius: 50%; }
  .mp-feature-status.ok { background: var(--status-ok); }
  .mp-feature-status.warning { background: var(--status-warn); }
  .mp-feature-status.critical { background: var(--status-crit); }
  .mp-feature-chevron {
    color: var(--text-tertiary);
    transition: transform var(--dur-base) var(--ease-out);
  }
  .mp-feature-chevron.open { transform: rotate(90deg); }
  .mp-feature-spark { height: 24px; }
  .mp-btn {
    display: inline-flex; align-items: center; gap: var(--space-2);
    padding: var(--space-2) var(--space-4);
    background: var(--surface-hover);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-family: var(--font-ui);
    font-size: 12px; font-weight: 500;
    cursor: pointer;
    transition: all var(--dur-base) var(--ease-out);
    text-decoration: none;
  }
  .mp-btn:hover { background: var(--surface-active); border-color: var(--border-strong); }
  .mp-btn.ghost { background: transparent; }
  .mp-btn.sm { padding: 5px var(--space-3); font-size: 11px; }
  .mp-btn.success-flash {
    background: rgba(16, 185, 129, 0.15);
    border-color: rgba(16, 185, 129, 0.4);
    color: var(--status-ok);
  }
  .mp-btn.primary {
    background: var(--brand-600);
    border-color: var(--brand-500);
    color: white;
  }
  .mp-btn.primary:hover {
    background: var(--brand-500);
    border-color: var(--brand-300);
  }
  .mp-filter-bar {
    display: flex; gap: var(--space-2);
    margin-bottom: var(--space-4);
    align-items: center;
    flex-wrap: wrap;
  }
  .mp-filter-input {
    flex: 1;
    min-width: 240px;
    display: flex; align-items: center; gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-tertiary);
    font-family: var(--font-mono);
    font-size: 11px;
    transition: border-color var(--dur-base) var(--ease-out);
  }
  .mp-filter-input:focus-within { border-color: var(--brand-500); box-shadow: none; }
  .mp-filter-input input {
    background: transparent; border: none; outline: none;
    color: var(--text-primary);
    font-family: inherit; font-size: inherit;
    flex: 1;
    min-width: 0;
  }
  .mp-filter-input input::placeholder { color: var(--text-tertiary); }
  .mp-filter-count {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .mp-filter-group {
    display: flex; gap: 2px;
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    padding: 2px;
  }
  .mp-filter-chip {
    padding: 4px var(--space-3);
    border-radius: 4px;
    font-family: var(--font-mono);
    font-size: 10px; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.06em;
    color: var(--text-tertiary);
    cursor: pointer;
    border: none; background: transparent;
    transition: all var(--dur-fast) var(--ease-out);
    white-space: nowrap;
  }
  .mp-filter-chip.active { background: var(--surface-hover); color: var(--text-primary); }
  .mp-insight-row {
    display: flex; align-items: center; gap: var(--space-3);
    font-size: 13px; color: var(--text-secondary);
    margin-top: var(--space-3);
  }
  .mp-insight-icon.ok { color: var(--status-ok); }
  .mp-insight-icon.warn { color: var(--status-warn); }
  .mp-insight-icon.crit { color: var(--status-crit); }
  .mp-toast {
    position: fixed;
    bottom: var(--space-6);
    right: var(--space-6);
    background: var(--surface-overlay);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    padding: var(--space-3) var(--space-4);
    display: flex; align-items: center; gap: var(--space-3);
    box-shadow: 0 12px 32px rgba(0,0,0,0.5);
    z-index: 100;
    font-size: 12px;
    color: var(--text-primary);
    animation: toast-in 200ms var(--ease-out);
    max-width: 360px;
  }
  .mp-toast-icon { color: var(--status-ok); flex-shrink: 0; }
  @keyframes toast-in {
    from { transform: translateY(8px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  .mp-ws-host { position: relative; margin: 0 0 var(--space-4); }
  .mp-ws-popover {
    position: absolute;
    top: calc(100% + 6px);
    left: 0; right: 0;
    background: var(--surface-overlay);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-md);
    padding: 6px;
    box-shadow: 0 16px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.02);
    z-index: 50;
    animation: ws-pop 160ms var(--ease-out);
  }
  @keyframes ws-pop {
    from { transform: translateY(-4px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  .mp-ws-popover-label {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    padding: var(--space-2) var(--space-3) var(--space-1);
  }
  .mp-ws-item {
    display: flex; align-items: center;
    gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    border: none;
    background: transparent;
    width: 100%;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: background var(--dur-fast) var(--ease-out);
    text-align: left;
  }
  .mp-ws-item:hover { background: var(--surface-hover); }
  .mp-ws-item-avatar {
    width: 26px; height: 26px;
    border-radius: var(--radius-sm);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-mono);
    font-size: 11px; font-weight: 700;
    color: white;
    flex-shrink: 0;
  }
  .mp-ws-item-text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .mp-ws-item-name {
    font-size: 12px; font-weight: 600;
    color: var(--text-primary);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    display: block;
  }
  .mp-ws-item-team {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    display: block;
  }
  .mp-ws-item-runs {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    padding: 2px 6px;
    background: var(--surface-active);
    border-radius: 4px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mp-ws-item-check { color: var(--brand-500); flex-shrink: 0; }
  .mp-ws-divider { height: 1px; background: var(--border-subtle); margin: 4px 0; }
  .mp-ws-item.muted .mp-ws-item-name { color: var(--text-secondary); font-weight: 500; }
  .mp-settings-shell {
    display: grid;
    grid-template-columns: 240px 1fr;
    gap: var(--space-6);
    align-items: flex-start;
  }
  .mp-settings-nav {
    background: var(--surface-raised);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-lg);
    padding: var(--space-3);
    position: sticky;
    top: var(--space-8);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .mp-settings-nav-group {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .mp-settings-nav-group + .mp-settings-nav-group {
    margin-top: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--border-subtle);
  }
  .mp-settings-nav-group-label {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 4px var(--space-3) var(--space-2);
  }
  .mp-settings-nav-group-label > span:first-child {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-weight: 600;
  }
  .mp-settings-nav-group-sub {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--text-tertiary);
    opacity: 0.7;
  }
  .mp-settings-nav-item {
    display: flex; align-items: center; gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    border: none;
    background: transparent;
    width: 100%;
    border-radius: var(--radius-sm);
    cursor: pointer;
    color: var(--text-secondary);
    font-family: var(--font-ui);
    font-size: 13px;
    font-weight: 500;
    text-align: left;
    transition: all var(--dur-fast) var(--ease-out);
  }
  .mp-settings-nav-item:hover { background: var(--surface-hover); color: var(--text-primary); }
  .mp-settings-nav-item.active { background: var(--surface-hover); color: var(--text-primary); }
  .mp-settings-nav-item > span:first-of-type { flex: 1; }
  .mp-settings-nav-pill {
    font-family: var(--font-mono);
    font-size: 9px;
    padding: 2px 6px;
    background: rgba(99,102,241,0.12);
    color: var(--brand-500);
    border-radius: 3px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    font-weight: 600;
  }
  .mp-settings-section { display: flex; flex-direction: column; gap: var(--space-4); }

  .mp-settings-panel-head-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-4);
    margin-bottom: var(--space-3);
  }
  .mp-settings-panel-subtitle {
    font-family: var(--font-ui);
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    margin-top: var(--space-3);
    margin-bottom: 4px;
  }
  .mp-settings-panel-desc-sm {
    font-size: 12px;
    color: var(--text-secondary);
    line-height: 1.5;
    margin-bottom: var(--space-3);
  }
  .mp-form-divider {
    height: 1px;
    background: var(--border-subtle);
    margin: var(--space-3) 0 var(--space-2);
  }

  /* Inputs */
  .mp-text-input {
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    padding: 7px 10px;
    color: var(--text-primary);
    font-family: var(--font-ui);
    font-size: 13px;
    transition: border-color var(--dur-fast) var(--ease-out);
    outline: none;
    width: 100%;
  }
  .mp-text-input:focus { border-color: var(--brand-500); }
  .mp-text-input:disabled { opacity: 0.5; cursor: not-allowed; }
  .mp-time-input {
    width: 90px;
    font-family: var(--font-mono);
    text-align: center;
  }
  .mp-textarea-mono {
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    padding: 8px 10px;
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 12px;
    resize: vertical;
    width: 100%;
    outline: none;
    transition: border-color var(--dur-fast) var(--ease-out);
  }
  .mp-textarea-mono:focus { border-color: var(--brand-500); }
  .mp-textarea-mono:disabled { opacity: 0.5; cursor: not-allowed; }
  .mp-search-input-wrap {
    position: relative;
    flex: 1;
    min-width: 200px;
  }
  .mp-search-icon {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-tertiary);
    pointer-events: none;
  }
  .mp-search-input { padding-left: 32px; }

  /* Routing toggle cells (interactive matrix) */
  .mp-routing-toggle {
    display: inline-flex; align-items: center; justify-content: center;
    width: 32px; height: 24px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-default);
    background: var(--surface-base);
    cursor: pointer;
    color: var(--text-tertiary);
    transition: all var(--dur-fast) var(--ease-out);
  }
  .mp-routing-toggle:hover:not(:disabled) { border-color: var(--border-strong); }
  .mp-routing-toggle.on {
    background: rgba(16,185,129,0.12);
    border-color: rgba(16,185,129,0.5);
    color: var(--status-ok);
  }
  .mp-routing-toggle.disabled, .mp-routing-toggle:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .mp-routing-dash {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
  }
  .mp-routing-note {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
    margin-top: var(--space-3);
    padding-top: var(--space-3);
    border-top: 1px solid var(--border-subtle);
  }

  /* Members */
  .mp-invite-block {
    background: rgba(99,102,241,0.04);
    border: 1px solid rgba(99,102,241,0.2);
    border-radius: var(--radius-md);
    padding: var(--space-4);
    margin-bottom: var(--space-4);
  }
  .mp-invite-grid {
    display: grid;
    grid-template-columns: 1fr auto auto;
    gap: var(--space-3);
    align-items: center;
  }
  .mp-invite-help {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
    margin-top: var(--space-3);
    padding-top: var(--space-3);
    border-top: 1px dashed var(--border-subtle);
  }
  .mp-members-table {
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    overflow: hidden;
  }
  .mp-members-header {
    display: grid;
    grid-template-columns: 2fr 120px 110px 110px 50px;
    gap: var(--space-4);
    padding: var(--space-3) var(--space-4);
    background: var(--surface-base);
    border-bottom: 1px solid var(--border-subtle);
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .mp-member-row {
    display: grid;
    grid-template-columns: 2fr 120px 110px 110px 50px;
    gap: var(--space-4);
    padding: var(--space-3) var(--space-4);
    align-items: center;
    border-bottom: 1px solid var(--border-subtle);
    transition: background var(--dur-fast) var(--ease-out);
  }
  .mp-member-row:last-child { border-bottom: none; }
  .mp-member-row:hover { background: var(--surface-hover); }
  .mp-member-identity { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .mp-member-avatar {
    width: 32px; height: 32px;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 600;
    color: white;
    flex-shrink: 0;
  }
  .mp-member-name-block { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .mp-member-name {
    font-size: 13px;
    color: var(--text-primary);
    font-weight: 500;
    display: flex; align-items: center; gap: 8px;
  }
  .mp-member-you {
    font-family: var(--font-mono);
    font-size: 9px;
    color: var(--brand-500);
    background: rgba(99,102,241,0.12);
    padding: 1px 6px;
    border-radius: 3px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 600;
  }
  .mp-member-email {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .mp-member-meta {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
  }
  .mp-role-select {
    font-family: var(--font-mono);
    font-size: 11px;
    padding: 4px 8px;
    width: 100%;
  }
  .mp-role-badge {
    display: inline-block;
    font-family: var(--font-mono);
    font-size: 10px;
    padding: 3px 8px;
    border-radius: 3px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 600;
  }
  .mp-role-badge.admin { background: rgba(99,102,241,0.12); color: var(--brand-500); }
  .mp-role-badge.editor { background: rgba(16,185,129,0.12); color: var(--status-ok); }
  .mp-role-badge.viewer { background: var(--surface-active); color: var(--text-tertiary); }
  .mp-role-legend {
    display: flex; flex-wrap: wrap;
    gap: var(--space-4);
    padding-top: var(--space-3);
    margin-top: var(--space-3);
    border-top: 1px solid var(--border-subtle);
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.04em;
  }

  /* SSO/security */
  .mp-sso-card {
    background: var(--surface-base);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    padding: var(--space-4);
    margin-bottom: var(--space-3);
  }
  .mp-sso-head {
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: var(--space-3);
  }
  .mp-sso-provider { display: flex; align-items: center; gap: 12px; }
  .mp-sso-provider-badge {
    width: 36px; height: 36px;
    border-radius: var(--radius-sm);
    background: linear-gradient(135deg, #007dc1, #003e6b);
    color: white;
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-mono);
    font-size: 14px;
    font-weight: 700;
  }
  .mp-sso-name { font-size: 14px; font-weight: 600; color: var(--text-primary); }
  .mp-sso-meta { font-family: var(--font-mono); font-size: 11px; color: var(--text-tertiary); }
  .mp-sso-meta-row {
    display: flex; align-items: center; gap: var(--space-3);
    padding-top: var(--space-3);
    border-top: 1px solid var(--border-subtle);
    font-size: 12px;
  }
  .mp-form-label-inline {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    flex-shrink: 0;
    width: 110px;
  }
  .mp-code-inline {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
    background: var(--surface-active);
    padding: 4px 8px;
    border-radius: var(--radius-sm);
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .mp-domain-chips { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .mp-domain-chip {
    font-family: var(--font-mono);
    font-size: 11px;
    padding: 4px 10px;
    background: var(--surface-active);
    color: var(--text-secondary);
    border-radius: 100px;
    border: 1px solid var(--border-subtle);
  }

  /* Audit log */
  .mp-audit-toolbar {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    margin-bottom: var(--space-3);
    flex-wrap: wrap;
  }
  .mp-audit-list {
    display: flex; flex-direction: column;
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    overflow: hidden;
  }
  .mp-audit-row {
    display: grid;
    grid-template-columns: 100px 1fr auto;
    gap: var(--space-4);
    padding: var(--space-3) var(--space-4);
    align-items: flex-start;
    border-bottom: 1px solid var(--border-subtle);
    transition: background var(--dur-fast) var(--ease-out);
  }
  .mp-audit-row:last-child { border-bottom: none; }
  .mp-audit-row:hover { background: var(--surface-hover); }
  .mp-audit-cat {
    display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--font-mono);
    font-size: 10px;
    padding: 3px 8px;
    border-radius: 3px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 600;
    width: fit-content;
  }
  .mp-audit-cat.alert { background: rgba(245,158,11,0.12); color: var(--status-warn); }
  .mp-audit-cat.token { background: rgba(99,102,241,0.12); color: var(--brand-500); }
  .mp-audit-cat.integration { background: rgba(6,182,212,0.12); color: var(--data-2); }
  .mp-audit-cat.member { background: rgba(16,185,129,0.12); color: var(--status-ok); }
  .mp-audit-cat.workspace { background: var(--surface-active); color: var(--text-secondary); }
  .mp-audit-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .mp-audit-headline {
    font-size: 13px;
    color: var(--text-primary);
    line-height: 1.5;
  }
  .mp-audit-actor {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-primary);
  }
  .mp-audit-action { color: var(--text-secondary); }
  .mp-audit-target {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-primary);
  }
  .mp-audit-details {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
    line-height: 1.4;
  }
  .mp-audit-ts {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
    flex-shrink: 0;
    white-space: nowrap;
  }
  .mp-form-row {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: var(--space-5);
    padding: var(--space-4) 0;
    border-bottom: 1px solid var(--border-subtle);
  }
  .mp-form-row:last-child { border-bottom: none; }
  .mp-form-label-block { display: flex; flex-direction: column; gap: 4px; }
  .mp-form-label { font-size: 13px; font-weight: 500; color: var(--text-primary); }
  .mp-form-help { font-size: 12px; color: var(--text-secondary); line-height: 1.5; }
  .mp-toggle {
    width: 36px; height: 20px;
    background: var(--surface-active);
    border: 1px solid var(--border-default);
    border-radius: 100px;
    position: relative;
    cursor: pointer;
    transition: all var(--dur-base) var(--ease-out);
    flex-shrink: 0;
    padding: 0;
  }
  .mp-toggle::after {
    content: '';
    position: absolute;
    top: 1px; left: 1px;
    width: 16px; height: 16px;
    background: var(--text-secondary);
    border-radius: 50%;
    transition: all var(--dur-base) var(--ease-out);
  }
  .mp-toggle.on { background: var(--brand-500); border-color: var(--brand-500); }
  .mp-toggle.on::after { left: 17px; background: white; }
  .mp-seg {
    display: flex; gap: 2px;
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    padding: 2px;
    flex-shrink: 0;
  }
  .mp-seg-btn {
    padding: 5px 12px;
    border-radius: 4px;
    border: none;
    background: transparent;
    color: var(--text-tertiary);
    font-family: var(--font-mono);
    font-size: 11px; font-weight: 600;
    text-transform: uppercase; letter-spacing: 0.06em;
    cursor: pointer;
    transition: all var(--dur-fast) var(--ease-out);
    white-space: nowrap;
  }
  .mp-seg-btn.active { background: var(--surface-hover); color: var(--text-primary); }
  .mp-select {
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 12px;
    padding: 6px var(--space-3);
    cursor: pointer;
    min-width: 140px;
    appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6' fill='none'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%23a1a1aa' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 10px center;
    padding-right: 28px;
  }
  .mp-select:focus { outline: none; border-color: var(--brand-500); }
  .mp-text-input {
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-sm);
    color: var(--text-primary);
    font-family: var(--font-mono);
    font-size: 12px;
    padding: 6px var(--space-3);
    min-width: 200px;
  }
  .mp-text-input:focus { outline: none; border-color: var(--brand-500); }
  .mp-text-input::placeholder { color: var(--text-tertiary); }
  .mp-routing-table {
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    overflow: hidden;
    margin-top: var(--space-3);
  }
  .mp-routing-header,
  .mp-routing-row {
    display: grid;
    grid-template-columns: 120px repeat(3, 1fr);
    align-items: center;
    padding: var(--space-3) var(--space-4);
    gap: var(--space-3);
  }
  .mp-routing-header {
    background: var(--surface-overlay);
    border-bottom: 1px solid var(--border-default);
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-weight: 600;
  }
  .mp-routing-row { border-bottom: 1px solid var(--border-subtle); }
  .mp-routing-row:last-child { border-bottom: none; }
  .mp-routing-severity {
    display: flex; align-items: center; gap: var(--space-2);
    font-family: var(--font-mono);
    font-size: 12px;
    font-weight: 600;
  }
  .mp-routing-severity.critical { color: var(--status-crit); }
  .mp-routing-severity.warning  { color: var(--status-warn); }
  .mp-routing-severity.info     { color: var(--status-info); }
  .mp-routing-cell { display: flex; align-items: center; gap: var(--space-2); }
  .mp-int-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-3);
    margin-top: var(--space-3);
  }
  .mp-int-card {
    padding: var(--space-4);
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .mp-int-head { display: flex; justify-content: space-between; align-items: flex-start; }
  .mp-int-name { font-size: 14px; font-weight: 600; color: var(--text-primary); }
  .mp-int-meta {
    font-family: var(--font-mono);
    font-size: 11px; color: var(--text-tertiary);
    margin-top: 2px;
  }
  .mp-int-status {
    font-family: var(--font-mono);
    font-size: 10px;
    padding: 3px 8px;
    border-radius: 100px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-weight: 600;
  }
  .mp-int-status.connected { background: rgba(16, 185, 129, 0.1); color: var(--status-ok); border: 1px solid rgba(16, 185, 129, 0.25); }
  .mp-int-status.disconnected { background: var(--surface-overlay); color: var(--text-tertiary); border: 1px solid var(--border-default); }
  .mp-token-table {
    background: var(--surface-base);
    border: 1px solid var(--border-default);
    border-radius: var(--radius-md);
    overflow: hidden;
    margin-top: var(--space-3);
  }
  .mp-token-header,
  .mp-token-row {
    display: grid;
    grid-template-columns: 1.2fr 100px 100px 100px auto;
    align-items: center;
    padding: var(--space-3) var(--space-4);
    gap: var(--space-4);
  }
  .mp-token-header {
    background: var(--surface-overlay);
    border-bottom: 1px solid var(--border-default);
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-tertiary);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-weight: 600;
  }
  .mp-token-row { border-bottom: 1px solid var(--border-subtle); }
  .mp-token-row:last-child { border-bottom: none; }
  .mp-token-name {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-primary);
    font-weight: 500;
  }
  .mp-token-secret {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-tertiary);
    margin-top: 2px;
    letter-spacing: 0.05em;
  }
  .mp-token-meta {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--text-secondary);
  }
  .mp-token-perm {
    font-family: var(--font-mono);
    font-size: 10px;
    padding: 2px 6px;
    background: var(--surface-overlay);
    border: 1px solid var(--border-default);
    border-radius: 4px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-secondary);
    width: fit-content;
  }
  .mp-token-perm.write { color: var(--brand-300); border-color: rgba(196, 181, 253, 0.25); }
  .mp-btn.danger {
    background: transparent;
    color: var(--status-crit);
    border-color: rgba(239, 68, 68, 0.3);
  }
  .mp-btn.danger:hover { background: rgba(239, 68, 68, 0.08); }
  .mp-settings-panel-title {
    font-family: var(--font-display);
    font-size: 18px; font-weight: 500; line-height: 1.1;
    letter-spacing: -0.02em;
    color: var(--text-primary);
    margin-bottom: 4px;
  }
  .mp-settings-panel-desc {
    font-size: 12px; color: var(--text-secondary);
    margin-bottom: var(--space-5);
  }
  .mp-modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: fade-in 160ms var(--ease-out);
  }
  @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
  .mp-modal {
    background: var(--surface-raised);
    border: 1px solid var(--border-strong);
    border-radius: var(--radius-lg);
    padding: var(--space-6);
    max-width: 500px;
    width: 90%;
    box-shadow: 0 24px 60px rgba(0,0,0,0.6);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    animation: modal-in 180ms var(--ease-out);
  }
  @keyframes modal-in {
    from { transform: translateY(-12px) scale(0.97); opacity: 0; }
    to { transform: translateY(0) scale(1); opacity: 1; }
  }
  .mp-modal-title {
    font-family: var(--font-display);
    font-size: 18px;
    font-weight: 500;
    color: var(--text-primary);
    letter-spacing: -0.02em;
  }
  .mp-modal-body {
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.6;
  }
  .mp-modal-actions {
    display: flex;
    gap: var(--space-2);
    justify-content: flex-end;
    margin-top: var(--space-2);
  }
  ::-webkit-scrollbar { width: 8px; height: 8px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border-default); border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--border-strong); }

  /* Mobile scaffolding — hidden on desktop by default */
  .mp-mobile-bar,
  .mp-mobile-backdrop,
  .mp-mobile-close { display: none; }

  /* ═══════ RESPONSIVE: mobile (≤768px) ═══════ */
  @media (max-width: 768px) {
    /* Single-column app; sidebar becomes a slide-in drawer */
    .mp-app { grid-template-columns: 1fr; }

    /* Top bar */
    .mp-mobile-bar {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-4);
      background: var(--surface-raised);
      border-bottom: 1px solid var(--border-default);
      position: sticky;
      top: 0;
      z-index: 40;
    }
    .mp-mobile-bar-btn {
      background: transparent;
      border: 1px solid var(--border-default);
      color: var(--text-primary);
      padding: 6px 8px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
    }
    .mp-mobile-bar-btn:hover { background: var(--surface-hover); }
    .mp-mobile-bar-brand {
      font-family: var(--font-display);
      font-size: 14px;
      font-weight: 600;
      color: var(--text-primary);
      letter-spacing: -0.02em;
    }
    .mp-mobile-bar-page {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-tertiary);
      letter-spacing: 0.02em;
      margin-left: auto;
      text-transform: lowercase;
    }

    /* Sidebar as drawer */
    .mp-sidebar {
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: 260px;
      max-width: 85vw;
      z-index: 60;
      transform: translateX(-100%);
      transition: transform 200ms var(--ease-out);
      height: 100vh;
    }
    .mp-sidebar.open { transform: translateX(0); }

    .mp-mobile-backdrop {
      display: block;
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
      z-index: 50;
      animation: toast-in 180ms var(--ease-out);
    }
    .mp-mobile-close {
      display: flex;
      position: absolute;
      top: 10px;
      right: 10px;
      background: transparent;
      border: 1px solid var(--border-default);
      color: var(--text-primary);
      padding: 4px 6px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      align-items: center;
    }

    /* Main content tighter padding */
    .mp-main { padding: var(--space-4); overflow-x: hidden; }

    /* Page titles scale down */
    .mp-page-title { font-size: 22px; }
    .mp-panel { padding: var(--space-4) 0; }
    .mp-panel.hero { padding: var(--space-4) 0; }

    /* Status banner stacks */
    .mp-cockpit-banner {
      grid-template-columns: 1fr;
      padding: var(--space-4) 0;
      gap: var(--space-3);
    }
    .mp-cockpit-banner-actions { justify-content: flex-start; flex-wrap: wrap; }
    .mp-cockpit-banner-headline { font-size: 18px; }

    /* Vital signs strip: 5 cols → 2 cols */
    .mp-vitals-strip { grid-template-columns: repeat(2, 1fr); }
    .mp-vital-cell { border-left: 1px solid var(--border-subtle); }
    .mp-vital-cell:nth-child(odd) { border-left: none; }
    .mp-vital-cell:nth-child(n+3) { border-top: 1px solid var(--border-subtle); }

    /* Run health grid: 4 → 2 */
    .mp-stat-row { grid-template-columns: repeat(2, 1fr); }

    /* Fleet row: simplify — drop progress, config, throughput columns on phone */
    .mp-fleet-row {
      grid-template-columns: 10px 1fr auto 10px;
      gap: var(--space-2);
      padding: var(--space-3);
    }
    .mp-fleet-progress,
    .mp-fleet-throughput,
    .mp-fleet-signals { display: none; }

    /* Historical row simplifies */
    .mp-historical-row {
      grid-template-columns: auto 1fr auto;
      padding: var(--space-3);
    }

    /* Fused timeline strips shorter */
    .mp-fused-strip { min-height: 70px; }
    .mp-fused-strip-label { min-width: 60px; }

    /* Page header */
    .mp-page-header { flex-direction: column; align-items: flex-start; gap: var(--space-2); }

    /* Run pill full-width */
    .mp-run-pill-wrap {
      flex-direction: column;
      align-items: stretch;
      gap: var(--space-2);
    }
    .mp-run-pill { justify-content: space-between; }

    /* Rack rows restack */
    .mp-rack-rank-row {
      grid-template-columns: 1fr auto;
      grid-template-areas:
        "id    z"
        "head  head"
        "chart chart";
      gap: var(--space-2);
    }
    .mp-rack-rank-row .mp-rank-row-id-block { grid-area: id; }
    .mp-rack-rank-row .mp-rank-z            { grid-area: z; }
    .mp-rack-rank-row .mp-rank-row-headline { grid-area: head; }
    .mp-rack-rank-row .mp-rsl-block         { grid-area: chart; }

    /* Journal + alerts tighter */
    .mp-journal-entry { padding: var(--space-3); }
    .mp-journal-compose { padding: var(--space-3); }
    .mp-alert-row { padding: var(--space-3); gap: var(--space-2); }

    /* Workspace team text hides if cramped */
    .mp-workspace-team { display: none; }

    /* Toast spans the bottom */
    .mp-toast {
      left: var(--space-3);
      right: var(--space-3);
      bottom: var(--space-3);
      max-width: none;
    }

    .recharts-wrapper { max-width: 100%; }
  }

  /* ═══════ NARROW PHONES (≤420px) ═══════ */
  @media (max-width: 420px) {
    .mp-vitals-strip { grid-template-columns: 1fr; }
    .mp-vital-cell { border-left: none; border-top: 1px solid var(--border-subtle); }
    .mp-vital-cell:first-child { border-top: none; }
    .mp-stat-row { grid-template-columns: 1fr; }
    .mp-main { padding: var(--space-3); }
  }
`;

/* ═══════ PRIMITIVES ═══════ */

const HealthPill = ({ status, label = null }) => {
  const Icon =
    status === 'healthy' || status === 'completed' ? CheckCircle2
    : status === 'attention' ? AlertTriangle
    : status === 'cancelled' ? XCircle
    : XCircle;
  const defaultLabel =
    status === 'healthy' ? 'HEALTHY'
    : status === 'attention' ? 'ATTENTION'
    : status === 'critical' ? 'CRITICAL'
    : status === 'completed' ? 'COMPLETED'
    : status === 'failed' ? 'FAILED'
    : status === 'cancelled' ? 'CANCELLED'
    : 'UNKNOWN';
  return (
    <span className={`mp-health-pill ${status}`}>
      <Icon className="mp-health-pill-icon" strokeWidth={2.5} />
      {label || defaultLabel}
    </span>
  );
};

const StatCell = ({ label, value, unit = null, detail = null, delta = null, deltaDir = null, loading = false }) => (
  <div className="mp-stat-cell">
    <span className="mp-stat-lbl">{label}</span>
    {loading ? (
      <div className="mp-skeleton" style={{ height: 28, width: '60%' }} />
    ) : (
      <span className="mp-stat-val">
        {value}
        {unit && <span className="unit">{unit}</span>}
      </span>
    )}
    {!loading && (detail || delta) && (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
        {detail && <span className="mp-stat-detail">{detail}</span>}
        {delta && <span className={`mp-stat-delta ${deltaDir || 'neutral'}`}>{delta}</span>}
      </div>
    )}
  </div>
);

const PageHeader = ({ title, subtitle = null, meta = null }) => (
  <div className="mp-page-header">
    <div className="mp-page-header-text">
      <h1 className="mp-page-title">{title}</h1>
      {subtitle && <p className="mp-page-sub">{subtitle}</p>}
    </div>
    {meta && <div className="mp-meta-strip">{meta}</div>}
  </div>
);

const Panel = ({ title = null, description = null, action = null, hero = false, children }) => (
  <div className={`mp-panel ${hero ? 'hero' : ''}`}>
    {(title || description || action) && (
      <div className="mp-panel-header">
        <div className="mp-panel-title-block">
          {title && <h2 className="mp-panel-title">{title}</h2>}
          {description && <p className="mp-panel-desc">{description}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </div>
);

const RunStripStat = ({ label, value, secondary = null }) => (
  <div className="mp-run-strip-stat">
    <span className="mp-stat-lbl">{label}</span>
    <span className="mp-run-strip-stat-val">{value}</span>
    {secondary && <span className="mp-run-strip-stat-secondary">{secondary}</span>}
  </div>
);

const ChartTooltip = ({ active, payload, label, formatter, xLabel = 'step' }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="mp-tip">
      <div className="mp-tip-ts">{xLabel} {typeof label === 'number' ? label.toLocaleString() : label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="mp-tip-row">
          <span className="mp-tip-name">
            <span className="mp-tip-dot" style={{ background: entry.color || entry.stroke || entry.fill }} />
            {entry.name || entry.dataKey}
          </span>
          <span className="mp-tip-val">
            {formatter
              ? formatter(entry.value, entry.dataKey)
              : (entry.value === null || entry.value === undefined ? '—' : entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

const Sparkline = ({ data, color }) => {
  const chartData = useMemo(() => data.map((v, i) => ({ i, v })), [data]);
  return (
    <div className="mp-feature-spark">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
          <YAxis hide domain={[0, Math.max(1.5, Math.max(...data) * 1.1)]} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const VitalSparkline = ({ data, color }) => {
  return (
    <div className="mp-vital-spark">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <Line type="monotone" dataKey="y" stroke={color} strokeWidth={1.5} dot={false} isAnimationActive={false} />
          <YAxis hide domain={['auto', 'auto']} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const ActionIcon = ({ name, size = 12 }) => {
  if (name === 'wrench') return <Wrench size={size} />;
  if (name === 'rotate') return <RotateCw size={size} />;
  if (name === 'external') return <ExternalLink size={size} />;
  return null;
};

const Avatar = ({ member, size = 32 }) => (
  <div
    className={`mp-journal-avatar ${member.role === 'auto' ? 'system' : ''}`}
    style={{
      background: member.role === 'auto' ? undefined : member.gradient,
      width: size,
      height: size,
      fontSize: size <= 24 ? 9 : 11,
    }}
    title={member.name}
  >
    {member.role === 'auto' ? <Bot size={size * 0.5} /> : member.initials}
  </div>
);

/* ═══════ COCKPIT ═══════ */

const VITAL_KEYS = ['loss', 'evalGap', 'gradNorm', 'throughput', 'liveRanks'];

const sparklineColorForSeverity = (severity) => {
  if (severity === 'crit') return 'var(--status-crit)';
  if (severity === 'major') return 'var(--status-warn)';
  if (severity === 'minor') return 'var(--status-warn)';
  return 'var(--brand-500)';
};

const formatVitalValue = (key, val) => {
  if (key === 'loss' || key === 'gradNorm' || key === 'evalGap') return val.toFixed(3);
  if (key === 'throughput') return val.toLocaleString(undefined, { maximumFractionDigits: 0 });
  if (key === 'liveRanks') return val;
  return val;
};

const VitalSignsStrip = () => (
  <div className="mp-vitals-strip">
    {VITAL_KEYS.map(key => {
      const v = vitalSigns[key];
      return (
        <div key={key} className={`mp-vital-cell severity-${v.severity}`}>
          <span className="mp-vital-label">{v.label}</span>
          <div className="mp-vital-value">
            <span className="mp-vital-current">{formatVitalValue(key, v.current)}</span>
            {v.unit && <span className="mp-vital-unit">{v.unit}</span>}
          </div>
          <VitalSparkline data={v.spark} color={sparklineColorForSeverity(v.severity)} />
          <span className="mp-vital-detail">{v.detail}</span>
        </div>
      );
    })}
  </div>
);

const StatusBanner = ({ status, run, onNavigate }) => {
  const Icon = status === 'healthy' ? CheckCircle2 : status === 'attention' ? AlertTriangle : XCircle;
  const headline = status === 'healthy' ? 'Healthy' : status === 'attention' ? 'Attention' : 'Critical';

  // Derive concern from worst sub-signal — single source of truth
  const concernText = useMemo(() => {
    const sigs = run.subSignals || {};
    const order = { crit: 3, major: 2, minor: 1, ok: 0 };
    const sigDescriptors = {
      gradients: 'gradient norm elevated',
      throughput: 'throughput regression',
      stragglers: 'straggler ranks detected',
      dataPipeline: 'data pipeline stalls',
      evalGap: 'eval/train gap widening',
      checkpointing: 'checkpoint write degraded',
    };
    const worst = Object.entries(sigs)
      .filter(([, s]) => order[s] >= 2)
      .sort(([, a], [, b]) => order[b] - order[a])[0];
    if (!worst) return 'no active concerns';
    return sigDescriptors[worst[0]] || `${worst[0]} flagged`;
  }, [run.subSignals]);

  return (
    <div className={`mp-cockpit-banner ${status}`}>
      <div className="mp-cockpit-banner-status">
        <div className="mp-cockpit-status-icon">
          <Icon size={22} strokeWidth={2.5} />
        </div>
      </div>
      <div className="mp-cockpit-banner-text">
        <div className="mp-cockpit-banner-headline">
          {headline} · <strong>{run.id}</strong>
        </div>
        <div className="mp-cockpit-banner-meta">
          step <strong>{run.step.toLocaleString()}</strong> of {run.totalSteps.toLocaleString()} · ETA <strong>{run.eta}</strong> · <strong>{run.hoursSinceLastIncident}h</strong> since last incident · {concernText}
        </div>
      </div>
      <div className="mp-cockpit-banner-actions">
        <button className="mp-btn ghost" onClick={() => onNavigate && onNavigate('journal')}>
          <BookOpen size={12} />Open journal
        </button>
        <a className="mp-btn ghost" href="https://mlflow.org" target="_blank" rel="noopener noreferrer">
          <ExternalLink size={12} />Analyze in MLflow
        </a>
      </div>
    </div>
  );
};

const FusedTimeline = ({ activeMetrics, setActiveMetrics }) => {
  const data = fusedTimeline;
  const metricConfig = {
    loss:           { label: 'Loss',         color: 'var(--brand-500)',   kind: 'line', strokeWidth: 2,   dash: null,    yFmt: (v) => v?.toFixed?.(3) ?? v },
    gradNorm:       { label: 'Grad norm',    color: 'var(--data-3)',      kind: 'line', strokeWidth: 1.8, dash: null,    yFmt: (v) => v?.toFixed?.(3) ?? v },
    gpuTemp:        { label: 'GPU temp',     color: 'var(--data-4)',      kind: 'line', strokeWidth: 1.6, dash: null,    yFmt: (v) => `${v?.toFixed?.(0) ?? v}°` },
    dataloaderStallMs: { label: 'DL stall',  color: 'var(--data-5)',      kind: 'line', strokeWidth: 1.6, dash: null,    yFmt: (v) => `${v?.toFixed?.(0) ?? v}ms` },
    nvlinkErrors:   { label: 'NVLink err',   color: 'var(--status-crit)', kind: 'bar',  strokeWidth: 0,   dash: null,    yFmt: (v) => v?.toFixed?.(0) ?? v },
    throughputTokSec: { label: 'Throughput', color: 'var(--data-2)',      kind: 'line', strokeWidth: 1.6, dash: null,    yFmt: (v) => `${(v / 1000)?.toFixed?.(1) ?? v}k` },
  };
  const flagSteps = journalEntries
    .filter(e => e.step > 0 && e.step <= data[data.length - 1].step + 100)
    .filter(e => e.step >= data[0].step - 100);

  const xDomain = ['dataMin', 'dataMax'];

  const renderStrip = (key, isLast) => {
    const cfg = metricConfig[key];
    const stripHeight = 78;
    return (
      <div key={key} className="mp-fused-strip">
        <div className="mp-fused-strip-label" style={{ borderLeftColor: cfg.color }}>
          <span className="mp-fused-strip-name">{cfg.label}</span>
          <span className="mp-fused-strip-val" style={{ color: cfg.color }}>
            {cfg.yFmt(data[data.length - 1][key])}
          </span>
        </div>
        <ResponsiveContainer width="100%" height={isLast ? stripHeight + 22 : stripHeight}>
          <ComposedChart data={data} margin={{ top: 4, right: 16, bottom: isLast ? 22 : 0, left: 0 }}>
            <CartesianGrid stroke="#1e1e24" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="step"
              domain={xDomain}
              type="number"
              tick={isLast ? { fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#71717a' } : false}
              tickLine={false}
              axisLine={{ stroke: '#27272f' }}
              tickFormatter={(v) => v >= 1000 ? `${v / 1000}k` : v}
              hide={!isLast}
            />
            <YAxis
              tick={{ fontFamily: 'JetBrains Mono', fontSize: 9, fill: '#71717a' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => cfg.yFmt(v)}
              width={56}
              tickCount={3}
            />
            <Tooltip
              content={<ChartTooltip xLabel="step" formatter={(v) => cfg.yFmt(v)} />}
              cursor={{ stroke: '#52525b', strokeDasharray: '2 4', strokeWidth: 1 }}
            />
            <ReferenceArea x1={3900} x2={4100} fill="#f59e0b" fillOpacity={0.06} stroke="#f59e0b" strokeOpacity={0.2} strokeDasharray="3 3" />
            {flagSteps.slice(0, 8).map((flag, i) => (
              <ReferenceLine
                key={i}
                x={flag.step}
                stroke="var(--brand-300)"
                strokeOpacity={0.25}
                strokeDasharray="2 2"
              />
            ))}
            {cfg.kind === 'line' ? (
              <Line type="monotone" dataKey={key} stroke={cfg.color} strokeWidth={cfg.strokeWidth} dot={false} isAnimationActive={false} />
            ) : (
              <Bar dataKey={key} fill={cfg.color} fillOpacity={0.75} isAnimationActive={false} />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    );
  };

  const visibleKeys = Object.keys(metricConfig).filter(k => activeMetrics.includes(k));

  return (
    <div className="mp-fused-timeline">
      <div className="mp-fused-toolbar">
        <div className="mp-fused-metric-toggles">
          {Object.entries(metricConfig).map(([key, cfg]) => {
            const on = activeMetrics.includes(key);
            return (
              <button
                key={key}
                className={`mp-metric-toggle ${on ? 'on' : ''}`}
                onClick={() => {
                  if (on) setActiveMetrics(activeMetrics.filter(k => k !== key));
                  else setActiveMetrics([...activeMetrics, key]);
                }}
              >
                <span className="mp-metric-toggle-dot" style={{ background: cfg.color }} />
                {cfg.label}
              </button>
            );
          })}
        </div>
        <span className="mp-fused-cursor-info">
          small multiples · shared step axis · {flagSteps.length} journal flags · annealing band 3.9k–4.1k
        </span>
      </div>
      {visibleKeys.length === 0 ? (
        <div className="mp-empty" style={{ padding: 'var(--space-6)' }}>
          No metrics selected. Click a chip above to add a strip.
        </div>
      ) : (
        <div className="mp-fused-strips">
          {visibleKeys.map((key, i) => renderStrip(key, i === visibleKeys.length - 1))}
        </div>
      )}
    </div>
  );
};

const AnomalyFeedRow = ({ anomaly, onClick }) => (
  <div className="mp-anomaly-row" onClick={onClick} role="button" tabIndex={0}>
    <span className={`mp-anomaly-sev ${anomaly.severity}`} />
    <span className="mp-anomaly-step">step {anomaly.step.toLocaleString()}</span>
    <div className="mp-anomaly-content">
      <span className="mp-anomaly-title">{anomaly.title}</span>
      <span className="mp-anomaly-detail">{anomaly.detail}</span>
    </div>
    <span className="mp-anomaly-time">{anomaly.ts}</span>
  </div>
);

const StepAnatomy = () => {
  const phases = [
    { id: 'data', label: 'DATA', value: 8, pct: 9.4, cls: 'data' },
    { id: 'fwd',  label: 'FWD',  value: 28, pct: 32.9, cls: 'fwd' },
    { id: 'bwd',  label: 'BWD',  value: 46, pct: 54.1, cls: 'bwd' },
    { id: 'opt',  label: 'OPT',  value: 3, pct: 3.5, cls: 'opt' },
  ];
  const total = phases.reduce((s, p) => s + p.value, 0);
  return (
    <>
      <div className="mp-anatomy-bar">
        {phases.map(p => (
          <div key={p.id} className={`mp-anatomy-seg ${p.cls}`} style={{ flexGrow: p.value }}>
            <span className="mp-aseg-lbl">{p.label}</span>
            <span className="mp-aseg-val">{p.value}ms</span>
          </div>
        ))}
      </div>
      <div className="mp-anatomy-ticks">
        <div className="mp-anatomy-tick" style={{ left: '0%' }}>
          <span className="mp-anatomy-tick-mark" />
          <span className="mp-anatomy-tick-lbl">0ms</span>
        </div>
        <div className="mp-anatomy-tick" style={{ left: '50%' }}>
          <span className="mp-anatomy-tick-mark" />
          <span className="mp-anatomy-tick-lbl">{Math.round(total / 2)}ms</span>
        </div>
        <div className="mp-anatomy-tick" style={{ left: '100%' }}>
          <span className="mp-anatomy-tick-mark" />
          <span className="mp-anatomy-tick-lbl">{total}ms</span>
        </div>
      </div>
      <div className="mp-anatomy-legend">
        {phases.map(p => (
          <div key={p.id} className="mp-alegend-item">
            <span className={`mp-alegend-dot ${p.cls}`} />
            <span className="mp-alegend-name">{p.id === 'opt' ? 'Optimizer' : p.id === 'fwd' ? 'Forward' : p.id === 'bwd' ? 'Backward' : 'Data'}</span>
            <span className="mp-alegend-pct">{p.pct.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </>
  );
};

const PhaseTimingHistory = () => (
  <ResponsiveContainer width="100%" height={140}>
    <LineChart data={phaseTimingHistory} margin={{ top: 8, right: 16, bottom: 8, left: 0 }}>
      <CartesianGrid stroke="#1e1e24" strokeDasharray="2 4" vertical={false} />
      <XAxis dataKey="step" tick={{ fontFamily: 'JetBrains Mono', fontSize: 10, fill: '#71717a' }} tickLine={false} axisLine={{ stroke: '#27272f' }} />
      <YAxis tick={{ fontFamily: 'JetBrains Mono', fontSize: 10, fill: '#71717a' }} tickLine={false} axisLine={{ stroke: '#27272f' }} />
      <Tooltip content={<ChartTooltip xLabel="step" formatter={(v) => `${v.toFixed(1)}ms`} />} />
      <Line type="monotone" dataKey="data" stroke="#71717a" strokeWidth={1.5} dot={false} isAnimationActive={false} />
      <Line type="monotone" dataKey="forward" stroke="var(--brand-700)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
      <Line type="monotone" dataKey="backward" stroke="var(--brand-500)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
      <Line type="monotone" dataKey="optimizer" stroke="var(--data-2)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
    </LineChart>
  </ResponsiveContainer>
);

const CockpitPage = ({ onToast, onNavigate }) => {
  const status = deriveStatus(THE_RUN.subSignals);
  const [activeMetrics, setActiveMetrics] = useState(['loss', 'gradNorm', 'gpuTemp', 'dataloaderStallMs', 'nvlinkErrors']);
  const [feedFilter, setFeedFilter] = useState('all');

  const filteredFeed = useMemo(() => {
    if (feedFilter === 'all') return anomalyFeed;
    if (feedFilter === 'concerning') return anomalyFeed.filter(a => a.severity !== 'info');
    return anomalyFeed.filter(a => a.severity === feedFilter);
  }, [feedFilter]);

  const meta = (
    <>
      <span className="mp-meta-chip live"><span className="mp-meta-pulse" />Live</span>
      <span className="mp-meta-chip"><Globe2 size={10} />UTC</span>
    </>
  );

  return (
    <>
      <PageHeader
        title="Live runs"
        subtitle="Is the run okay right now? Read the banner first. Everything below is the why."
        meta={meta}
      />
      <StatusBanner status={status} run={THE_RUN} onNavigate={onNavigate} />
      <VitalSignsStrip />
      <Panel
        title="Fused timeline"
        description="ML and system metrics on a shared step axis. Hover to read every metric at that step. Vertical flags are journal entries; shaded regions are maintenance windows."
      >
        <FusedTimeline activeMetrics={activeMetrics} setActiveMetrics={setActiveMetrics} />
      </Panel>
      <Panel
        title="Anomaly feed"
        description="Auto-detected events. Click any row to jump to that step on the timeline."
        action={
          <div className="mp-filter-group">
            {['all', 'concerning', 'info'].map(f => (
              <button
                key={f}
                className={`mp-filter-chip ${feedFilter === f ? 'active' : ''}`}
                onClick={() => setFeedFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        }
      >
        <div className="mp-anomaly-list">
          {filteredFeed.map(a => (
            <AnomalyFeedRow
              key={a.id}
              anomaly={a}
              onClick={() => onToast(`Jumped to step ${a.step.toLocaleString()}`)}
            />
          ))}
        </div>
      </Panel>
      <Panel title="Run health" description="Observed patterns over the last 500 steps">
        <div className="mp-health-grid">
          <div className="mp-health-cell ok">
            <span className="mp-stat-lbl">Gradient norm</span>
            <span className="mp-stat-val">0.84</span>
            <span className="mp-stat-detail">Stable · σ = 0.12</span>
          </div>
          <div className="mp-health-cell ok">
            <span className="mp-stat-lbl">Loss spikes</span>
            <span className="mp-stat-val">0</span>
            <span className="mp-stat-detail">No outliers {'>'} 3σ</span>
          </div>
          <div className="mp-health-cell ok">
            <span className="mp-stat-lbl">Throughput</span>
            <span className="mp-stat-val">2.28<span className="unit">k/GPU/s</span></span>
            <span className="mp-stat-detail">σ = 3.4%</span>
          </div>
          <div className="mp-health-cell warn">
            <span className="mp-stat-lbl">Eval/train gap</span>
            <span className="mp-stat-val">0.167</span>
            <span className="mp-stat-detail">Widening since step 4k · expected during annealing</span>
          </div>
        </div>
      </Panel>
      <Panel title="Step anatomy" description="Average phase timings over the last 100 steps. Look here when throughput regresses.">
        <StepAnatomy />
        <div style={{ marginTop: 'var(--space-5)' }}>
          <div style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'var(--text-tertiary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Phase timings · last 100 steps
          </div>
          <PhaseTimingHistory />
          <div className="mp-insight-row">
            <AlertTriangle className="mp-insight-icon warn" size={14} />
            <span>Data load drifted +47% over last 30 steps. Investigate I/O contention.</span>
          </div>
        </div>
      </Panel>
    </>
  );
};

/* ═══════════════════════════════════════════════════════════════
   PAGE: JOURNAL
   ─────────────────────────────────────────────────────────────── */

const JournalEntry = ({ entry }) => {
  const member = teamMembers[entry.author];
  const reactionKeys = Object.keys(entry.reactions || {});

  return (
    <div className={`mp-journal-entry ${entry.pinned ? 'pinned' : ''} ${entry.type === 'auto' ? 'auto' : ''}`}>
      <div className="mp-journal-entry-head">
        <Avatar member={member} size={32} />
        <div className="mp-journal-entry-meta">
          <div className="mp-journal-entry-author-row">
            <span className="mp-journal-entry-author">{member.name}</span>
            <span className={`mp-journal-entry-role ${entry.type === 'auto' ? 'auto' : ''}`}>
              {entry.type === 'auto' ? 'auto' : member.role}
            </span>
            {entry.pinned && (
              <span className="mp-journal-pin-badge">
                <Pin size={9} strokeWidth={2.5} />
                pinned
              </span>
            )}
            <span className="mp-journal-entry-step-time">
              {entry.step > 0 ? `step ${entry.step.toLocaleString()} · ` : ''}{entry.ts}
            </span>
          </div>
          <div className="mp-journal-entry-title">{entry.title}</div>
        </div>
      </div>
      <div className="mp-journal-entry-body">{entry.body}</div>
      <div className="mp-journal-entry-foot">
        {reactionKeys.map(emoji => (
          <button key={emoji} className="mp-journal-reaction">
            <span>{emoji}</span>
            <span>{entry.reactions[emoji]}</span>
          </button>
        ))}
        <button className="mp-journal-reaction add">
          <Heart size={11} />
          <span>react</span>
        </button>
        <button className="mp-journal-reply-btn">
          <MessageSquare size={11} />
          reply
        </button>
      </div>
      {entry.replies && entry.replies.length > 0 && (
        <div className="mp-journal-replies">
          {entry.replies.map(reply => {
            const replyMember = teamMembers[reply.author];
            return (
              <div key={reply.id} className="mp-journal-reply">
                <div
                  className="mp-journal-reply-avatar"
                  style={{ background: replyMember.gradient }}
                  title={replyMember.name}
                >
                  {replyMember.initials}
                </div>
                <div className="mp-journal-reply-body">
                  <div className="mp-journal-reply-head">
                    <span className="mp-journal-reply-author">{replyMember.name}</span>
                    <span className="mp-journal-reply-time">{reply.ts}</span>
                  </div>
                  <div className="mp-journal-reply-text">{reply.body}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const JournalPage = ({ onToast }) => {
  const [filter, setFilter] = useState('all');
  const [composeText, setComposeText] = useState('');

  const pinnedEntries = journalEntries.filter(e => e.pinned);
  const recentEntries = journalEntries.filter(e => !e.pinned);

  const filteredRecent = recentEntries.filter(e => {
    if (filter === 'all') return true;
    if (filter === 'auto') return e.type === 'auto';
    if (filter === 'human') return e.type === 'human';
    return true;
  });

  const liveMembers = Object.entries(teamMembers)
    .filter(([id]) => id !== 'system')
    .slice(0, 4);

  const meta = (
    <>
      <span className="mp-meta-chip live"><span className="mp-meta-pulse" />Live</span>
      <span className="mp-meta-chip">{journalEntries.length} entries</span>
    </>
  );

  return (
    <>
      <PageHeader
        title="Journal"
        subtitle={`Time-anchored log for ${THE_RUN.id}. Auto-entries from the system, human entries from the team. Persistent across shifts.`}
        meta={meta}
      />

      <div className="mp-journal-toolbar">
        <div className="mp-journal-presence">
          <div className="mp-presence-dots">
            {liveMembers.map(([id, m]) => (
              <div
                key={id}
                className="mp-presence-dot"
                style={{ background: m.gradient }}
                title={`${m.name} · viewing now`}
              >
                {m.initials}
              </div>
            ))}
          </div>
          <span className="mp-presence-text">{liveMembers.length} viewing</span>
        </div>
        <div className="mp-filter-group">
          {['all', 'human', 'auto'].map(f => (
            <button
              key={f}
              className={`mp-filter-chip ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="mp-journal-compose">
        <div className="mp-journal-compose-head">
          <Avatar member={teamMembers['priya.k']} size={28} />
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            posting as <strong style={{ color: 'var(--text-primary)' }}>Priya K.</strong> · attached to step <strong style={{ color: 'var(--text-primary)', fontFamily: 'JetBrains Mono' }}>{THE_RUN.step.toLocaleString()}</strong>
          </span>
        </div>
        <textarea
          className="mp-journal-compose-textarea"
          placeholder="Write what you'd want the next on-call to read at 3am. e.g. 'Investigated rank 47 disconnect — same NVLink issue Jin flagged, no action needed.'"
          value={composeText}
          onChange={e => setComposeText(e.target.value)}
        />
        <div className="mp-journal-compose-foot">
          <span className="mp-journal-compose-meta">
            ⌘ + enter to post · /pin to pin · /alert to silence an alert with this entry as reason
          </span>
          <button
            className="mp-btn primary"
            disabled={!composeText.trim()}
            onClick={() => {
              if (composeText.trim()) {
                onToast('Journal entry posted');
                setComposeText('');
              }
            }}
            style={{ opacity: composeText.trim() ? 1 : 0.5 }}
          >
            Post entry
          </button>
        </div>
      </div>

      {pinnedEntries.length > 0 && (
        <>
          <div className="mp-journal-section-label">
            <Pin size={11} strokeWidth={2.5} />
            Pinned context · {pinnedEntries.length}
          </div>
          {pinnedEntries.map(e => (
            <JournalEntry key={e.id} entry={e} />
          ))}
        </>
      )}

      <div className="mp-journal-section-label">
        <Clock size={11} strokeWidth={2.5} />
        Recent · {filteredRecent.length}
      </div>
      {filteredRecent.length === 0 ? (
        <div className="mp-empty">
          No entries match this filter.
          <div className="mp-empty-mono">Try a different filter or post the first entry above.</div>
        </div>
      ) : (
        filteredRecent.map(e => <JournalEntry key={e.id} entry={e} />)
      )}
    </>
  );
};


/* ═══════════════════════════════════════════════════════════════
   PAGE: RANKS — cluster timeline + rack tiles + ranked panel
   ─────────────────────────────────────────────────────────────── */

const METRIC_OPTIONS = [
  { id: 'gradNorm', label: 'Grad norm', unit: '' },
  { id: 'loss', label: 'Loss', unit: '' },
  { id: 'gpuTemp', label: 'GPU temp', unit: '°C' },
  { id: 'throughput', label: 'Throughput', unit: 'tok/s' },
];

const rackForRank = (rank) => Math.floor(rank / 128) + 1;

const formatMetricValue = (v, metric) => {
  if (v === undefined || v === null) return '—';
  if (metric === 'throughput') return v.toFixed(0);
  if (metric === 'gpuTemp') return v.toFixed(1);
  return v.toFixed(3);
};

// Inline sparkline for the anomalous-ranks panel rows.
// Renders the rank's series with color tied to severity.
// Annotated per-rank sparkline. Shows:
//  - the rank's value over the last 6,000 steps
//  - a faint dashed line for the cluster mean (so "above normal" is visible)
//  - a vertical marker for any run-relevant events that fell in the window
//    (annealing transition, maintenance windows)
//  - the start/end step labels under the chart
const RankSparkline = ({ data, clusterMean, severity, currentStep, events = [], metric }) => {
  const color = severity === 'severe' ? 'var(--status-crit)' : 'var(--status-warn)';
  const startStep = currentStep - 6000;
  const chartData = useMemo(
    () => data.map((v, i) => ({
      step: startStep + Math.round((i / (data.length - 1)) * 6000),
      v,
      mean: clusterMean,
    })),
    [data, clusterMean, startStep]
  );
  const lo = Math.min(...data, clusterMean);
  const hi = Math.max(...data, clusterMean);

  // Format y-axis tick values with the metric's natural precision/unit
  const formatTick = (v) => {
    if (metric === 'throughput') return v.toFixed(0);
    if (metric === 'gpuTemp') return `${v.toFixed(1)}°`;
    return v.toFixed(2);
  };

  // Slope-derived trend tag: compare last quarter mean vs first quarter mean
  const trendTag = useMemo(() => {
    if (data.length < 8) return null;
    const q = Math.floor(data.length / 4);
    const firstQ = data.slice(0, q).reduce((s, v) => s + v, 0) / q;
    const lastQ = data.slice(-q).reduce((s, v) => s + v, 0) / q;
    const range = hi - lo || 1;
    const delta = (lastQ - firstQ) / range;
    if (Math.abs(delta) < 0.15) return { label: 'stable', cls: 'stable' };
    if (severity === 'severe' && delta > 0) return { label: 'worsening', cls: 'worsening' };
    if (severity === 'severe' && delta < 0) return { label: 'recovering', cls: 'recovering' };
    return delta > 0 ? { label: 'rising', cls: 'rising' } : { label: 'falling', cls: 'falling' };
  }, [data, hi, lo, severity]);

  return (
    <div className="mp-rsl-block">
      <div className="mp-rsl-y-axis" aria-hidden="true">
        <span className="mp-rsl-y-tick">{formatTick(hi)}</span>
        <span className="mp-rsl-y-tick">{formatTick(lo)}</span>
      </div>
      <div className="mp-rsl-chart-wrap">
        <ResponsiveContainer width="100%" height={36}>
          <ComposedChart data={chartData} margin={{ top: 2, right: 4, bottom: 2, left: 4 }}>
            <YAxis hide domain={[lo - (hi - lo) * 0.15, hi + (hi - lo) * 0.15]} />
            <XAxis dataKey="step" hide type="number" domain={[startStep, currentStep]} />
            {events.map((evt, i) => (
              <ReferenceLine
                key={i}
                x={evt.step}
                stroke={evt.color || 'var(--text-tertiary)'}
                strokeDasharray="2 3"
                strokeWidth={1}
              />
            ))}
            <Line
              type="monotone"
              dataKey="mean"
              stroke="var(--text-tertiary)"
              strokeWidth={1}
              strokeDasharray="2 3"
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="v"
              stroke={color}
              strokeWidth={1.6}
              dot={false}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
        <div className="mp-rsl-axis">
          <span>step {startStep.toLocaleString()}</span>
          <span>now · step {currentStep.toLocaleString()}</span>
        </div>
      </div>
      {trendTag && (
        <span className={`mp-rsl-trend ${trendTag.cls}`}>{trendTag.label}</span>
      )}
    </div>
  );
};


const RanksPage = ({ onToast }) => {
  const [metric, setMetric] = useState('gradNorm');
  const [expandedRack, setExpandedRack] = useState(null); // 0..7

  const heatmapData = useMemo(() => generateRankHeatmap(metric), [metric]);
  const summary = useMemo(() => rankSummary(heatmapData, metric), [heatmapData, metric]);

  // Cluster mean for the dashed reference line in sparklines
  const clusterMean = useMemo(() => {
    return summary.reduce((s, r) => s + r.mean, 0) / summary.length;
  }, [summary]);

  // Run-relevant events that fall within the 6,000-step sparkline window
  const currentStep = THE_RUN.step;
  const sparklineEvents = useMemo(() => {
    const startStep = currentStep - 6000;
    const all = [
      { step: 4000, label: 'annealing transition · steps 4,000–4,200', color: 'var(--status-warn)' },
      { step: 6800, label: 'rank 47 disconnect · journal entry j-pin-2', color: 'var(--brand-300)' },
    ];
    return all.filter(e => e.step >= startStep && e.step <= currentStep);
  }, [currentStep]);

  // Per-rack rollup
  const rackStats = useMemo(() => {
    return Array.from({ length: 8 }, (_, rackIdx) => {
      const start = rackIdx * 128;
      const end = start + 128;
      const ranks = summary.slice(start, end);
      const flaggedCount = ranks.filter(s => Math.abs(s.z) > 1.5).length;
      const severeCount = ranks.filter(s => Math.abs(s.z) > 2.5).length;
      const flaggedRanks = ranks
        .filter(s => Math.abs(s.z) > 1.5)
        .sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
      const status = severeCount > 0 ? 'critical'
        : flaggedCount >= 4 ? 'attention'
        : flaggedCount > 0 ? 'minor'
        : 'healthy';
      return { rackIdx, flaggedCount, severeCount, flaggedRanks, status, rankRange: [start, end - 1] };
    });
  }, [summary]);

  const totalFlagged = rackStats.reduce((s, r) => s + r.flaggedCount, 0);
  const totalSevere = rackStats.reduce((s, r) => s + r.severeCount, 0);
  const racksWithIssues = rackStats.filter(r => r.flaggedCount > 0).length;

  const meta = (
    <>
      <span className="mp-meta-chip live"><span className="mp-meta-pulse" />Live</span>
      <span className="mp-meta-chip">{THE_RUN.liveRanks}/{THE_RUN.expectedRanks} GPUs</span>
    </>
  );

  const metricOpt = METRIC_OPTIONS.find(m => m.id === metric);

  // Subtitle reads like a sentence, no need for separate banner
  const subtitle = totalFlagged === 0
    ? `All 1,024 GPUs healthy on ${metricOpt.label.toLowerCase()}.`
    : totalSevere > 0
      ? `${totalFlagged} GPUs flagged across ${racksWithIssues} rack${racksWithIssues > 1 ? 's' : ''} · ${totalSevere} severe.`
      : `${totalFlagged} GPUs flagged across ${racksWithIssues} rack${racksWithIssues > 1 ? 's' : ''}.`;

  const toggleRack = (rackIdx) => {
    setExpandedRack(expandedRack === rackIdx ? null : rackIdx);
  };

  // Format a single value with the metric's unit
  const formatValue = (v) => {
    if (metric === 'throughput') return `${v.toFixed(0)} tok/s`;
    if (metric === 'gpuTemp') return `${v.toFixed(1)}°C`;
    return v.toFixed(3);
  };

  return (
    <>
      <PageHeader
        title="Ranks"
        subtitle={subtitle}
        meta={meta}
      />

      {/* Vocabulary legend — explains what "rank" means before any data appears */}
      <div className="mp-rank-vocab">
        <div className="mp-rank-vocab-row">
          <span className="mp-rank-vocab-key">1,024 GPUs</span>
          <span className="mp-rank-vocab-eq">=</span>
          <span className="mp-rank-vocab-val">8 racks × 128 GPUs each</span>
        </div>
        <div className="mp-rank-vocab-row">
          <span className="mp-rank-vocab-key">"rank N"</span>
          <span className="mp-rank-vocab-eq">=</span>
          <span className="mp-rank-vocab-val">GPU number N (0–1023)</span>
        </div>
        <div className="mp-rank-vocab-row">
          <span className="mp-rank-vocab-key">window</span>
          <span className="mp-rank-vocab-eq">=</span>
          <span className="mp-rank-vocab-val">last 6,000 training steps · {(currentStep - 6000).toLocaleString()} → {currentStep.toLocaleString()}</span>
        </div>
      </div>

      <div className="mp-rank-metric-bar">
        <div className="mp-filter-group">
          {METRIC_OPTIONS.map(m => (
            <button
              key={m.id}
              className={`mp-filter-chip ${metric === m.id ? 'active' : ''}`}
              onClick={() => { setMetric(m.id); setExpandedRack(null); }}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="mp-rank-metric-help">
          Flag rule: GPU deviating &gt;1.5σ from cluster mean on {metricOpt.label.toLowerCase()}.
        </span>
      </div>

      {/* Run-event legend — only shown when expanded panel will be visible & there are events */}
      {expandedRack !== null && sparklineEvents.length > 0 && (
        <div className="mp-rank-event-legend">
          <span className="mp-rank-event-legend-lbl">Run events in this window:</span>
          {sparklineEvents.map((e, i) => (
            <span key={i} className="mp-rank-event-chip">
              <span
                className="mp-rank-event-marker"
                style={{ borderColor: e.color }}
              />
              step {e.step.toLocaleString()} · {e.label.split(' · ')[0]}
            </span>
          ))}
          <span className="mp-rank-event-chip mean">
            <span className="mp-rank-event-marker mean" />
            cluster mean
          </span>
        </div>
      )}

      <div className="mp-rack-grid">
        {rackStats.map(rack => {
          const isExpanded = expandedRack === rack.rackIdx;
          const isHealthy = rack.status === 'healthy';
          return (
            <div
              key={rack.rackIdx}
              className={`mp-rack-card ${rack.status} ${isExpanded ? 'expanded' : ''}`}
            >
              <button
                className="mp-rack-card-head"
                onClick={() => !isHealthy && toggleRack(rack.rackIdx)}
                disabled={isHealthy}
                aria-expanded={isExpanded}
              >
                <div className="mp-rack-card-left">
                  <span className={`mp-rack-card-status ${rack.status}`} />
                  <div className="mp-rack-card-name-block">
                    <span className="mp-rack-card-name">Rack {rack.rackIdx + 1}</span>
                    <span className="mp-rack-card-range">
                      GPUs {rack.rankRange[0]}–{rack.rankRange[1]}
                    </span>
                  </div>
                </div>
                <div className="mp-rack-card-right">
                  {isHealthy ? (
                    <span className="mp-rack-card-healthy">healthy</span>
                  ) : (
                    <>
                      <div className="mp-rack-card-stat">
                        <span className="mp-rack-card-stat-num">{rack.flaggedCount}</span>
                        <span className="mp-rack-card-stat-lbl">flagged GPUs</span>
                      </div>
                      {rack.severeCount > 0 && (
                        <div className="mp-rack-card-stat severe">
                          <span className="mp-rack-card-stat-num">{rack.severeCount}</span>
                          <span className="mp-rack-card-stat-lbl">severe</span>
                        </div>
                      )}
                      <ChevronRight
                        size={16}
                        className="mp-rack-card-chev"
                        style={{ transform: isExpanded ? 'rotate(90deg)' : 'none' }}
                      />
                    </>
                  )}
                </div>
              </button>

              {isExpanded && !isHealthy && (
                <div className="mp-rack-card-body">
                  <div className="mp-rack-card-body-title">
                    Flagged GPUs in Rack {rack.rackIdx + 1}
                  </div>
                  <div className="mp-rack-rank-list">
                    {rack.flaggedRanks.map(r => {
                      const severe = Math.abs(r.z) > 2.5;
                      return (
                        <div key={r.rank} className={`mp-rack-rank-row ${severe ? 'severe' : ''}`}>
                          <div className="mp-rank-row-id-block">
                            <span className="mp-rank-row-gpu">GPU {r.rank}</span>
                            <span className="mp-rank-row-id-sub">rank {r.rank.toString().padStart(4, '0')}</span>
                          </div>
                          <div className="mp-rank-row-headline">
                            <span className="mp-rank-row-metric">{metricOpt.label}</span>
                            <span className="mp-rank-row-val">{formatValue(r.last)}</span>
                            <span className="mp-rank-row-cluster">
                              cluster avg {formatValue(clusterMean)}
                            </span>
                          </div>
                          <RankSparkline
                            data={r.series}
                            clusterMean={clusterMean}
                            severity={severe ? 'severe' : 'warn'}
                            currentStep={currentStep}
                            events={sparklineEvents}
                            metric={metric}
                          />
                          <span className={`mp-rank-z ${severe ? 'severe' : 'warn'}`} title={`${Math.abs(r.z).toFixed(2)} standard deviations from cluster mean`}>
                            {r.z > 0 ? '+' : ''}{r.z.toFixed(2)}σ
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mp-rack-card-footnote">
                    Dashed line in each chart = cluster average. Vertical lines = run events.
                    Filing a ticket? Reference GPU number + Rack {rack.rackIdx + 1}.
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
};

/* ═══════════════════════════════════════════════════════════════
   PAGE: ALERTS — definitions + silencing + windows
   ─────────────────────────────────────────────────────────────── */

const SilenceModal = ({ alertDef, onConfirm, onCancel }) => {
  const [reason, setReason] = useState('');
  const [until, setUntil] = useState('step 12,000');

  return (
    <div className="mp-modal-overlay" onClick={onCancel}>
      <div className="mp-modal" onClick={e => e.stopPropagation()}>
        <div className="mp-modal-title">Silence "{alertDef.name}"</div>
        <div className="mp-modal-body">
          Silencing without a reason erodes trust over time. Write what you'd want the next on-call to read at 3am.
          The reason will be posted to the journal and linked to this alert.
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'var(--text-tertiary)', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
              Reason (required)
            </label>
            <textarea
              className="mp-journal-compose-textarea"
              placeholder="e.g. Expected during annealing — see run plan in pinned journal entry"
              value={reason}
              onChange={e => setReason(e.target.value)}
              style={{ minHeight: 80 }}
            />
          </div>
          <div>
            <label style={{ fontFamily: 'JetBrains Mono', fontSize: 10, color: 'var(--text-tertiary)', letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
              Silence until
            </label>
            <select className="mp-select" value={until} onChange={e => setUntil(e.target.value)} style={{ width: '100%' }}>
              <option>step 12,000</option>
              <option>step 20,000</option>
              <option>end of run</option>
              <option>1 hour</option>
              <option>4 hours</option>
              <option>24 hours</option>
            </select>
          </div>
        </div>
        <div className="mp-modal-actions">
          <button className="mp-btn ghost" onClick={onCancel}>Cancel</button>
          <button
            className="mp-btn primary"
            disabled={!reason.trim()}
            onClick={() => onConfirm(reason, until)}
            style={{ opacity: reason.trim() ? 1 : 0.5 }}
          >
            <VolumeX size={12} />
            Silence + post to journal
          </button>
        </div>
      </div>
    </div>
  );
};

const AlertDefinitionRow = ({ def, onSilence, onUnsilence }) => {
  const sevColor = def.severity === 'critical' ? 'var(--status-crit)'
    : def.severity === 'warning' ? 'var(--status-warn)' : 'var(--status-info)';

  return (
    <div className={`mp-alert-def ${def.silenced ? 'silenced' : ''}`}>
      <div className="mp-alert-def-head">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, minWidth: 0 }}>
          <div className="mp-alert-def-title-row">
            <span className="mp-alert-def-title">{def.name}</span>
            <span className="mp-alert-def-rule">{def.rule}</span>
          </div>
          <div className="mp-alert-def-meta">
            <span style={{ color: sevColor, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
              {def.severity}
            </span>
            {' · '}
            type {def.type === 'baseline-relative' ? 'baseline-relative (σ from EMA)' : 'absolute threshold'}
            {def.perRank && ' · per-rank'}
          </div>
          <div className="mp-alert-def-routes">
            {def.routes.map(r => (
              <span key={r} className="mp-alert-def-route">→ {r}</span>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {def.silenced ? (
            <button className="mp-btn sm" onClick={() => onUnsilence(def)}>
              <Bell size={11} />
              Unsilence
            </button>
          ) : (
            <button className="mp-btn sm" onClick={() => onSilence(def)}>
              <VolumeX size={11} />
              Silence
            </button>
          )}
        </div>
      </div>
      {def.silenced && (
        <div className="mp-alert-def-silenced">
          <VolumeX size={14} className="mp-alert-def-silenced-icon" />
          <div style={{ flex: 1 }}>
            <div>{def.silenceReason}</div>
            <div className="mp-alert-def-silenced-meta">
              silenced by {def.silencedBy} · until {def.silencedUntil}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MaintenanceWindowRow = ({ mw }) => {
  const isActive = THE_RUN.step >= mw.startStep && THE_RUN.step <= mw.endStep;
  const isScheduled = THE_RUN.step < mw.startStep;
  const cls = isActive ? 'active' : isScheduled ? 'scheduled' : '';
  const label = isActive ? 'ACTIVE' : isScheduled ? 'SCHEDULED' : 'PAST';

  return (
    <div className={`mp-maintenance-window ${cls}`}>
      <div className={`mp-maintenance-icon ${cls}`}>
        <Wrench size={14} />
      </div>
      <div className="mp-maintenance-text">
        <span className="mp-maintenance-title">{mw.label}</span>
        <span className="mp-maintenance-detail">
          {mw.note} · suppresses: {mw.suppressed.join(', ')}
        </span>
      </div>
      <div className="mp-maintenance-window-range">
        <div>{label}</div>
        <div style={{ marginTop: 2 }}>
          step {mw.startStep.toLocaleString()} → {mw.endStep.toLocaleString()}
        </div>
      </div>
    </div>
  );
};

const AlertsPage = ({ onToast }) => {
  const [defs, setDefs] = useState(alertDefinitions);
  const [silencingDef, setSilencingDef] = useState(null);
  const [streamFilter, setStreamFilter] = useState('all');

  const filteredStream = alertStream.filter(a => {
    if (streamFilter === 'all') return true;
    return a.severity === streamFilter;
  });

  const handleSilence = (def) => setSilencingDef(def);
  const handleUnsilence = (def) => {
    setDefs(defs.map(d => d.id === def.id ? { ...d, silenced: false, silenceReason: null, silencedUntil: null, silencedBy: null } : d));
    onToast(`Unsilenced "${def.name}"`);
  };
  const handleConfirmSilence = (reason, until) => {
    setDefs(defs.map(d => d.id === silencingDef.id ? {
      ...d, silenced: true, silenceReason: reason, silencedUntil: until, silencedBy: 'priya.k'
    } : d));
    onToast(`Silenced "${silencingDef.name}" · journal entry posted`);
    setSilencingDef(null);
  };

  return (
    <>
      <PageHeader
        title="Alerts"
        subtitle="Definitions, active stream, and maintenance windows."
        meta={
          <>
            <span className="mp-meta-chip">{defs.length} definitions</span>
            <span className="mp-meta-chip">{defs.filter(d => d.silenced).length} silenced</span>
          </>
        }
      />

      <Panel
        title="Alert definitions"
        description="Baseline-relative thresholds adapt to the run. Silencing requires a reason — it gets written to the journal."
        action={<button className="mp-btn ghost"><Plus size={12} />New definition</button>}
      >
        <div className="mp-alert-defs-list">
          {defs.map(d => (
            <AlertDefinitionRow
              key={d.id}
              def={d}
              onSilence={handleSilence}
              onUnsilence={handleUnsilence}
            />
          ))}
        </div>
      </Panel>

      <Panel
        title="Maintenance windows"
        description="Scheduled regions where alerts are suppressed. Render as shaded bands on charts."
        action={<button className="mp-btn ghost"><Plus size={12} />Schedule window</button>}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {maintenanceWindows.map(mw => (
            <MaintenanceWindowRow key={mw.id} mw={mw} />
          ))}
        </div>
      </Panel>

      <Panel
        title="Active stream"
        description={`${filteredStream.length} alerts · most recent first`}
        action={
          <div className="mp-filter-group">
            {['all', 'critical', 'warning', 'info'].map(f => (
              <button
                key={f}
                className={`mp-filter-chip ${streamFilter === f ? 'active' : ''}`}
                onClick={() => setStreamFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        }
      >
        {filteredStream.length === 0 ? (
          <div className="mp-empty">
            No alerts match this filter.
          </div>
        ) : (
          filteredStream.map(alert => {
            const Icon = alert.severity === 'critical' ? XCircle : alert.severity === 'warning' ? AlertTriangle : Info;
            return (
              <div key={alert.id} className={`mp-alert-row ${alert.severity}`}>
                <div className="mp-alert-icon">
                  <Icon size={16} />
                </div>
                <div className="mp-alert-body">
                  <div className="mp-alert-title">{alert.message}</div>
                  <div className="mp-alert-detail">{alert.detail}</div>
                  {alert.resolution && (
                    <div className="mp-alert-resolution">
                      <div className="mp-alert-resolution-text">
                        <strong>Resolve</strong>
                        <span>{alert.resolution}</span>
                      </div>
                      {alert.actions.length > 0 && (
                        <div className="mp-alert-actions">
                          {alert.actions.map(a => (
                            <button key={a.id} className="mp-btn sm">
                              <ActionIcon name={a.icon} />
                              {a.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <div className="mp-alert-meta">
                  <span className="mp-alert-meta-run">{alert.run}</span>
                  <span>step {alert.step.toLocaleString()}</span>
                  <span>{alert.timestamp}</span>
                </div>
              </div>
            );
          })
        )}
      </Panel>

      {silencingDef && (
        <SilenceModal
          alertDef={silencingDef}
          onConfirm={handleConfirmSilence}
          onCancel={() => setSilencingDef(null)}
        />
      )}
    </>
  );
};
/* ═══════════════════════════════════════════════════════════════
   WORKSPACE SWITCHER + APP SHELL
   ─────────────────────────────────────────────────────────────── */

/* ═══════════════════════════════════════════════════════════════
   FLEET PAGE — workspace-filtered run list, the new home
   ─────────────────────────────────────────────────────────────── */

const FleetSparkline = ({ data, color, height = 28 }) => {
  const chartData = useMemo(() => data.map((v, i) => ({ i, v })), [data]);
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  return (
    <div style={{ width: 80, height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
          <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.4} dot={false} isAnimationActive={false} />
          <YAxis hide domain={[lo - (hi - lo) * 0.15, hi + (hi - lo) * 0.15]} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

const FleetRunRow = ({ run, isFocused, onClick }) => {
  const status = deriveRunStatus(run);
  const sparkColor = status === 'critical' ? 'var(--status-crit)'
    : status === 'attention' ? 'var(--status-warn)'
    : status === 'minor' ? 'var(--status-warn)' : 'var(--status-ok)';
  const pct = (run.step / run.totalSteps) * 100;
  const subSignalEntries = Object.entries(run.subSignals);
  return (
    <div
      className={`mp-fleet-row ${isFocused ? 'focused' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
    >
      <span className={`mp-fleet-status ${status}`} title={status} />
      <div className="mp-fleet-name-block">
        <div className="mp-fleet-run-id">
          <span className="mp-fleet-run-name">{run.id}</span>
          {isFocused && <span className="mp-fleet-focus-pill">focused</span>}
        </div>
        <div className="mp-fleet-config">{run.config} · {run.owner} · started {run.startedAgo}</div>
      </div>
      <div className="mp-fleet-progress">
        <div className="mp-fleet-progress-text">
          <span className="mp-fleet-step">{(run.step / 1000).toFixed(1)}k</span>
          <span className="mp-fleet-total">/ {(run.totalSteps / 1000).toFixed(0)}k</span>
        </div>
        <div className="mp-fleet-progress-bar">
          <div className={`mp-fleet-progress-fill ${status}`} style={{ width: `${pct}%` }} />
        </div>
        <div className="mp-fleet-eta">ETA {run.eta}</div>
      </div>
      <div className="mp-fleet-loss-block">
        <span className="mp-fleet-loss-lbl">loss</span>
        <span className="mp-fleet-loss-val">{run.loss.toFixed(3)}</span>
        <FleetSparkline data={run.sparkline} color={sparkColor} />
      </div>
      <div className="mp-fleet-throughput">
        <span className="mp-fleet-loss-lbl">tok/s/GPU</span>
        <span className="mp-fleet-loss-val">{run.throughputPerGpu.toLocaleString()}</span>
        <span className="mp-fleet-gpu-count">× {run.gpuCount} GPUs</span>
      </div>
      <div className="mp-fleet-signals">
        {subSignalEntries.map(([k, sev]) => (
          <span key={k} className={`mp-fleet-signal-dot ${sev}`} title={`${k}: ${sev}`} />
        ))}
      </div>
      <ChevronRight size={14} className="mp-fleet-chevron" />
    </div>
  );
};

const FleetPage = ({ workspace, currentRunId, onSelectRun }) => {
  const runs = runsByWorkspace(workspace.id);
  const historical = historicalByWorkspace(workspace.id);
  const [showHistorical, setShowHistorical] = useState(false);

  const counts = runs.reduce((acc, r) => {
    const s = deriveRunStatus(r);
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  return (
    <>
      <PageHeader
        title="Home"
        subtitle={`Active training runs in ${workspace.name}. Click a run to see its live monitor.`}
        meta={
          <>
            <span className="mp-meta-chip live"><span className="mp-meta-pulse" />Live</span>
            <span className="mp-meta-chip">{runs.length} active</span>
            {counts.attention > 0 && (
              <span className="mp-meta-chip" style={{ color: 'var(--status-warn)' }}>
                {counts.attention} attention
              </span>
            )}
            {counts.critical > 0 && (
              <span className="mp-meta-chip" style={{ color: 'var(--status-crit)' }}>
                {counts.critical} critical
              </span>
            )}
          </>
        }
      />

      <Panel
        title="Active runs"
        description={runs.length === 0 ? 'This workspace has no runs in progress.' : 'Sorted by status, then by step count.'}
      >
        {runs.length === 0 ? (
          <div className="mp-empty">
            No active runs in {workspace.name}.
            <div className="mp-empty-mono">
              Switch workspaces to see other runs, or start a new run via the SDK.
            </div>
          </div>
        ) : (
          <div className="mp-fleet-list">
            {[...runs]
              .sort((a, b) => {
                const sevOrder = { critical: 0, attention: 1, minor: 2, healthy: 3 };
                return sevOrder[deriveRunStatus(a)] - sevOrder[deriveRunStatus(b)];
              })
              .map(r => (
                <FleetRunRow
                  key={r.id}
                  run={r}
                  isFocused={r.id === currentRunId}
                  onClick={() => onSelectRun(r.id)}
                />
              ))}
          </div>
        )}
      </Panel>

      {historical.length > 0 && (
        <Panel
          title="Historical runs"
          description={`${historical.length} completed or failed runs in this workspace.`}
          action={
            <button className="mp-btn ghost" onClick={() => setShowHistorical(!showHistorical)}>
              {showHistorical ? 'Hide' : 'Show'}
              <ChevronRight size={12} style={{ transform: showHistorical ? 'rotate(90deg)' : 'none', transition: 'transform 160ms' }} />
            </button>
          }
        >
          {showHistorical && (
            <div className="mp-historical-list">
              {historical.map(h => (
                <div key={h.id} className={`mp-historical-row ${h.state}`}>
                  <span className={`mp-historical-state ${h.state}`}>{h.state}</span>
                  <div className="mp-historical-name-block">
                    <span className="mp-historical-id">{h.id}</span>
                    <span className="mp-historical-meta">
                      {h.config} · {h.owner} · {h.duration} · {h.startedAgo}
                    </span>
                  </div>
                  <div className="mp-historical-result">
                    {h.finalLoss !== null ? (
                      <>
                        <span className="mp-fleet-loss-lbl">final loss</span>
                        <span className="mp-fleet-loss-val">{h.finalLoss.toFixed(3)}</span>
                      </>
                    ) : (
                      <span className="mp-historical-failure">{h.failureReason}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      )}
    </>
  );
};

/* ═══════════════════════════════════════════════════════════════
   RUN PILL — shows current run on every run-scoped page,
   with quick-switch dropdown
   ─────────────────────────────────────────────────────────────── */

const RunPill = ({ workspace, currentRunId, onSelectRun, onGoToFleet }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const runs = runsByWorkspace(workspace.id);
  const current = runs.find(r => r.id === currentRunId);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', handler);
      return () => document.removeEventListener('mousedown', handler);
    }
  }, [open]);

  if (!current) return null;
  const status = deriveRunStatus(current);

  return (
    <div className="mp-run-pill-wrap" ref={ref}>
      <button className="mp-run-pill-back" onClick={onGoToFleet} title="Back to home">
        <ArrowLeft size={12} />
        Home
      </button>
      <button className="mp-run-pill" onClick={() => setOpen(o => !o)}>
        <span className={`mp-run-pill-status ${status}`} />
        <span className="mp-run-pill-id">{current.id}</span>
        <span className="mp-run-pill-step">step {current.step.toLocaleString()}</span>
        <ChevronDown size={11} style={{ color: 'var(--text-tertiary)' }} />
      </button>
      {open && (
        <div className="mp-run-pill-popover">
          <div className="mp-ws-popover-label">Switch run · {workspace.name}</div>
          {runs.map(r => {
            const s = deriveRunStatus(r);
            return (
              <button
                key={r.id}
                className={`mp-ws-item ${r.id === currentRunId ? '' : 'muted'}`}
                onClick={() => { onSelectRun(r.id); setOpen(false); }}
              >
                <span className={`mp-run-pill-status ${s}`} style={{ marginLeft: 4 }} />
                <div className="mp-ws-item-text">
                  <span className="mp-ws-item-name">{r.id}</span>
                  <span className="mp-ws-item-team">step {r.step.toLocaleString()} · loss {r.loss.toFixed(3)}</span>
                </div>
                {r.id === currentRunId && <Check size={14} className="mp-ws-item-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

const WorkspaceLabel = ({ current }) => {
  return (
    <div className="mp-ws-host">
      <div className="mp-workspace mp-workspace-static">
        <div className="mp-workspace-text">
          <span className="mp-workspace-name">{current.name}</span>
          <span className="mp-workspace-team">{current.team}</span>
        </div>
      </div>
    </div>
  );
};

const NAV_ITEMS = [
  { id: 'fleet', label: 'Home', icon: Layers, primary: true },
  { id: 'cockpit', label: 'Live runs', icon: Activity, runScoped: true },
  { id: 'alerts', label: 'Alerts', icon: Bell, runScoped: true },
  { id: 'journal', label: 'Journal', icon: BookOpen, runScoped: true },
  { id: 'ranks', label: 'Ranks', icon: Grid, runScoped: true },
];

const SidebarUser = ({ onToast }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', handler);
      return () => document.removeEventListener('mousedown', handler);
    }
  }, [open]);

  const handleSignOut = () => {
    onToast('signed out');
    setOpen(false);
  };

  return (
    <div className="mp-sidebar-user-wrap" ref={ref}>
      <button
        className={`mp-sidebar-user ${open ? 'open' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="mp-sidebar-user-avatar">PK</span>
        <div className="mp-sidebar-user-text">
          <div className="mp-sidebar-user-name">priya.k</div>
        </div>
        <MoreHorizontal size={12} style={{ color: 'var(--text-tertiary)' }} />
      </button>
      {open && (
        <div className="mp-sidebar-user-menu" role="menu">
          <div className="mp-sidebar-user-menu-head">
            <div className="mp-sidebar-user-menu-name">priya.k</div>
            <div className="mp-sidebar-user-menu-email">priya@modelpulse.dev</div>
          </div>
          <div className="mp-sidebar-user-menu-divider" />
          <button className="mp-sidebar-user-menu-item" onClick={handleSignOut} role="menuitem">
            <ArrowLeft size={13} />
            <span>Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
};

const ModelPulse = () => {
  const [currentPage, setCurrentPage] = useState('fleet');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const workspace = workspaces[0];

  // Close drawer when page changes
  useEffect(() => { setMobileNavOpen(false); }, [currentPage]);
  const initialRuns = runsByWorkspace(workspace.id);
  const [currentRunId, setCurrentRunId] = useState(initialRuns[0]?.id || null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const handleSelectRun = (runId) => {
    setCurrentRunId(runId);
    setCurrentPage('cockpit');
  };

  const goToFleet = () => setCurrentPage('fleet');

  const isRunScoped = (pageId) => NAV_ITEMS.find(i => i.id === pageId)?.runScoped;
  const effectivePage = (isRunScoped(currentPage) && !currentRunId) ? 'fleet' : currentPage;
  const canWrite = true;

  const navClickable = (item) => {
    if (item.runScoped && !currentRunId) return false;
    return true;
  };

  return (
    <div className="mp-root">
      <style>{designTokens}</style>

      {/* Mobile top bar — only visible on narrow screens */}
      <header className="mp-mobile-bar">
        <button
          className="mp-mobile-bar-btn"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>
        <div className="mp-mobile-bar-brand">
          Model Pulse<span className="mp-brand-dot" />
        </div>
        <div className="mp-mobile-bar-page">
          {NAV_ITEMS.find(n => n.id === effectivePage)?.label || ''}
        </div>
      </header>

      {mobileNavOpen && (
        <div
          className="mp-mobile-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="mp-app">
        <aside className={`mp-sidebar ${mobileNavOpen ? 'open' : ''}`}>
          <button
            className="mp-mobile-close"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
          <div className="mp-brand">
            <div className="mp-brand-name">
              Model Pulse<span className="mp-brand-dot" />
            </div>
            <div className="mp-brand-meta">v0.3 · INTERNAL</div>
          </div>

          <WorkspaceLabel current={workspace} />

          <nav className="mp-nav">
            {NAV_ITEMS.map(item => {
              const enabled = navClickable(item);
              const isActive = effectivePage === item.id;
              return (
                <button
                  key={item.id}
                  className={`mp-nav-item ${item.primary ? 'primary' : ''} ${isActive ? 'active' : ''} ${!enabled ? 'disabled' : ''}`}
                  onClick={() => enabled && setCurrentPage(item.id)}
                  disabled={!enabled}
                  title={!enabled ? 'Pick a run from Home first' : ''}
                >
                  <item.icon className="mp-nav-icon" />
                  {item.label}
                  {item.id === 'alerts' && enabled && (
                    <span className="mp-nav-badge">3</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mp-sidebar-footer">
            <SidebarUser onToast={showToast} />
          </div>
        </aside>

        <main className="mp-main">
          {isRunScoped(effectivePage) && currentRunId && (
            <RunPill
              workspace={workspace}
              currentRunId={currentRunId}
              onSelectRun={setCurrentRunId}
              onGoToFleet={goToFleet}
            />
          )}

          {effectivePage === 'fleet' && (
            <FleetPage
              workspace={workspace}
              currentRunId={currentRunId}
              onSelectRun={handleSelectRun}
            />
          )}
          {effectivePage === 'cockpit' && <CockpitPage onToast={showToast} onNavigate={setCurrentPage} canWrite={canWrite} />}
          {effectivePage === 'journal' && <JournalPage onToast={showToast} canWrite={canWrite} />}
          {effectivePage === 'ranks' && <RanksPage onToast={showToast} onNavigate={setCurrentPage} />}
          {effectivePage === 'alerts' && <AlertsPage onToast={showToast} canWrite={canWrite} />}
        </main>
      </div>

      {toast && (
        <div className="mp-toast">
          <CheckCircle2 size={14} className="mp-toast-icon" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};


export default ModelPulse;