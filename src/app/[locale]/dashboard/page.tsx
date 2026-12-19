import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { resolveSessionUser } from '@/lib/auth/session-user'
import { createServerClient } from '@/lib/supabase/server'
import { approvalLabel, APPROVED_GAMES_FOR_CREATOR_BADGE } from '@/lib/approval'
import { hasCreatorBadgeDisplay } from '@/lib/social-approval'
import RoleSetup from '@/components/dashboard/RoleSetup'
import ParentInviteCard from '@/components/dashboard/ParentInviteCard'
import ParentKidGames from '@/components/dashboard/ParentKidGames'
import SavedGamesSection from '@/components/dashboard/SavedGamesSection'
import MyLiveRooms from '@/components/dashboard/MyLiveRooms'
import type { SupportedLocale } from '@/types'

interface Props {
  params: Promise<{ locale: SupportedLocale }>
}

export const metadata: Metadata = {
  title: 'Dashboard — EduPlay',
  description: 'Your EduPlay dashboard: the activities you created, with links to create and play.',
  robots: { index: false },
}

interface MyActivity {
  id: string
  title: string
  type: string | null
  subject: string | null
  grade: string | null
  is_public: boolean | null
  approval_status?: string | null
  created_at: string | null
}

// DASHBOARD BATCH 2026-10-30. The Navbar has linked to /[locale]/dashboard
// since the UI batch, but no route existed, so the link 404'd. This is the
// minimal functional version: signed-in user's own activities only.
// Honesty rules for this page:
//   * No invented stats — the only number shown is the real count of the
//     signed-in user's activities returned by the database query below.
//   * The activities query needs migration 005 (activities.teacher_id).
//     Until the owner runs it, the query errors and the page says so
//     plainly instead of showing an empty list as if the user had created
//     nothing. Same for a missing public.users row (migration 004).
//   * Programme games (teacher_id NULL) never appear here: they belong to
//     no user, and the PUT/DELETE ownership check protects them.
export default async function DashboardPage({ params: paramsPromise }: Props) {
  const params = await paramsPromise
  const locale = params.locale
  const sessionUser = await resolveSessionUser()
  if (!sessionUser) {
    redirect(`/${locale}/login`)
  }

  let activities: MyActivity[] = []
  let myCount: number | null = null
  let approvedCount: number | null = null
  let listUnavailable = false

  if (!sessionUser.userId) {
    listUnavailable = true
  } else {
    const supabase = createServerClient()
    // APPROVAL BATCH 2026-10-30: try with approval_status; if migration
    // 007 has not been run yet, fall back to the old columns so the list
    // still works (status then shows as Approved).
    const withStatus = await supabase
      .from('activities')
      .select('id, title, type, subject, grade, is_public, approval_status, created_at', { count: 'exact' })
      .eq('teacher_id', sessionUser.userId)
      .order('created_at', { ascending: false })
      .range(0, 49)
    if (!withStatus.error) {
      activities = (withStatus.data ?? []) as MyActivity[]
      myCount = withStatus.count ?? activities.length
      // SOCIAL APPROVAL 2026-11-04: the Creator badge is computed live
      // from real approved games (display only, never a gate), not read
      // from a stored column.
      const { count: approved } = await supabase
        .from('activities')
        .select('id', { count: 'exact', head: true })
        .eq('teacher_id', sessionUser.userId)
        .eq('approval_status', 'approved')
      approvedCount = approved ?? 0
    } else if (/approval_status/i.test(withStatus.error.message ?? '')) {
      const legacy = await supabase
        .from('activities')
        .select('id, title, type, subject, grade, is_public, created_at', { count: 'exact' })
        .eq('teacher_id', sessionUser.userId)
        .order('created_at', { ascending: false })
        .range(0, 49)
      if (legacy.error) {
        listUnavailable = true
      } else {
        activities = (legacy.data ?? []) as MyActivity[]
        myCount = legacy.count ?? activities.length
      }
    } else {
      listUnavailable = true
    }
  }

  // LIVE RECORDS 2026-11-08: the teacher's past hosted rooms, for
  // the "My live rooms" section below. Server-fetched like the
  // activities list (same teacher_id ownership). Needs migration
  // 013 (live_sessions.teacher_id + live_players.finished_at):
  // until it runs, the teacher_id query errors and the section says
  // so plainly instead of pretending there are no rooms. A missing
  // finished_at column falls back to the 003 columns, so old rooms
  // still list (their "played" count then uses score > 0).
  interface MyLiveRoomPlayer {
    nickname: string
    score: number
    correct_answers: number | null
    finished_at: string | null
  }
  interface MyLiveRoom {
    id: string
    room_code: string
    activity_id: string
    activity_title: string | null
    status: string
    created_at: string | null
    players: MyLiveRoomPlayer[]
  }
  let liveRooms: MyLiveRoom[] = []
  let liveRoomsUnavailable = false
  if (sessionUser.userId) {
    const supabase = createServerClient()
    const roomsRes = await supabase
      .from('live_sessions')
      .select('id, room_code, activity_id, status, created_at')
      .eq('teacher_id', sessionUser.userId)
      .order('created_at', { ascending: false })
      .range(0, 49)
    if (roomsRes.error) {
      liveRoomsUnavailable = true
    } else {
      const rows = (roomsRes.data ?? []) as Array<{
        id: string
        room_code: string
        activity_id: string
        status: string
        created_at: string | null
      }>
      const activityTitles = new Map<string, string>()
      const activityIds = [...new Set(rows.map((r) => r.activity_id))]
      if (activityIds.length > 0) {
        const acts = await supabase.from('activities').select('id, title').in('id', activityIds)
        for (const a of (acts.data ?? []) as Array<{ id: string; title: string }>) {
          activityTitles.set(a.id, a.title)
        }
      }
      const sessionIds = rows.map((r) => r.id)
      const playersBySession = new Map<string, MyLiveRoomPlayer[]>()
      if (sessionIds.length > 0) {
        const withFinished = await supabase
          .from('live_players')
          .select('session_id, nickname, score, correct_answers, finished_at')
          .in('session_id', sessionIds)
          .order('score', { ascending: false })
        const playersRes =
          withFinished.error && /finished_at/i.test(withFinished.error.message ?? '')
            ? await supabase
                .from('live_players')
                .select('session_id, nickname, score, correct_answers')
                .in('session_id', sessionIds)
                .order('score', { ascending: false })
            : withFinished
        if (!playersRes.error) {
          for (const p of (playersRes.data ?? []) as Array<{
            session_id: string
            nickname: string
            score: number
            correct_answers: number | null
            finished_at?: string | null
          }>) {
            const list = playersBySession.get(p.session_id) ?? []
            list.push({
              nickname: p.nickname,
              score: p.score,
              correct_answers: p.correct_answers,
              finished_at: p.finished_at ?? null,
            })
            playersBySession.set(p.session_id, list)
          }
        }
      }
      liveRooms = rows.map((r) => ({
        id: r.id,
        room_code: r.room_code,
        activity_id: r.activity_id,
        activity_title: activityTitles.get(r.activity_id) ?? null,
        status: r.status,
        created_at: r.created_at,
        players: playersBySession.get(r.id) ?? [],
      }))
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)' }}>
      <div className="container-page" style={{ padding: '2rem 1rem' }}>
        <h1 className="heading-display" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
          Dashboard
        </h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
          Signed in as {sessionUser.email}
          {sessionUser.role ? ` · Role: ${sessionUser.role}` : ''}
          {approvedCount !== null && hasCreatorBadgeDisplay(approvedCount) ? ' · ⭐ Creator badge' : ''}
        </p>
        {approvedCount !== null && hasCreatorBadgeDisplay(approvedCount) ? (
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
            You have earned the Creator badge ({approvedCount} approved games, threshold{' '}
            {APPROVED_GAMES_FOR_CREATOR_BADGE}) — an achievement only. Every new game still
            needs 3 test approvals before it can go public.
          </p>
        ) : sessionUser.role === null ? (
          <div style={{ marginBottom: '1.5rem' }}>
            <RoleSetup />
          </div>
        ) : (
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem' }}>
            {sessionUser.role === 'student'
              ? 'Your games wait for 3 test approvals before they can go public. Share each game\'s test link with 12 friends — if 3 approve, it goes public.'
              : ''}
          </p>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <Link href={`/${locale}/create`} className="btn-primary" style={{ padding: '0.6rem 1.2rem' }}>
            Create a game
          </Link>
          <Link href={`/${locale}/browse`} className="btn-ghost" style={{ padding: '0.6rem 1.2rem' }}>
            Browse games
          </Link>
          {/* SOCIAL EDITOR (2026-11-07, final 6, item 13): social
              media creators only — the page itself refuses kids
              (role 'student'), so the link is hidden for them here. */}
          {sessionUser.role !== 'student' ? (
            <Link href={`/${locale}/creator/social-editor`} className="btn-ghost" style={{ padding: '0.6rem 1.2rem' }}>
              Social editor
            </Link>
          ) : null}
          {/* IMAGE REVIEW QUEUE (2026-11-07, batch 1): the owner
              personally approves or rejects every picture — the link
              shows only for role 'admin'. */}
          {sessionUser.role === 'admin' ? (
            <Link href={`/${locale}/admin/image-reviews`} className="btn-ghost" style={{ padding: '0.6rem 1.2rem' }}>
              🖼️ Review images
            </Link>
          ) : null}
        </div>

        {/* KIDS SOCIAL APPROVAL v1 (2026-11-04): kid creators invite a
            parent; parents see their linked kids' games. Both cards
            render their own empty/setup states. */}
        {sessionUser.role === 'student' ? <ParentInviteCard locale={locale} /> : null}
        {sessionUser.role === 'parent' ? <ParentKidGames locale={locale} /> : null}

        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          My saved games
        </h2>
        <div style={{ marginBottom: '2rem' }}>
          <SavedGamesSection locale={locale} />
        </div>

        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>
          My activities{myCount !== null ? ` (${myCount})` : ''}
        </h2>

        {listUnavailable ? (
          <p style={{ color: 'var(--color-text-muted)' }}>
            Your activities list is not available yet. It needs the owner-run
            database setup (migrations 004 and 005) before your created games
            can be listed here. Creating and browsing still work from the
            links above once sign-in is configured.
          </p>
        ) : activities.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)' }}>
            You have not created any games yet. Use &ldquo;Create a game&rdquo;
            above to make your first one.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '0.75rem' }}>
            {activities.map((activity) => (
              <li
                key={activity.id}
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1rem',
                }}
              >
                <Link
                  href={`/${locale}/play/${activity.id}`}
                  style={{ fontWeight: 700, textDecoration: 'none', color: 'var(--color-primary)' }}
                >
                  {activity.title}
                </Link>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', margin: '0.25rem 0 0' }}>
                  {[activity.type, activity.subject, activity.grade].filter(Boolean).join(' · ')}
                  {activity.is_public === false ? ' · Private' : ''}
                  {activity.approval_status ? ` · ${approvalLabel(activity.approval_status)}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}

        {/* LIVE RECORDS 2026-11-08: the teacher's past hosted rooms
            (room code, game, date, how many played, each student's
            marks) with each room's printable report. On-platform
            only — no downloads, no outside tool. */}
        <MyLiveRooms locale={locale} rooms={liveRooms} unavailable={liveRoomsUnavailable} />
      </div>
    </div>
  )
}
