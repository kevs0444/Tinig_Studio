/**
 * Pure-TypeScript broadcast vocal EQ & soft limiter for Gemini TTS PCM audio.
 * Shapes bright TTS output toward a warm Philippine radio/TV broadcast mic profile
 * while keeping Tagalog consonants crisp and zero external dependencies.
 */

interface BiquadCoeffs {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

function makeHighPass(sampleRate: number, freq: number, q = 0.707): BiquadCoeffs {
  const w0 = (2 * Math.PI * freq) / sampleRate;
  const cosW = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  const a0 = 1 + alpha;
  return {
    b0: (1 + cosW) / 2 / a0,
    b1: -(1 + cosW) / a0,
    b2: (1 + cosW) / 2 / a0,
    a1: (-2 * cosW) / a0,
    a2: (1 - alpha) / a0,
  };
}

function makeLowShelf(sampleRate: number, freq: number, gainDb: number, q = 0.707): BiquadCoeffs {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * freq) / sampleRate;
  const cosW = Math.cos(w0);
  const sinW = Math.sin(w0);
  const alpha = (sinW / 2) * Math.sqrt((A + 1 / A) * (1 / (q * q) - 1) + 2);
  const twoSqrtAAlpha = 2 * Math.sqrt(A) * alpha;
  const a0 = A + 1 + (A - 1) * cosW + twoSqrtAAlpha;
  return {
    b0: (A * (A + 1 - (A - 1) * cosW + twoSqrtAAlpha)) / a0,
    b1: (2 * A * (A - 1 - (A + 1) * cosW)) / a0,
    b2: (A * (A + 1 - (A - 1) * cosW - twoSqrtAAlpha)) / a0,
    a1: (-2 * (A - 1 + (A + 1) * cosW)) / a0,
    a2: (A + 1 + (A - 1) * cosW - twoSqrtAAlpha) / a0,
  };
}

function makeHighShelf(sampleRate: number, freq: number, gainDb: number, q = 0.707): BiquadCoeffs {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * freq) / sampleRate;
  const cosW = Math.cos(w0);
  const sinW = Math.sin(w0);
  const alpha = (sinW / 2) * Math.sqrt((A + 1 / A) * (1 / (q * q) - 1) + 2);
  const twoSqrtAAlpha = 2 * Math.sqrt(A) * alpha;
  const a0 = A + 1 - (A - 1) * cosW + twoSqrtAAlpha;
  return {
    b0: (A * (A + 1 + (A - 1) * cosW + twoSqrtAAlpha)) / a0,
    b1: (-2 * A * (A - 1 + (A + 1) * cosW)) / a0,
    b2: (A * (A + 1 + (A - 1) * cosW - twoSqrtAAlpha)) / a0,
    a1: (2 * (A - 1 - (A + 1) * cosW)) / a0,
    a2: (A + 1 - (A - 1) * cosW - twoSqrtAAlpha) / a0,
  };
}

function makePeaking(sampleRate: number, freq: number, gainDb: number, q = 1.0): BiquadCoeffs {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * freq) / sampleRate;
  const cosW = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  const a0 = 1 + alpha / A;
  return {
    b0: (1 + alpha * A) / a0,
    b1: (-2 * cosW) / a0,
    b2: (1 - alpha * A) / a0,
    a1: (-2 * cosW) / a0,
    a2: (1 - alpha / A) / a0,
  };
}

function applyBiquadInPlace(samples: Float32Array, c: BiquadCoeffs): void {
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const x0 = samples[i];
    const y0 = c.b0 * x0 + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    samples[i] = y0;
  }
}

export function applyBroadcastWarmth(
  pcmInt16: Int16Array,
  sampleRate: number
): Int16Array<ArrayBuffer> {
  const n = pcmInt16.length;
  const out = new Int16Array(n);
  if (n === 0 || sampleRate <= 0) return out;

  const buf = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    buf[i] = pcmInt16[i] / 32768;
  }

  // 1. Clean low-end rumble removal
  applyBiquadInPlace(buf, makeHighPass(sampleRate, Math.min(75, sampleRate * 0.4), 0.707));
  // 2. Warm Filipino radio-mic chest body
  applyBiquadInPlace(buf, makeLowShelf(sampleRate, Math.min(210, sampleRate * 0.4), 3.5, 0.707));
  // 3. Smooth upper-mid edge
  applyBiquadInPlace(buf, makePeaking(sampleRate, Math.min(2800, sampleRate * 0.42), -2.0, 1.1));
  // 4. Soften bright AI highs toward Pinoy Broadcaster timbre
  applyBiquadInPlace(buf, makeHighShelf(sampleRate, Math.min(4000, sampleRate * 0.42), -5.5, 0.707));

  // Soft-knee limiting above 0.85 + peak normalization to 0.84 (~ -1.5 dBFS)
  let peak = 0;
  for (let i = 0; i < n; i += 1) {
    const x = buf[i];
    const absX = Math.abs(x);
    if (absX > 0.85) {
      const sign = x >= 0 ? 1 : -1;
      buf[i] = sign * (0.85 + 0.15 * Math.tanh((absX - 0.85) / 0.15));
    }
    const a = Math.abs(buf[i]);
    if (a > peak) peak = a;
  }

  const gain = peak > 1e-5 ? 0.84 / peak : 1;
  for (let i = 0; i < n; i += 1) {
    const scaled = Math.max(-1, Math.min(1, buf[i] * gain));
    out[i] = Math.round(scaled * 32767);
  }
  return out;
}
