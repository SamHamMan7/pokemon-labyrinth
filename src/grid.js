// Movement rules on a Gen 3 map: collision bits, height levels, ledges, ice, arrow tiles and one-way edges.
// Shared by the game, the test bot and the tool that picks which maps can be walked through.
export const DIR = [[0, 1], [0, -1], [-1, 0], [1, 0]]; // down, up, left, right
export const [DOWN, UP, LEFT, RIGHT] = [0, 1, 2, 3], OPP = [1, 0, 3, 2];
export let MB = {}; export const setBehaviours = m => { MB = m; build(); };
let GRASS, WATER, JUMP, SLIDE, SPIN, NOENTER, NOEXIT, DOORS, ARROWS, CAVE, WALKS;
function build() {
  const S = (...n) => new Set(n.map(k => MB['MB_' + k])), M = o => new Map(Object.entries(o).map(([k, v]) => [MB['MB_' + k], v]));
  GRASS = S('TALL_GRASS', 'LONG_GRASS', 'ASHGRASS', 'LONG_GRASS_SOUTH_EDGE', 'CYCLING_ROAD_PULL_DOWN_GRASS'); CAVE = S('CAVE', 'INDOOR_ENCOUNTER', 'DEEP_SAND');
  WATER = S('POND_WATER', 'INTERIOR_DEEP_WATER', 'DEEP_WATER', 'WATERFALL', 'SOOTOPOLIS_DEEP_WATER', 'OCEAN_WATER', 'UNUSED_SOOTOPOLIS_DEEP_WATER', 'NO_SURFACING', 'UNUSED_SOOTOPOLIS_DEEP_WATER_2', 'SEAWEED', 'SEAWEED_NO_SURFACING', 'FAST_WATER', 'CYCLING_ROAD_WATER', 'EASTWARD_CURRENT', 'WESTWARD_CURRENT', 'NORTHWARD_CURRENT', 'SOUTHWARD_CURRENT');
  JUMP = M({ JUMP_EAST: 3, JUMP_WEST: 2, JUMP_NORTH: 1, JUMP_SOUTH: 0 }); SLIDE = M({ SLIDE_EAST: 3, SLIDE_WEST: 2, SLIDE_NORTH: 1, SLIDE_SOUTH: 0 }); WALKS = M({ WALK_EAST: 3, WALK_WEST: 2, WALK_NORTH: 1, WALK_SOUTH: 0 });
  SPIN = M({ SPIN_RIGHT: 3, SPIN_LEFT: 2, SPIN_UP: 1, SPIN_DOWN: 0 });
  const im = { IMPASSABLE_EAST: [3], IMPASSABLE_WEST: [2], IMPASSABLE_NORTH: [1], IMPASSABLE_SOUTH: [0], IMPASSABLE_NORTHEAST: [1, 3], IMPASSABLE_NORTHWEST: [1, 2], IMPASSABLE_SOUTHEAST: [0, 3], IMPASSABLE_SOUTHWEST: [0, 2], IMPASSABLE_SOUTH_AND_NORTH: [0, 1], IMPASSABLE_WEST_AND_EAST: [2, 3] };
  NOEXIT = M(im); NOENTER = NOEXIT; DOORS = S('ANIMATED_DOOR', 'WATER_DOOR', 'PETALBURG_GYM_DOOR'); ARROWS = M({ EAST_ARROW_WARP: 3, WEST_ARROW_WARP: 2, NORTH_ARROW_WARP: 1, SOUTH_ARROW_WARP: 0, WATER_SOUTH_ARROW_WARP: 0, DEEP_SOUTH_WARP: 0, STAIRS_OUTSIDE_ABANDONED_SHIP: 1, SHOAL_CAVE_ENTRANCE: 0 });
}
export class Grid {
  // cells: metatile id | collision << 10 | height << 12; beh: behaviour of each metatile id
  constructor(w, h, cells, beh, objects = () => null) { Object.assign(this, { w, h, cells, beh, objects }); }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  id(x, y) { return this.cells[y * this.w + x] & 1023; }
  b(x, y) { return this.in(x, y) ? this.beh[this.id(x, y)] : 255; }
  solid(x, y) { return !this.in(x, y) || (this.cells[y * this.w + x] >> 10 & 3) !== 0; }
  z(x, y) { return this.cells[y * this.w + x] >> 12; }
  grass(x, y) { return GRASS.has(this.b(x, y)); } cave(x, y) { return CAVE.has(this.b(x, y)); }
  water(x, y) { return WATER.has(this.b(x, y)); } door(x, y) { return DOORS.has(this.b(x, y)); } arrow(x, y) { const a = ARROWS.get(this.b(x, y)); return a === undefined ? -1 : a; }
  ice(x, y) { const b = this.b(x, y); return b === MB.MB_ICE || b === MB.MB_TRICK_HOUSE_PUZZLE_8_FLOOR; }
  spin(x, y) { return SPIN.get(this.b(x, y)) ?? -1; } slide(x, y) { return SLIDE.get(this.b(x, y)) ?? WALKS.get(this.b(x, y)) ?? -1; } stop(x, y) { return this.b(x, y) === MB.MB_STOP_SPINNING; }
  // Try one step. Returns null when blocked, else {x, y, z, jump}
  step(x, y, z, d) {
    const [dx, dy] = DIR[d], X = x + dx, Y = y + dy; if (!this.in(X, Y)) return null;
    if (JUMP.get(this.b(X, Y)) === d) { const x2 = X + dx, y2 = Y + dy; if (this.in(x2, y2) && !this.solid(x2, y2) && !this.objects(x2, y2) && !this.water(x2, y2)) return { x: x2, y: y2, z: this.z(x2, y2) || z, jump: true }; return null; }
    if (this.solid(X, Y) || this.water(X, Y)) return null;
    if (NOEXIT.get(this.b(x, y))?.includes(d) || NOENTER.get(this.b(X, Y))?.includes(OPP[d])) return null;
    const t = this.z(X, Y); if (z && t && t !== 15 && t !== z) return null;
    if (this.objects(X, Y)) return null; return { x: X, y: Y, z: t === 15 ? z : t };
  }
  // Direction the tile itself pushes you, or -1. `d` is the way you were moving, `sp` whether you are already spinning.
  forced(x, y, d, sp) { const s = this.spin(x, y); if (s >= 0) return { d: s, spin: true }; if (sp && !this.stop(x, y)) return { d, spin: true }; const l = this.slide(x, y); if (l >= 0) return { d: l }; if (this.ice(x, y)) return { d }; return null; }
  // A whole move, sliding included. Returns the resting place and the tiles passed.
  move(x, y, z, d) { let s = this.step(x, y, z, d); if (!s) return null; const path = [s]; let sp = false; for (let n = 0; n < 200; n++) { const f = this.forced(s.x, s.y, d, sp); if (!f) break; d = f.d; sp = !!f.spin; const t = this.step(s.x, s.y, s.z, d); if (!t) break; s = t; path.push(s); } return { ...s, path, d }; }
  // Shortest walk from a start to every tile it can rest on. Returns Map "x,y" -> {n, from, d}
  reach(x, y, z, stop) { const k = (x, y, z) => (z * this.h + y) * this.w + x, seen = new Map([[k(x, y, z), { x, y, z, n: 0, from: null }]]), q = [[x, y, z]]; for (let i = 0; i < q.length; i++) { const [a, b, c] = q[i], me = seen.get(k(a, b, c)); if (stop?.(a, b)) continue; for (let d = 0; d < 4; d++) { const m = this.move(a, b, c, d); if (!m) continue; const kk = k(m.x, m.y, m.z); if (!seen.has(kk)) { seen.set(kk, { x: m.x, y: m.y, z: m.z, n: me.n + m.path.length, from: me, d, path: m.path }); q.push([m.x, m.y, m.z]); } } } return seen; }
}
