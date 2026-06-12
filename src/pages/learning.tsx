import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { GraduationCap, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/page-header'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/empty-state'
import { learningRepo } from '@/lib/repositories/learning'
import type { LearningPlan } from '@/lib/types'

export default function LearningPage() {
  const qc = useQueryClient()
  const [showAdd, setShowAdd] = useState(false)
  const [topic, setTopic] = useState('')
  const [goal, setGoal] = useState('')

  const { data: plans, isLoading } = useQuery({
    queryKey: ['learning'],
    queryFn: learningRepo.list,
  })

  const addPlan = useMutation({
    mutationFn: () => learningRepo.create({ topic, goal, progress_pct: 0, status: 'active' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['learning'] }); setTopic(''); setGoal(''); setShowAdd(false); toast.success('Plan added') },
  })

  const updateProgress = useMutation({
    mutationFn: ({ id, pct }: { id: string; pct: number }) => learningRepo.update(id, { progress_pct: pct }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['learning'] }),
  })

  return (
    <div className="flex flex-1 flex-col overflow-auto pb-20">
      <PageHeader title="Learning" />
      <div className="mx-auto w-full max-w-lg space-y-4 p-4">
        <Button variant="outline" className="w-full" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="mr-2 h-4 w-4" /> New Learning Plan
        </Button>

        {showAdd && (
          <Card>
            <CardContent className="space-y-3 p-4">
              <Input placeholder="Topic (e.g. Rust, System Design)" value={topic} onChange={(e) => setTopic(e.target.value)} autoFocus />
              <Input placeholder="Goal" value={goal} onChange={(e) => setGoal(e.target.value)} />
              <Button className="w-full" onClick={() => addPlan.mutate()} disabled={!topic.trim() || addPlan.isPending}>
                Add Plan
              </Button>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 w-full" />)}</div>
        ) : !plans?.length ? (
          <EmptyState icon={GraduationCap} title="No learning plans" description="Start tracking your learning goals" />
        ) : (
          <div className="space-y-3">
            {plans.map((p: LearningPlan) => (
              <Card key={p.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{p.topic}</CardTitle>
                  {p.goal && <p className="text-xs text-muted-foreground">{p.goal}</p>}
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Progress value={Number(p.progress_pct)} className="flex-1" />
                    <span className="text-sm font-medium">{p.progress_pct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Number(p.progress_pct)}
                    onChange={(e) => updateProgress.mutate({ id: p.id, pct: Number(e.target.value) })}
                    className="w-full accent-primary"
                    aria-label={`Progress for ${p.topic}`}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
