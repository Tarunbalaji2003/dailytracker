import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import { CheckCircle2, Clock, Bell, Wallet, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { activitiesRepo } from '@/lib/repositories/activities'
import { remindersRepo } from '@/lib/repositories/reminders'
import { expensesRepo } from '@/lib/repositories/expenses'
import { formatCurrency } from '@/lib/utils'
import type { Activity, Reminder, Expense } from '@/lib/types'

function TodaySkeleton() {
  return (
    <div className="space-y-4 p-4">
      {[1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-24 w-full" />
      ))}
    </div>
  )
}

export default function TodayPage() {
  const today = format(new Date(), 'yyyy-MM-dd')

  const { data: activities, isLoading: loadingAct } = useQuery({
    queryKey: ['activities'],
    queryFn: activitiesRepo.list,
  })

  const { data: reminders, isLoading: loadingRem } = useQuery({
    queryKey: ['reminders'],
    queryFn: remindersRepo.list,
  })

  const { data: expenses, isLoading: loadingExp } = useQuery({
    queryKey: ['expenses'],
    queryFn: expensesRepo.list,
  })

  const isLoading = loadingAct || loadingRem || loadingExp

  const todayActivities = activities?.filter((a: Activity) => a.date === today) ?? []
  const pendingReminders = reminders?.filter((r: Reminder) => r.status === 'pending') ?? []
  const todayExpenses = expenses?.filter((e: Expense) => e.date === today) ?? []
  const todaySpend = todayExpenses.reduce((sum: number, e: Expense) => sum + Number(e.amount), 0)

  return (
    <div className="flex flex-1 flex-col overflow-auto pb-20">
      <PageHeader title="Today" />
      {isLoading ? (
        <TodaySkeleton />
      ) : (
        <div className="mx-auto w-full max-w-lg space-y-4 p-4">
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <CheckCircle2 className="h-8 w-8 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{todayActivities.length}</p>
                  <p className="text-xs text-muted-foreground">Activities</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <Wallet className="h-8 w-8 text-orange-500" />
                <div>
                  <p className="text-2xl font-bold">{formatCurrency(todaySpend)}</p>
                  <p className="text-xs text-muted-foreground">Spent today</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4" /> Activities
              </CardTitle>
            </CardHeader>
            <CardContent>
              {todayActivities.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">No activities logged today</p>
              ) : (
                <ul className="space-y-2">
                  {todayActivities.map((a: Activity) => (
                    <li key={a.id} className="flex items-center justify-between rounded-md bg-secondary/50 px-3 py-2">
                      <span className="text-sm font-medium">{a.title}</span>
                      <Badge variant="secondary">{a.category}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Bell className="h-4 w-4" /> Reminders
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingReminders.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">All clear!</p>
              ) : (
                <ul className="space-y-2">
                  {pendingReminders.slice(0, 5).map((r: Reminder) => (
                    <li key={r.id} className="flex items-center justify-between rounded-md bg-secondary/50 px-3 py-2">
                      <span className="text-sm">{r.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(r.remind_at_iso), 'HH:mm')}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {todayExpenses.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sparkles className="h-4 w-4" /> Today's Expenses
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {todayExpenses.map((e: Expense) => (
                    <li key={e.id} className="flex items-center justify-between rounded-md bg-secondary/50 px-3 py-2">
                      <span className="text-sm">{e.description}</span>
                      <span className="text-sm font-medium">{formatCurrency(Number(e.amount))}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
