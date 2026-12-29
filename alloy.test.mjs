// node alloy.test.mjs : checks the solver inside index.html
import {readFileSync} from 'node:fs'
import assert from 'node:assert'
const src = readFileSync(new URL('index.html', import.meta.url), 'utf8').split('//<solver>')[1].split('//</solver>')[0]
const {solve, ALLOYS, METALS, VESSELS, usable, identify, slotsUsed, blocked, enoughFor, WASH, pack, heat, nextLoad, topUp, leftover, plan, bellows} = new Function(src + ';return {solve,ALLOYS,METALS,VESSELS,usable,identify,slotsUsed,blocked,enoughFor,WASH,pack,heat,nextLoad,topUp,leftover,plan,bellows}')()
let seed = 7; const rnd = n => (seed = seed * 48271 % 2147483647) % n
let slowest = 0, hit = 0
const check = (alloy, vessel, goal, inv) => {
  const t = performance.now(), m = solve(alloy, vessel, goal, inv); slowest = Math.max(slowest, performance.now() - t)
  if (!m) return m
  hit++
  let sum = 0, slots = 0
  for (const p of m.parts) {
    const mb = p.take.reduce((a, [k, n]) => { assert(n <= inv[p.metal][k]); assert(!WASH[k], `${k} ore does not melt`); slots += Math.ceil(n / 16); return a + n * METALS[p.metal][2][k][1] }, 0)
    assert.equal(mb, p.mb); sum += mb
    const [lo, hi] = ALLOYS[alloy][p.metal]; assert(mb * 100 >= lo * m.total && mb * 100 <= hi * m.total)
  }
  assert.equal(sum, m.total); assert(sum <= VESSELS[vessel].cap); assert(slots <= VESSELS[vessel].slots)
  // the bench must recognise what the solver filled in, and agree on slots
  const mix = Object.fromEntries(m.parts.map(p => [p.metal, Object.fromEntries(p.take)])), id = identify(mix)
  assert.equal(id.name, alloy); assert.equal(id.total, m.total); assert.equal(slotsUsed(mix), slots)
  return m
}
// every alloy, random stocks, both vessels
for (const a in ALLOYS) for (const v in VESSELS) for (let i = 0; i < 6; i++) {
  const inv = {}; for (const m in ALLOYS[a]) { inv[m] = {}; for (const k in METALS[m][2]) inv[m][k] = rnd(30) }
  check(a, v, (1 + rnd(20)) * 100, inv)
}
// against brute force on small bronze stocks
for (let i = 0; i < 300; i++) {
  const inv = {copper:{small:rnd(5),pellet:rnd(7),briquet:rnd(4),rich:9}, tin:{small:rnd(4),pellet:rnd(3),normal:9}}, goal = (1 + rnd(3)) * 100, ok = []
  for (let a = 0; a <= inv.copper.small; a++) for (let b = 0; b <= inv.copper.pellet; b++) for (let c = 0; c <= inv.copper.briquet; c++)
    for (let d = 0; d <= inv.tin.small; d++) for (let e = 0; e <= inv.tin.pellet; e++) {
      const cu = a*5+b*20+c*80, sn = d*5+e*20, T = cu + sn, slots = [a,b,c,d,e].filter(Boolean).length
      if (T && slots <= 4 && sn*100 >= 8*T && sn*100 <= 12*T) ok.push(T)
    }
  const up = ok.filter(T => T >= goal), want = up.length ? Math.min(...up) : ok.length ? Math.max(...ok) : undefined
  assert.equal(check('Bronze', 'small', goal, inv)?.total, want)
}
assert.equal(solve('Bronze', 'small', 100, {}), null)
// plans: collect exactly what one asks for, fill and melt until done, and the goal is met in the loads it promised
let plans = 0
const some = L => { const P = L.filter(() => rnd(3) === 0); return P.length ? P : [L[rnd(L.length)]] } // one or more sizes
const worth = inv => Object.entries(inv).reduce((t, [m, h]) => t + Object.entries(h).reduce((u, [k, n]) => u + n * METALS[m][2][k][1], 0), 0)
for (const alloy in ALLOYS) for (const vessel in VESSELS) {
  const kinds = m => Object.keys(METALS[m][2]).filter(k => WASH[k] || usable(m, vessel).some(([u]) => u === k)), metals = Object.keys(ALLOYS[alloy])
  if (metals.some(m => !kinds(m).length)) continue
  for (let i = 0; i < 12; i++) {
    const pick = Object.fromEntries(metals.map(m => [m, some(kinds(m))])), goal = [1, 4, 40, 1 + rnd(150)][i % 4], p = plan(alloy, vessel, goal, pick), tag = JSON.stringify([alloy, vessel, goal, pick])
    if (!p) { assert.equal(vessel, 'small', tag); continue } // big pieces can be too coarse for 4 slots
    assert(p.makes >= goal, tag)
    const total = Object.values(p.need).reduce((a, b) => a + b)
    for (const m of metals) assert(p.need[m] * 100 >= ALLOYS[alloy][m][0] * total && p.need[m] * 100 <= ALLOYS[alloy][m][1] * total, tag)
    const inv = {}; for (const m of metals) { inv[m] = {...p.pieces[m]}; assert(Object.keys(inv[m]).every(k => pick[m].includes(k)), tag); assert(worth({[m]:inv[m]}) >= p.need[m], tag) }
    let made = 0, loads = 0, stock = inv
    while (made < goal) {
      const had = worth(stock), {load:b, inv:rest} = nextLoad(alloy, vessel, (goal - made) * 100, stock, plan(alloy, vessel, goal - made, pick)); assert(b && b.total >= 100, `${tag} stuck at ${made}`)
      assert.equal(worth(rest) + b.total, had, tag); assert(Object.values(rest).flatMap(Object.values).every(n => n >= 0), tag)
      assert(b.parts.reduce((t, x) => t + x.take.reduce((u, [k, n]) => u + n * METALS[x.metal][2][k][1], 0), 0) === b.total, tag)
      stock = rest
      made += Math.floor(b.total / 100); loads++
    }
    assert(loads <= p.loads.reduce((t, l) => t + l.times, 0), `${tag} took ${loads} loads`); plans++
  }
}
{ const p = plan('Andesite alloy (zinc)', 'crucible', 40, {andesite:['rock'], zinc:['normal']}); assert.equal(p.makes, 40); assert.equal(p.need.andesite + p.need.zinc, 4000) }
// the suggestion mixes sizes, and pieces already on hand are used as they are instead of being repacked
{
  const both = ['pellet', 'briquet'], pick = {copper:both, zinc:both, bismuth:both}, p = plan('Bismuth bronze', 'crucible', 14, pick)
  assert(Object.values(p.pieces).every(L => (L.pellet || 0) < 4), JSON.stringify(p.pieces)); assert(Object.values(p.pieces).some(L => L.pellet && L.briquet))
  const stock = {copper:{briquet:8, pellet:9}, zinc:{briquet:3, pellet:5}, bismuth:{briquet:2, pellet:7}}, x = nextLoad('Bismuth bronze', 'crucible', 1400, stock, p)
  assert.equal(x.load.total, 1400); assert.deepEqual([x.washed, x.repacked], [[], []])
}
// never 4 of a small piece where a bigger one would do: in what to collect, and in each load wherever a slot is free
for (const alloy in ALLOYS) for (const vessel in VESSELS) for (const goal of [1, 2, 7, 10, 14, 30, 40, 57]) {
  const pick = Object.fromEntries(Object.keys(ALLOYS[alloy]).map(m => [m, METALS[m][2].briquet ? ['powder', 'pellet', 'briquet'] : usable(m, vessel).slice(0, 1).map(([k]) => k)]))
  const p = Object.values(pick).every(L => L.length) && plan(alloy, vessel, goal, pick); if (!p) continue
  const tag = JSON.stringify([alloy, vessel, goal, p])
  for (const L of Object.values(p.pieces)) assert(!(L.powder >= 4 || L.pellet >= 4), tag)
  for (const l of p.loads) { const mix = Object.fromEntries(l.parts.map(x => [x.metal, Object.fromEntries(x.take)]))
    for (const m in mix) for (const [a, b] of [['powder', 'pellet'], ['pellet', 'briquet']]) if (mix[m][a] >= 4) assert(slotsUsed({...mix, [m]:{...mix[m], [a]:mix[m][a] % 4, [b]:(mix[m][b] || 0) + Math.floor(mix[m][a] / 4)}}) > VESSELS[vessel].slots, tag) }
}
// washing one metal's ore leaves another metal's pellets as they are
assert(nextLoad('Bismuth bronze', 'crucible', 1400, {copper:{normal:30}, zinc:{normal:14}, bismuth:{pellet:14}}).repacked.every(([m]) => m !== 'bismuth'))
// leftovers: melting what the plan asks for on top of them still makes the goal, and never overfills
let tops = 0
for (const alloy in ALLOYS) for (const rest of [5, 30, 65, 95]) for (const goal of [1, 4, 39, 40, 41, 90]) {
  const metals = Object.keys(ALLOYS[alloy]), pick = Object.fromEntries(metals.map(m => { const L = Object.keys(METALS[m][2]).filter(k => WASH[k] || usable(m, 'crucible').some(([u]) => u === k)); return [m, some(L)] })), tag = JSON.stringify([alloy, rest, goal, pick])
  // a real leftover: the middle of the ranges, scaled to whatever was left
  const mid = solve(alloy, 'crucible', 1000, Object.fromEntries(metals.map(m => [m, Object.fromEntries(Object.keys(METALS[m][2]).map(k => [k, 999]))])))
  const total = mid.total, old = {name:alloy, total:rest, mb:Object.fromEntries(mid.parts.map(p => [p.metal, p.mb * rest / total]))}
  const p = plan(alloy, 'crucible', goal, pick, old); assert(p && p.makes >= goal, tag)
  let stock = Object.fromEntries(metals.map(m => [m, {...p.pieces[m]}])), made = 0, left = old, loads = 0
  while (made < goal) {
    const {load, inv, pour} = topUp(alloy, 'crucible', (goal - made) * 100, stock, plan(alloy, 'crucible', goal - made, pick, left), left)
    assert(load && ++loads < 9, `${tag} stuck at ${made}`); if (pour) left = null
    const r = identify(Object.fromEntries(load.parts.map(x => [x.metal, Object.fromEntries(x.take)])), left)
    assert.equal(r.name, alloy, tag); assert.equal(r.total, load.total + (left?.total || 0), tag); assert(r.total <= VESSELS.crucible.cap, tag)
    made += Math.floor(r.total / 100); left = leftover(r); stock = inv
    assert(!left || left.total < 100 && Math.abs(Object.values(left.mb).reduce((a, b) => a + b) - left.total) < 1e-6, tag)
  }
  tops++
}
// contents typed in: whatever is in the crucible, the plan finishes the goal on top of it, or `blocked` says why not
let filled = 0, jams = 0
for (const alloy in ALLOYS) for (let i = 0; i < 30; i++) {
  const metals = Object.keys(ALLOYS[alloy]), key = alloy.toLowerCase().replace(/ /g, '_'), mb = {}, top = [90, 700, 2500][i % 3]
  for (const m of metals) if (rnd(2)) mb[m] = 1 + rnd(top)
  if (i % 4 === 0) mb[key] = 1 + rnd(1500)
  let total = Object.values(mb).reduce((a, b) => a + b, 0); if (!total || total > 4000) continue
  const base = {mb, total}, jam = blocked(alloy, base), goal = [1, 7, 40, 60][rnd(4)], pick = Object.fromEntries(metals.map(m => [m, usable(m, 'crucible').map(([k]) => k)])), p = plan(alloy, 'crucible', goal, pick, base), tag = JSON.stringify([alloy, base, goal, jam])
  if (jam) { assert(!p, tag); const k = 1 - jam.pour / total; assert(jam.pour > 0 && jam.pour <= total && !blocked(alloy, k > 0 ? {total:total * k, mb:Object.fromEntries(Object.entries(mb).map(([m, x]) => [m, x * k]))} : null), tag); jams++; continue }
  if (!p) { assert(!METALS[metals[0]][2].powder || !metals.every(m => METALS[m][2].powder), tag); continue } // pieces too coarse for the room left
  let stock = Object.fromEntries(metals.map(m => [m, {...p.pieces[m]}])), made = 0, left = base, loads = 0
  assert(p.makes >= goal && enoughFor(alloy, goal, metals.map(m => p.need[m]), p, base), tag)
  while (made < goal) {
    const {load, inv, pour} = topUp(alloy, 'crucible', (goal - made) * 100, stock, plan(alloy, 'crucible', goal - made, pick, left), left)
    assert(load && ++loads < 9, `${tag} stuck at ${made}`); if (pour) left = null
    const r = identify(Object.fromEntries(load.parts.map(x => [x.metal, Object.fromEntries(x.take)])), left)
    assert.equal(r.name, alloy, tag); assert(r.total <= VESSELS.crucible.cap, tag)
    made += Math.floor(r.total / 100); left = leftover(r); stock = inv
  }
  filled++
}
assert.deepEqual(blocked('Brass', {mb:{copper:100, tin:10}, total:110}), {odd:['tin']})
{ const j = blocked('Bronze', {mb:{copper:3900}, total:3900}); assert.deepEqual([j.add, j.much], [340, ['copper']]) } // 3900 / 0.92 = 4240
assert.equal(blocked('Bronze', {mb:{copper:900}, total:900}), null)
{ const p = plan('Bronze', 'crucible', 2, {copper:['pellet'], tin:['pellet']}, {mb:{copper:180}, total:180}); assert.deepEqual([p.need.copper, p.need.tin, p.makes], [0, 20, 2]) }
// finished alloy melts in without counting as any of its metals, as in the game
assert.equal(identify({}, {mb:{bronze:300}, total:300}).name, 'Bronze')
assert.equal(identify({copper:{pellet:9}, tin:{pellet:1}}, {mb:{bronze:300}, total:300}).name, 'Bronze')
assert.equal(identify({copper:{pellet:9}}, {mb:{bronze:300}, total:300}).name, null)
assert.equal(leftover({mb:{copper:270, tin:30}, total:300, name:'Bronze'}), null)
assert.deepEqual(leftover({mb:{copper:297, tin:33}, total:330, name:'Bronze'}).total, 30)
assert.equal(identify({copper:{pellet:3}, tin:{pellet:1}}).name, null)
assert.equal(identify({copper:{pellet:4}, tin:{small:0}}).name, 'Copper')
assert.equal(identify({}).total, 0)
assert(!usable('steel', 'small').some(([k]) => k === 'ingot'))
for (const m in METALS) for (const v in VESSELS) assert(!usable(m, v).some(([k]) => WASH[k]))
// washed ore keeps its worth and is packed tightly
for (const k in WASH) assert.equal(WASH[k] * METALS.copper[2].powder[1], METALS.copper[2][k][1])
for (let n = 1; n <= 200; n++) {
  const g = pack(n); assert.equal(g.powder + g.pellet * 4 + g.briquet * 16, n)
assert(g.powder < 4 && g.pellet < 4, `${n} packed loosely`)
}
// heat levels, worked out by hand from the game's cut-offs
for (const [t, name] of Object.entries({1:'Warming', 79:'Warming ★★★★', 80:'Hot', 230:'Very Hot', 270:'Very Hot ★', 420:'Very Hot ★★★', 929:'Bright Red ★★★★', 930:'Orange', 985:'Orange ★', 1060:'Orange ★★★', 1080:'Orange ★★★★', 1350:'Yellow White ★★', 1400:'White', 1453:'White ★★', 1485:'White ★★★★', 1535:'Brilliant White', 2000:'Brilliant White'})) assert.equal(heat(+t), name)
// bellows: half as much again, at most 600 more
assert.deepEqual([1350, 1415, 1550, 900, 603].map(bellows), [1950, 2015, 2150, 1350, 904])
// worst case: large stock that can never satisfy the recipe
check('Weak blue steel', 'crucible', 4000, {black_steel:{ingot:40},steel:{ingot:40,nugget:400},bismuth_bronze:{ingot:40},sterling_silver:{ingot:1}})
console.log(`ok, ${hit} mixes and ${plans} plans checked, ${tops} on top of leftovers, ${filled} on other contents (${jams} blocked), slowest ${slowest.toFixed(0)} ms`)
