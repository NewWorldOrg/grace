'use client'

import { formatDateTime, formatMonthDay } from 'lib/dateTime'
import { formatNumber } from 'lib/format'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from 'components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/ui/tabs'
import DataTable, { type DataTableColumnDef } from 'components/common/DataTable'
import DiscordLinkPrompt from 'components/common/DiscordLinkPrompt'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import TableEmpty from 'components/common/TableEmpty'

interface MedicationHistory {
  id: number
  drugName: string
  amount: number
  medicationDate: string
}

interface DashboardPageProps {
  histories: MedicationHistory[]
  discordLinked?: boolean
}

const COLORS = [
  '#0073bb',
  '#dd6b20',
  '#2ea597',
  '#9469d6',
  '#df3312',
  '#89bdee',
]

const PERIOD_OPTIONS = [
  { value: '7', label: '1週間' },
  { value: '14', label: '2週間' },
  { value: '30', label: '1ヶ月' },
  { value: '90', label: '3ヶ月' },
  { value: 'all', label: '全期間' },
]

function filterByPeriod(histories: MedicationHistory[], days: string) {
  if (days === 'all') return histories
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - Number(days))
  return histories.filter((h) => new Date(h.medicationDate) >= cutoff)
}

// --- 日別服薬回数 ---

function buildDailyCount(histories: MedicationHistory[]) {
  const map = new Map<string, number>()
  for (const h of histories) {
    const date = h.medicationDate.substring(0, 10)
    map.set(date, (map.get(date) ?? 0) + 1)
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date: formatMonthDay(date), count }))
}

// --- 日別服薬回数 (薬別) ---

function buildDailyCountByDrug(histories: MedicationHistory[]) {
  const drugs = [...new Set(histories.map((h) => h.drugName))]
  const map = new Map<string, Record<string, number>>()
  for (const h of histories) {
    const date = h.medicationDate.substring(0, 10)
    if (!map.has(date)) map.set(date, {})
    const day = map.get(date)!
    day[h.drugName] = (day[h.drugName] ?? 0) + 1
  }
  return {
    data: [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, counts]) => ({ date: formatMonthDay(date), ...counts })),
    drugs,
  }
}

// --- 薬別割合 ---

function buildDrugBreakdown(histories: MedicationHistory[]) {
  const map = new Map<string, number>()
  for (const h of histories) {
    map.set(h.drugName, (map.get(h.drugName) ?? 0) + 1)
  }
  return [...map.entries()].map(([name, value]) => ({ name, value }))
}

// --- 時間帯別分布 ---

function buildHourlyDistribution(histories: MedicationHistory[]) {
  const map = new Map<number, number>()
  for (const h of histories) {
    const match = h.medicationDate.match(/T(\d{2})/)
    if (match) {
      const hour = Number(match[1])
      map.set(hour, (map.get(hour) ?? 0) + 1)
    }
  }
  return Array.from({ length: 24 }, (_, i) => ({
    hour: `${String(i).padStart(2, '0')}時`,
    count: map.get(i) ?? 0,
  }))
}

// --- 週別服薬回数 (薬別) ---

function getMonday(date: Date) {
  const d = new Date(date)
  const day = d.getDay()
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1))
  d.setHours(0, 0, 0, 0)
  return d
}

function fmtShort(d: Date) {
  return `${d.getMonth() + 1}/${d.getDate()}`
}

function buildWeeklyCountByDrug(histories: MedicationHistory[]) {
  const drugs = [...new Set(histories.map((h) => h.drugName))]
  const map = new Map<
    number,
    { label: string; counts: Record<string, number> }
  >()

  for (const h of histories) {
    const monday = getMonday(new Date(h.medicationDate))
    const key = monday.getTime()
    if (!map.has(key)) {
      const sunday = new Date(monday)
      sunday.setDate(sunday.getDate() + 6)
      map.set(key, {
        label: `${fmtShort(monday)}~${fmtShort(sunday)}`,
        counts: {},
      })
    }
    const week = map.get(key)!
    week.counts[h.drugName] = (week.counts[h.drugName] ?? 0) + 1
  }

  return {
    data: [...map.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, { label, counts }]) => {
        const row: Record<string, string | number> = { week: label }
        for (const drug of drugs) {
          row[drug] = counts[drug] ?? 0
        }
        return row
      }),
    drugs,
  }
}

// --- コンポーネント ---

function PeriodSelect({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
  return (
    <Select
      items={PERIOD_OPTIONS}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next)
      }}
    >
      <SelectTrigger className="w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {PERIOD_OPTIONS.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function DailyCountChart({ histories }: { histories: MedicationHistory[] }) {
  const data = useMemo(() => buildDailyCount(histories), [histories])
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" fontSize={12} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="count" name="服薬回数" fill="#0073bb" />
      </BarChart>
    </ResponsiveContainer>
  )
}

function DailyCountByDrugChart({
  histories,
}: {
  histories: MedicationHistory[]
}) {
  const { data, drugs } = useMemo(
    () => buildDailyCountByDrug(histories),
    [histories],
  )
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" fontSize={12} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        {drugs.map((drug, i) => (
          <Bar
            key={drug}
            dataKey={drug}
            name={drug}
            fill={COLORS[i % COLORS.length]}
            stackId="count"
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

function DrugBreakdownChart({ histories }: { histories: MedicationHistory[] }) {
  const data = useMemo(() => buildDrugBreakdown(histories), [histories])
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          label={({ name, percent }) =>
            `${name} (${((percent ?? 0) * 100).toFixed(0)}%)`
          }
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => `${value}回`} />
      </PieChart>
    </ResponsiveContainer>
  )
}

function HourlyChart({ histories }: { histories: MedicationHistory[] }) {
  const data = useMemo(() => buildHourlyDistribution(histories), [histories])
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="hour" fontSize={12} interval={2} />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="count" name="回数" fill="#2ea597" />
      </BarChart>
    </ResponsiveContainer>
  )
}

function WeeklyCountChart({ histories }: { histories: MedicationHistory[] }) {
  const { data, drugs } = useMemo(
    () => buildWeeklyCountByDrug(histories),
    [histories],
  )
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="week" fontSize={12} />
        <YAxis allowDecimals={false} />
        <Tooltip formatter={(value) => `${value}回`} />
        <Legend />
        {drugs.map((drug, i) => (
          <Line
            key={drug}
            type="monotone"
            dataKey={drug}
            name={drug}
            stroke={COLORS[i % COLORS.length]}
            strokeWidth={2}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

interface RecentHistoryItem {
  id: string
  name: string
  amount: number
  takenAt: string
}

const recentHistoryColumns: DataTableColumnDef<RecentHistoryItem>[] = [
  {
    id: 'name',
    header: '薬名',
    cell: ({ row }) => row.original.name,
  },
  {
    id: 'amount',
    header: '服薬量(mg)',
    cell: ({ row }) => `${formatNumber(row.original.amount, 'ja')}mg`,
  },
  {
    id: 'takenAt',
    header: '服薬日時',
    cell: ({ row }) => (
      <span className="whitespace-normal">{row.original.takenAt}</span>
    ),
  },
]

function RecentHistoryTable({ histories }: { histories: MedicationHistory[] }) {
  const router = useRouter()
  const recentItems: RecentHistoryItem[] = histories.map((h) => ({
    id: String(h.id),
    name: h.drugName,
    amount: h.amount,
    takenAt: formatDateTime(h.medicationDate),
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>直近の服薬履歴 ({recentItems.length})</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <DataTable
          columns={recentHistoryColumns}
          data={recentItems}
          trackBy="id"
          empty={<TableEmpty title="服薬履歴はありません" />}
          onRowClick={(item) => router.push(`/medication/history/${item.id}`)}
          scrollAreaClassName="max-h-[500px] overflow-auto"
        />
      </CardContent>
    </Card>
  )
}

const pad = (value: number) => String(value).padStart(2, '0')

const MOCK_HISTORIES: MedicationHistory[] = Array.from(
  { length: 30 },
  (_, i) => {
    const day = pad(23 - Math.floor(i / 2))
    const time = `${pad(7 + (i % 3))}:${pad((i * 13) % 60)}`
    return {
      id: i + 1,
      drugName: ['レボチロキシン', 'ロキソプロフェン', 'アムロジピン'][i % 3],
      amount: [50, 60, 5][i % 3],
      medicationDate: `2026-03-${day}T${time}:00+09:00`,
    }
  },
)

function MockDashboardContent() {
  return (
    <div className="flex flex-col gap-5">
      <Card>
        <CardHeader>
          <CardTitle>服薬分析</CardTitle>
        </CardHeader>
        <CardContent>
          <DailyCountChart histories={MOCK_HISTORIES} />
        </CardContent>
      </Card>
      <RecentHistoryTable histories={MOCK_HISTORIES.slice(0, 10)} />
    </div>
  )
}

export default function DashboardPage({
  histories,
  discordLinked,
}: DashboardPageProps) {
  const [period, setPeriod] = useState('30')
  const [activeTab, setActiveTab] = useState('daily-count')

  const filtered = useMemo(
    () => filterByPeriod(histories, period),
    [histories, period],
  )

  if (discordLinked === false) {
    return (
      <div className="flex flex-col gap-5">
        <DiscordLinkPrompt>
          <MockDashboardContent />
        </DiscordLinkPrompt>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-end">
        <PeriodSelect value={period} onChange={setPeriod} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>服薬分析</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList
              className="scroll-fade-x max-w-full justify-start overflow-x-auto"
              onClick={(e) => {
                const tab = (e.target as HTMLElement).closest('[role="tab"]')
                tab?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
              }}
            >
              <TabsTrigger value="daily-count">日別回数</TabsTrigger>
              <TabsTrigger value="daily-by-drug">日別回数(薬別)</TabsTrigger>
              <TabsTrigger value="weekly-by-drug">週別回数(薬別)</TabsTrigger>
              <TabsTrigger value="hourly">時間帯別</TabsTrigger>
              <TabsTrigger value="drug-breakdown">薬別割合</TabsTrigger>
            </TabsList>
            <TabsContent value="daily-count">
              <DailyCountChart histories={filtered} />
            </TabsContent>
            <TabsContent value="daily-by-drug">
              <DailyCountByDrugChart histories={filtered} />
            </TabsContent>
            <TabsContent value="weekly-by-drug">
              <WeeklyCountChart histories={filtered} />
            </TabsContent>
            <TabsContent value="hourly">
              <HourlyChart histories={filtered} />
            </TabsContent>
            <TabsContent value="drug-breakdown">
              <DrugBreakdownChart histories={filtered} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <RecentHistoryTable histories={filtered} />
    </div>
  )
}
