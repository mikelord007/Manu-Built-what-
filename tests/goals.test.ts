import { test } from 'node:test'
import { NextRequest } from 'next/server'
import { proxy } from '../src/proxy'
import assert from 'node:assert/strict'
import { goalsYear } from '../src/lib/calendar'
import { computeRunStats } from '../src/lib/whoop'
import { duration, HALF_KM } from '../src/lib/running'

const midnight = Date.parse('2026-12-31T18:30:00Z')
const day = 86400000
function run(time: number, minutes: number, km = 10) {
  return {
    sport_name: 'running',
    start: new Date(time).toISOString(),
    end: new Date(time + minutes * 60000).toISOString(),
    score: { distance_meter: km * 1000 },
  }
}

test('the new goals start at midnight in India', () => {
  assert.equal(goalsYear(new Date(midnight - 1)), 2026)
  assert.equal(goalsYear(new Date(midnight)), 2027)
})

test('the 2027 preview retires when the public goals page switches at midnight', t => {
  t.mock.timers.enable({ apis: ['Date'], now: midnight - 1 })
  const request = (path: string) => proxy(new NextRequest('https://example.org' + path))
  assert.equal(request('/').headers.get('x-middleware-next'), '1')
  assert.equal(request('/home-2027').headers.get('location'), 'https://example.org/')
  assert.equal(request('/goals').headers.get('x-middleware-next'), '1')
  assert.equal(request('/goals?recap=half-marathon').headers.get('x-middleware-next'), '1')
  assert.equal(request('/goals/2027').headers.get('location'), 'https://example.org/goals')
  const preview = request('/goals?preview=2027')
  assert.equal(preview.headers.get('x-middleware-rewrite'), 'https://example.org/goals/2027?preview=2027')
  assert.equal(preview.headers.get('x-robots-tag'), 'noindex')
  assert.equal(request('/goals?preview=2028').headers.get('x-middleware-next'), '1')
  t.mock.timers.tick(1)
  assert.equal(request('/goals?recap=half-marathon').headers.get('location'), 'https://example.org/goals/2026?recap=half-marathon')
  assert.equal(request('/').headers.get('x-middleware-rewrite'), 'https://example.org/home-2027')
  assert.equal(request('/goals').headers.get('x-middleware-rewrite'), 'https://example.org/goals/2027')
  assert.equal(request('/goals').headers.get('x-robots-tag'), null)
  assert.equal(request('/goals?preview=2027').headers.get('location'), 'https://example.org/goals')
  assert.equal(request('/goals?preview=2027&ref=home').headers.get('location'), 'https://example.org/goals?ref=home')
})

test('December form carries over but yearly mileage and finishes do not', () => {
  const runs = [run(midnight - day, 134, HALF_KM), run(midnight, 65)]
  const now = midnight + day
  const archive = computeRunStats(runs, 2026, now)
  const current = computeRunStats(runs, 2027, now)
  assert.equal(archive.longestRunKm, HALF_KM)
  assert.equal(archive.half.best, 134 * 60)
  assert.equal(current.half.best, null)
  assert.equal(current.totalDistanceYearKm, 10)
  assert.deepEqual(current.weeklyDistanceKm, [10])
  assert.equal(current.mostRecentRun?.date, '2027-01-01')
  assert.equal(current.half.projected, 134 * 60)
})

test('faster 10K improves estimated pace without claiming a finish', () => {
  const runs = [run(midnight, 65), run(midnight + 30 * day, 60)]
  const { half } = computeRunStats(runs, 2027, midnight + 31 * day)
  assert.equal(half.projected, 3600 * (HALF_KM / 10) ** 1.06)
  assert.equal(half.weekly.length, 12)
  assert.equal(half.weekly[10].finish, 3900 * (HALF_KM / 10) ** 1.06)
  assert.equal(half.weekly[11].finish, half.projected)
  assert.equal(half.weekly[11].date, '2027-02-01')
  assert.equal(half.best, null)
  assert.equal(duration(Math.floor(135 * 60 / HALF_KM)), '6:23')
})

test('each point records the best eligible run and drops it after 28 days', () => {
  const runs = [run(midnight, 55), run(midnight + 20 * day, 65)]
  const { half } = computeRunStats(runs, 2027, midnight + 29 * day)
  assert.deepEqual(half.weekly[10].run, { date: '2027-01-01', km: 10, seconds: 3300 })
  assert.deepEqual(half.weekly[11].run, { date: '2027-01-21', km: 10, seconds: 3900 })
  assert.equal(half.weekly[6].run, undefined)
})

test('no projection for old, short, untimed or invalid runs', () => {
  const runs = [run(midnight, 50), run(midnight + 60 * day, 10, 2),
    run(midnight + 60 * day, -1), { ...run(midnight + 60 * day, 60), end: undefined }]
  const { half } = computeRunStats(runs, 2027, midnight + 61 * day)
  assert.equal(half.projected, null)
  assert.equal(half.best, null)
  assert.ok(half.weekly.some(point => point.finish !== null))
  assert.equal(half.weekly[11].finish, null)
})
