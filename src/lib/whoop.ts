import { HALF_KM } from './running'
import { cacheLife } from 'next/cache'

export interface WhoopRunStats {
  longestRun4wkKm: number
  longestRunKm: number
  half: HalfStats
  totalDistanceYearKm: number
  mostRecentRun: { date: string; distanceKm: number } | null
  streakWeeks: number
  // km per calendar week since Jan 1, oldest first — index 0 is the week
  // containing Jan 1, the last entry is the current (possibly partial) week.
  weeklyDistanceKm: number[]
}

// `stale: true` means this isn't a live read — either the last successfully
// fetched stats (served because the live call just failed) or, when there's
// no prior success to fall back to, none of it.
export interface WhoopResult {
  stats: WhoopRunStats | null
  stale: boolean
}

interface WhoopWorkout {
  sport_name: string
  start: string
  end?: string
  score?: { distance_meter?: number } | null
}

const FOUR_WEEKS_MS = 28 * 24 * 60 * 60 * 1000
const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const HISTORY_WEEKS = 12
const HISTORY_MS = (HISTORY_WEEKS - 1) * WEEK_MS + FOUR_WEEKS_MS
const MAX_PAGES = 60

const REFRESH_TOKEN_KEY = 'whoop:refresh_token'
const LAST_GOOD_STATS_KEY = 'whoop:last_good_stats'

async function redisGet(key: string): Promise<string | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return null
  const res = await fetch(`${url}/get/${key}`, { cache: 'no-store', headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) return null
  const data = await res.json()
  return typeof data?.result === 'string' ? data.result : null
}

async function redisSet(key: string, value: string): Promise<void> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) return
  const res = await fetch(`${url}/set/${key}`, {
    cache: 'no-store',
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: value,
  })
  if (!res.ok) throw new Error('WHOOP cache write failed')
}

// WHOOP rotates its refresh token on every use (the old one is invalidated
// the moment a new access token is minted), unlike Strava's, which stays
// valid forever. So the current token can't just live in a static env var
// — it's read from and written back to a tiny Upstash Redis store (REST
// API, no client library needed) every time this function actually runs.
// The same store also keeps the last successfully fetched stats, so a
// failed live call has something better than a bare zero to fall back to.
function getStoredRefreshToken(): Promise<string | null> {
  return redisGet(REFRESH_TOKEN_KEY)
}

function storeRefreshToken(refreshToken: string): Promise<void> {
  return redisSet(REFRESH_TOKEN_KEY, refreshToken)
}

// Guards against a stale cached entry left over from a previous shape of
// WhoopRunStats (e.g. a field got renamed) — treat it as absent rather than
// handing the caller a value with missing fields.
function isValidStats(value: unknown): value is WhoopRunStats {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return (
    typeof v.longestRunKm === 'number' &&
    !!v.half && typeof v.half === 'object' &&
    typeof v.longestRun4wkKm === 'number' &&
    typeof v.totalDistanceYearKm === 'number' &&
    typeof v.streakWeeks === 'number' &&
    Array.isArray(v.weeklyDistanceKm) &&
    (v.mostRecentRun === null || typeof v.mostRecentRun === 'object')
  )
}

async function getLastGoodStats(year: number): Promise<WhoopRunStats | null> {
  const raw = await redisGet(`${LAST_GOOD_STATS_KEY}:${year}`)
  // The previous deployment stored only 2026 mileage, without a year key.
  if (!raw && year === 2026) {
    const legacy = JSON.parse(await redisGet(LAST_GOOD_STATS_KEY) ?? 'null')
    if (legacy?.mostRecentRun?.date?.startsWith('2026-')) {
      const stats = { ...legacy, longestRunKm: legacy.longestRun4wkKm, half: { best: null, projected: null, weekly: [] } }
      if (isValidStats(stats)) return stats
    }
  }
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw)
    if (!isValidStats(parsed)) return null
    // Retain the last projection from before weekly history was introduced.
    if (!Array.isArray(parsed.half.weekly)) parsed.half.weekly = []
    return parsed
  } catch {
    return null
  }
}

function storeLastGoodStats(year: number, stats: WhoopRunStats): Promise<void> {
  return redisSet(`${LAST_GOOD_STATS_KEY}:${year}`, JSON.stringify(stats))
}

// Counts backward from the most recent week bucket (the same buckets the
// chart draws) so the two numbers can never disagree about which weeks had
// a run — they used to be computed from two different week alignments
// (this one a rolling 7-days-from-now window, the chart calendar weeks
// from Jan 1), which could and did disagree.
function computeStreakWeeks(weeklyDistanceKm: number[]): number {
  let streak = 0
  for (let i = weeklyDistanceKm.length - 1; i >= 0; i--) {
    if (weeklyDistanceKm[i] <= 0) break
    streak++
  }
  return streak
}

function computeWeeklyDistanceKm(runs: WhoopWorkout[], yearStart: number, now: number): number[] {
  const weekCount = Math.max(0, Math.floor((now - yearStart) / WEEK_MS) + 1)
  const weeks = Array<number>(weekCount).fill(0)
  for (const run of runs) {
    const index = Math.floor((new Date(run.start).getTime() - yearStart) / WEEK_MS)
    if (index >= 0 && index < weeks.length) weeks[index] += distanceKm(run)
  }
  return weeks
}

export interface HalfStats {
  projected: number | null
  weekly: {
    date: string
    finish: number | null
    run?: { date: string; km: number; seconds: number }
  }[]
  best: number | null
}

function yearStartMs(year: number) {
  return Date.parse(`${year}-01-01T00:00:00+05:30`)
}

function distanceKm(run: WhoopWorkout) {
  return (run.score?.distance_meter ?? 0) / 1000
}

// Riegel's formula uses elapsed seconds. Keep projections separate from
// recorded efforts, since WHOOP doesn't provide splits for longer runs.
function halfStats(workouts: WhoopWorkout[], yearStart: number, now: number): HalfStats {
  const samples = Array.from({ length: HISTORY_WEEKS }, (_, i) =>
    now - (HISTORY_WEEKS - 1 - i) * WEEK_MS)
  const weekly: HalfStats['weekly'] = samples.map(time => ({
    date: new Date(time).toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' }),
    finish: null,
  }))
  let best: number | null = null
  for (const run of workouts) {
    const km = distanceKm(run)
    const start = Date.parse(run.start)
    const end = Date.parse(run.end ?? '')
    if (!(Number.isFinite(km) && km >= 5 && start < end && end <= now)) continue
    const seconds = (end - start) / 1000
    if (start >= yearStart && km >= HALF_KM) {
      best = Math.min(best ?? Infinity, seconds)
    }
    if (now - start > HISTORY_MS || km > 22) continue
    const finish = seconds * (HALF_KM / km) ** 1.06
    const date = new Date(start).toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' })
    // Reconstruct the estimate available at each date, excluding later runs.
    samples.forEach((time, i) => {
      const point = weekly[i]
      if (end <= time && time - start <= FOUR_WEEKS_MS && finish < (point.finish ?? Infinity)) {
        point.finish = finish
        point.run = { date, km, seconds }
      }
    })
  }
  return { weekly, projected: weekly[weekly.length - 1].finish, best }
}

export function computeRunStats(workouts: WhoopWorkout[], year: number, timestamp: number): WhoopRunStats {
  const yearStart = yearStartMs(year)
  const now = Math.min(timestamp, yearStartMs(year + 1) - 1)
  const runs = workouts.filter(r => Date.parse(r.start) >= yearStart && Date.parse(r.start) <= now)
  const last4wk = runs.filter(r => now - new Date(r.start).getTime() <= FOUR_WEEKS_MS)

  const longestRun4wkKm = last4wk.reduce((max, r) => Math.max(max, distanceKm(r)), 0)
  const totalDistanceYearKm = runs.reduce((sum, r) => sum + distanceKm(r), 0)

  const mostRecent = [...runs].sort(
    (a, b) => new Date(b.start).getTime() - new Date(a.start).getTime()
  )[0]
  const mostRecentRun = mostRecent
    ? { date: new Date(mostRecent.start).toLocaleDateString('sv-SE', { timeZone: 'Asia/Kolkata' }), distanceKm: distanceKm(mostRecent) }
    : null

  const weeklyDistanceKm = computeWeeklyDistanceKm(runs, yearStart, now)

  return {
    longestRun4wkKm,
    longestRunKm: runs.reduce((max, run) => Math.max(max, distanceKm(run)), 0),
    half: halfStats(workouts, yearStart, now),
    totalDistanceYearKm,
    mostRecentRun,
    streakWeeks: computeStreakWeeks(weeklyDistanceKm),
    weeklyDistanceKm,
  }
}

async function fetchAllWorkouts(accessToken: string, after: number, until: number): Promise<WhoopWorkout[]> {
  const workouts: WhoopWorkout[] = []
  let nextToken: string | undefined

  for (let page = 0; page < MAX_PAGES; page++) {
    const params = new URLSearchParams({
      end: new Date(until).toISOString(),
      limit: '25',
      start: new Date(after).toISOString(),
      ...(nextToken ? { nextToken } : {}),
    })
    const res = await fetch(`https://api.prod.whoop.com/developer/v2/activity/workout?${params}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: 'no-store',
    })
    // Do not publish or cache partial history: it undercounts weekly totals and streaks.
    if (!res.ok) throw new Error(`WHOOP workout page failed (HTTP ${res.status})`)
    const data = await res.json()
    if (!Array.isArray(data?.records)) throw new Error('Invalid WHOOP workout page')
    workouts.push(...data.records)
    nextToken = data.next_token || undefined
    if (!nextToken) return workouts
  }

  throw new Error('WHOOP workout pagination did not finish')
}

// The live path. Requires WHOOP_CLIENT_ID / WHOOP_CLIENT_SECRET plus a
// refresh token seeded into Upstash. Returns null on any failure — missing
// env vars, an invalidated refresh token, a network error — so the caller
// can fall back to the last known-good stats instead.
async function refreshAccessToken(): Promise<string | null> {
  const clientId = process.env.WHOOP_CLIENT_ID
  const clientSecret = process.env.WHOOP_CLIENT_SECRET
  if (!clientId || !clientSecret) return null

  const refreshToken = await getStoredRefreshToken()
  if (!refreshToken) return null

  const tokenRes = await fetch('https://api.prod.whoop.com/oauth/oauth2/token', {
    cache: 'no-store',
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      scope: 'offline',
    }),
  })
  if (!tokenRes.ok) return null
  const tokenData = await tokenRes.json()
  const accessToken = tokenData?.access_token
  const newRefreshToken = tokenData?.refresh_token
  if (typeof accessToken !== 'string' || typeof newRefreshToken !== 'string') return null

  // Persist the rotated token before doing anything else with the access
  // token, so a failure fetching workouts below never strands us with an
  // already-invalidated refresh token.
  await storeRefreshToken(newRefreshToken)

  return accessToken
}

// A request for the archive can overlap a request for the active year.
// Share an in-flight rotation, but don't persist access tokens in the Next
// cache. A later refresh (including another deployment) can invalidate them.
let pendingToken: Promise<string | null> | undefined
async function getAccessToken() {
  pendingToken ??= refreshAccessToken().finally(() => { pendingToken = undefined })
  return pendingToken
}

async function fetchLive(year: number): Promise<WhoopRunStats | null> {
  try {
    const accessToken = await getAccessToken()
    if (!accessToken) return null
    const now = Date.now()
    const until = Math.min(now, yearStartMs(year + 1))
    // At New Year, December training still informs the projection.
    const after = Math.min(yearStartMs(year), until - HISTORY_MS)
    const workouts = await fetchAllWorkouts(accessToken, after, until)
    const runs = workouts.filter(w => w.sport_name === 'running')

    return computeRunStats(runs, year, now)
  } catch (error) {
    console.warn('Failed to fetch WHOOP run stats', error)
    return null
  }
}

export async function fetchWhoopRunStats(year: number): Promise<WhoopResult> {
  // Prerender next year using current form without counting this year's miles.
  if (Date.now() < yearStartMs(year)) {
    // Share the active year's hourly refresh and its last-good Redis fallback.
    const { stats: previous, stale } = await cachedRunStats(year - 1)
    const stats = computeRunStats([], year, Date.now())
    if (previous) stats.half = { ...previous.half, best: null }
    return { stats, stale }
  }
  return cachedRunStats(year)
}

async function cachedRunStats(year: number): Promise<WhoopResult> {
  'use cache'
  cacheLife('hours')
  const live = await fetchLive(year)
  if (live) {
    await storeLastGoodStats(year, live).catch(() => console.warn('Unable to save WHOOP stats'))
    return { stats: live, stale: false }
  }

  cacheLife({ stale: 30, revalidate: 300, expire: 600 })
  const lastGood = await getLastGoodStats(year).catch(() => null)
  return { stats: lastGood, stale: true }
}
