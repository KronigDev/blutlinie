// Brücke zum Blood-Modul: kennt Puffer und Aufrufe, aber keine Spielregeln.
export const W = 24, H = 14;
export const HUD = ['cash', 'lives', 'wave', 'active', 'left', 'score', 'over', 'won', 'kills',
  'canCall', 'earlyBonus', 'auto', 'boss', 'maxLives', 'autoIn'];
const STATS = ['dmg', 'rate', 'range', 'splash', 'slow', 'chain', 'burn', 'beams', 'ramp', 'crit', 'air', 'cost'];
export const CODES = ['ok', 'cash', 'site', 'occupied', 'blocks', 'enemy', 'none', 'denied'];

export async function loadEngine(bytes) {
  const { instance } = await WebAssembly.instantiate(bytes, {});
  const x = instance.exports;
  x.__wasm_call_ctors?.();
  const scratch = (ArrayType, n) => {
    const size = n * ArrayType.BYTES_PER_ELEMENT;
    const ptr = x.blood_alloc(size, 16) >>> 0;
    if (!ptr) throw new Error('Blood: kein Speicher');
    let view = new ArrayType(x.memory.buffer, ptr, n);
    return {
      ptr, n,
      // memory.grow trennt alte Views ab, also bei Bedarf neu anlegen.
      get view() {
        if (view.buffer !== x.memory.buffer) view = new ArrayType(x.memory.buffer, ptr, n);
        return view;
      },
    };
  };
  const f = scratch(Float32Array, 24000), u = scratch(Uint32Array, 400);
  const i = scratch(Int32Array, 3000), b = scratch(Uint8Array, 400);

  const rows = (fn, stride) => (h) => {
    const n = fn(h, f.ptr, f.n) >>> 0;
    return f.view.slice(0, n * stride);
  };
  return {
    create: (map, diff, seed) => x.td_new(map, diff, seed),
    free: (h) => x.td_free(h),
    tick: (h, steps) => x.td_tick(h, steps),
    callWave: (h) => x.td_call_wave(h) === 1,
    setAuto: (h, on) => x.td_set_auto(h, on ? 1 : 0),
    canBuild: (h, kind, cell) => CODES[x.td_can_build(h, kind, cell)],
    build: (h, kind, cell) => CODES[x.td_act(h, 0, cell, kind)],
    upgrade: (h, cell, spec = 0) => CODES[x.td_act(h, 1, cell, spec)],
    sell: (h, cell) => CODES[x.td_act(h, 2, cell, 0)],
    setPriority: (h, cell, prio) => CODES[x.td_act(h, 3, cell, prio)],
    hud(h) {
      x.td_hud(h, f.ptr, f.n);
      const v = f.view, o = {};
      HUD.forEach((k, n) => { o[k] = v[n]; });
      return o;
    },
    enemies: rows(x.td_enemies, 11),
    towers: rows(x.td_towers, 12),
    shots: rows(x.td_shots, 5),
    beams: rows(x.td_beams, 6),
    events: rows(x.td_events, 6),
    map(id) { x.td_map(id, b.ptr, b.n); return String.fromCharCode(...b.view.slice(0, W * H)); },
    path(h, lane) { const n = x.td_path(h, lane, u.ptr, u.n) >>> 0; return Array.from(u.view.slice(0, n)); },
    stats(kind, level, spec = 0) {
      x.td_stats(kind, level, spec, f.ptr, f.n);
      const v = f.view, o = {};
      STATS.forEach((k, n) => { o[k] = v[n]; });
      return o;
    },
    preview(wave) { x.td_preview(wave, u.ptr, u.n); return Array.from(u.view.slice(0, 8)); },
    save(h) { const n = x.td_save(h, i.ptr, i.n) >>> 0; return n ? Array.from(i.view.slice(0, n)) : null; },
    load(data) {
      if (!Array.isArray(data) || data.length > i.n) return 0n;
      i.view.set(data);
      return x.td_load(i.ptr, data.length);
    },
  };
}
