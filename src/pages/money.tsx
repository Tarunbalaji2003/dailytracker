import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO, subMonths } from 'date-fns'
import { Wallet, Plus } from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/empty-state'
import { expensesRepo } from '@/lib/repositories/expenses'
import { formatCurrency } from '@/lib/utils'
import type { Expense } from '@/lib/types'

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316']

const CATEGORIES = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Education', 'Other']

export default function MoneyPage() {
  const qc = useQueryClient()
  const [showAdd, setShowAdd] = useState(false)
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [desc, setDesc] = useState('')

  const { data: expenses, isLoading } = useQuery({
    queryKey: ['expenses'],
    queryFn: expensesRepo.list,
  })

  const addExpense = useMutation({
    mutationFn: () =>
      expensesRepo.create({
        date: format(new Date(), 'yyyy-MM-dd'),
        amount: Number(amount),
        currency: 'INR',
        category,
        description: desc,
        payment_method: 'UPI',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses'] })
      setAmount(''); setDesc(''); setShowAdd(false)
      toast.success('Expense added')
    },
  })

  const now = new Date()
  const monthExpenses = expenses?.filter((e: Expense) => {
    try {
      return isWithinInterval(parseISO(e.date), { start: startOfMonth(now), end: endOfMonth(now) })
    } catch { return false }
  }) ?? []

  const weekExpenses = expenses?.filter((e: Expense) => {
    try {
      return isWithinInterval(parseISO(e.date), { start: startOfWeek(now), end: endOfWeek(now) })
    } catch { return false }
  }) ?? []

  const monthTotal = monthExpenses.reduce((s: number, e: Expense) => s + Number(e.amount), 0)
  const weekTotal = weekExpenses.reduce((s: number, e: Expense) => s + Number(e.amount), 0)

  const byCategory = monthExpenses.reduce<Record<string, number>>((acc, e: Expense) => {
    acc[e.category] = (acc[e.category] ?? 0) + Number(e.amount)
    return acc
  }, {})
  const pieData = Object.entries(byCategory).map(([name, value]) => ({ name, value }))

  const categoryList = Object.entries(byCategory)
    .map(([name, value]) => ({ name, value, pct: monthTotal > 0 ? Math.round((value / monthTotal) * 100) : 0 }))
    .sort((a, b) => b.value - a.value)

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const m = subMonths(now, 5 - i)
    const mStart = startOfMonth(m)
    const mEnd = endOfMonth(m)
    const label = format(m, 'MMM')
    const total = expenses?.filter((e: Expense) => {
      try { return isWithinInterval(parseISO(e.date), { start: mStart, end: mEnd }) } catch { return false }
    }).reduce((s: number, e: Expense) => s + Number(e.amount), 0) ?? 0
    return { label, total }
  })

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = format(d, 'yyyy-MM-dd')
    const label = format(d, 'EEE')
    const total = expenses?.filter((e: Expense) => e.date === key).reduce((s: number, e: Expense) => s + Number(e.amount), 0) ?? 0
    return { label, total }
  })

  return (
    <div className="flex flex-1 flex-col overflow-auto pb-20">
      <PageHeader title="Money" />
      <div className="mx-auto w-full max-w-lg space-y-4 p-4">
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">This week</p>
              <p className="text-xl font-bold">{formatCurrency(weekTotal)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-xs text-muted-foreground">This month</p>
              <p className="text-xl font-bold">{formatCurrency(monthTotal)}</p>
            </CardContent>
          </Card>
        </div>

        <Button variant="outline" className="w-full" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="mr-2 h-4 w-4" /> Add Expense
        </Button>

        {showAdd && (
          <Card>
            <CardContent className="space-y-3 p-4">
              <Input type="number" placeholder="Amount (₹)" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <Input placeholder="Description" value={desc} onChange={(e) => setDesc(e.target.value)} />
              <Button className="w-full" onClick={() => addExpense.mutate()} disabled={!amount || addExpense.isPending}>
                Save
              </Button>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <Skeleton className="h-48 w-full" />
        ) : !expenses?.length ? (
          <EmptyState icon={Wallet} title="No expenses" description="Start tracking your spending" />
        ) : (
          <>
            {pieData.length > 0 && (
              <Card>
                <CardHeader className="pb-0">
                  <CardTitle className="text-base">By Category (Month)</CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center p-4">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader className="pb-0">
                <CardTitle className="text-base">Last 7 Days</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={last7}>
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-0">
                <CardTitle className="text-base">Monthly Spend (Last 6 Months)</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={monthlyData}>
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                    <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Category Breakdown (This Month)</CardTitle>
              </CardHeader>
              <CardContent>
                {categoryList.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">No expenses this month</p>
                ) : (
                  <div className="space-y-3">
                    {categoryList.map(({ name, value, pct }, i) => (
                      <div key={name}>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                            <span>{name}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-muted-foreground">{pct}%</span>
                            <span className="font-medium">{formatCurrency(value)}</span>
                          </div>
                        </div>
                        <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-secondary">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${pct}%`, backgroundColor: COLORS[i % COLORS.length] }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
