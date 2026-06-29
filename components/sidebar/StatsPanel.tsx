'use client'

import { BarChart2, Clock, BookOpen, Zap, Flame, TrendingUp } from 'lucide-react'
import { useAppStore } from '@/store'
import { formatMinutes, formatDate } from '@/utils/format'
import { useReadingTimer } from '@/hooks/useReadingTimer'
import { cn } from '@/utils/cn'

export function StatsPanel() {
  const { stats, activePdfId, pdfs, currentLineIndex, allLines } = useAppStore()
  const { formatted: timerFormatted, isActive } = useReadingTimer()

  const pdf = pdfs.find((p) => p.id === activePdfId)
  const lines = activePdfId ? allLines[activePdfId] ?? [] : []
  const progress = lines.length > 0 ? Math.round((currentLineIndex / lines.length) * 100) : 0

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000)
    const key = d.toISOString().split('T')[0]
    const data = stats.dailyStats[key]
    return {
      key,
      label: d.toLocaleDateString('en', { weekday: 'short' }),
      minutes: data?.minutes ?? 0,
    }
  })

  const maxMinutes = Math.max(...last7Days.map((d) => d.minutes), 1)

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-3 py-2.5 border-b border-border/30 sticky top-0 bg-surface z-10">
        <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Statistics
        </span>
      </div>

      <div className="p-3 flex flex-col gap-4">
        {/* Session timer */}
        {isActive && (
          <div className="rounded-xl bg-accent/10 border border-accent/20 p-3 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-accent/15 flex items-center justify-center">
              <Clock className="w-4 h-4 text-accent" />
            </div>
            <div>
              <p className="text-xs text-text-muted">Session</p>
              <p className="text-lg font-mono font-semibold text-accent tabular-nums">
                {timerFormatted}
              </p>
            </div>
          </div>
        )}

        {/* Current PDF progress */}
        {pdf && (
          <div className="rounded-xl bg-elevated border border-border p-3">
            <p className="text-xs text-text-muted mb-2 font-medium">Current Document</p>
            <p className="text-xs text-text-primary font-medium truncate mb-2">{pdf.name}</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-xs font-mono text-accent tabular-nums">{progress}%</span>
            </div>
            <p className="text-[10px] text-text-muted mt-1.5">
              {currentLineIndex + 1} / {lines.length} lines
            </p>
          </div>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-2">
          <StatCard
            icon={Clock}
            label="Total Time"
            value={formatMinutes(stats.totalMinutes)}
            color="text-blue-400"
          />
          <StatCard
            icon={BookOpen}
            label="Words Read"
            value={stats.totalWordsRead > 999
              ? `${(stats.totalWordsRead / 1000).toFixed(1)}k`
              : stats.totalWordsRead.toString()}
            color="text-purple-400"
          />
          <StatCard
            icon={Zap}
            label="Avg Speed"
            value={stats.avgWordsPerMinute > 0 ? `${stats.avgWordsPerMinute} wpm` : '—'}
            color="text-yellow-400"
          />
          <StatCard
            icon={Flame}
            label="Streak"
            value={stats.currentStreak > 0 ? `${stats.currentStreak}d` : '—'}
            color="text-orange-400"
          />
        </div>

        {/* Daily bar chart */}
        <div className="rounded-xl bg-elevated border border-border p-3">
          <div className="flex items-center gap-1.5 mb-3">
            <TrendingUp className="w-3.5 h-3.5 text-text-muted" />
            <p className="text-xs font-medium text-text-muted">Last 7 Days</p>
          </div>
          <div className="flex items-end gap-1.5 h-16">
            {last7Days.map(({ key, label, minutes }) => (
              <div key={key} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end" style={{ height: 48 }}>
                  <div
                    className={cn(
                      'w-full rounded-sm transition-all duration-500',
                      minutes > 0 ? 'bg-accent/60' : 'bg-border/40'
                    )}
                    style={{ height: `${Math.max((minutes / maxMinutes) * 48, minutes > 0 ? 4 : 2)}px` }}
                    title={`${formatMinutes(minutes)}`}
                  />
                </div>
                <span className="text-[9px] text-text-muted">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Longest streak */}
        {stats.longestStreak > 0 && (
          <p className="text-[11px] text-text-muted text-center">
            Longest streak:{' '}
            <span className="text-accent font-medium">{stats.longestStreak} days</span>
          </p>
        )}
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType
  label: string
  value: string
  color: string
}) {
  return (
    <div className="rounded-xl bg-elevated border border-border p-3">
      <Icon className={cn('w-4 h-4 mb-1.5', color)} aria-hidden="true" />
      <p className="text-xs text-text-muted">{label}</p>
      <p className="text-base font-semibold text-text-primary font-mono tabular-nums mt-0.5">
        {value}
      </p>
    </div>
  )
}
