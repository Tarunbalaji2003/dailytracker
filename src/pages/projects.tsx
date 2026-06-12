import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { FolderKanban, Plus, ChevronRight } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/empty-state'
import { projectsRepo } from '@/lib/repositories/projects'
import { tasksRepo } from '@/lib/repositories/tasks'
import type { Project, ProjectTask } from '@/lib/types'

const statusColors: Record<string, string> = {
  active: 'bg-green-500/20 text-green-400',
  paused: 'bg-yellow-500/20 text-yellow-400',
  done: 'bg-blue-500/20 text-blue-400',
}

const taskStatusColors: Record<string, string> = {
  todo: 'bg-secondary text-secondary-foreground',
  doing: 'bg-blue-500/20 text-blue-400',
  done: 'bg-green-500/20 text-green-400',
  blocked: 'bg-red-500/20 text-red-400',
}

function ProjectDetail({ project, onBack }: { project: Project; onBack: () => void }) {
  const qc = useQueryClient()
  const [newTask, setNewTask] = useState('')

  const { data: allTasks, isLoading } = useQuery({
    queryKey: ['tasks'],
    queryFn: tasksRepo.list,
  })

  const tasks = allTasks?.filter((t: ProjectTask) => t.project_id === project.id) ?? []

  const addTask = useMutation({
    mutationFn: (title: string) => tasksRepo.create({ project_id: project.id, title, status: 'todo', priority: 'medium', worked_minutes: 0 }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); setNewTask(''); toast.success('Task added') },
  })

  const cycleStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => {
      const order: ProjectTask['status'][] = ['todo', 'doing', 'done', 'blocked']
      const next = order[(order.indexOf(status as ProjectTask['status']) + 1) % order.length]
      return tasksRepo.update(id, { status: next })
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  })

  const columns: ProjectTask['status'][] = ['todo', 'doing', 'done', 'blocked']

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        ← Back to projects
      </button>
      <div>
        <h2 className="text-xl font-bold">{project.name}</h2>
        <p className="text-sm text-muted-foreground">{project.description}</p>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => { e.preventDefault(); if (newTask.trim()) addTask.mutate(newTask.trim()) }}
      >
        <Input placeholder="New task..." value={newTask} onChange={(e) => setNewTask(e.target.value)} />
        <Button type="submit" size="icon" disabled={addTask.isPending}><Plus className="h-4 w-4" /></Button>
      </form>

      {isLoading ? (
        <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
      ) : (
        <div className="space-y-4">
          {columns.map((col) => {
            const colTasks = tasks.filter((t: ProjectTask) => t.status === col)
            if (colTasks.length === 0) return null
            return (
              <div key={col}>
                <h3 className="mb-2 text-sm font-semibold capitalize text-muted-foreground">{col} ({colTasks.length})</h3>
                <div className="space-y-1">
                  {colTasks.map((t: ProjectTask) => (
                    <button
                      key={t.id}
                      onClick={() => cycleStatus.mutate({ id: t.id, status: t.status })}
                      className="flex w-full items-center justify-between rounded-md bg-secondary/50 px-3 py-2 text-left text-sm hover:bg-secondary"
                    >
                      <span>{t.title}</span>
                      <Badge className={taskStatusColors[t.status]}>{t.status}</Badge>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
          {tasks.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">No tasks yet</p>}
        </div>
      )}
    </div>
  )
}

export default function ProjectsPage() {
  const [selected, setSelected] = useState<Project | null>(null)
  const qc = useQueryClient()
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsRepo.list,
  })

  const addProject = useMutation({
    mutationFn: (n: string) => projectsRepo.create({ name: n, status: 'active', priority: 'medium' }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['projects'] }); setName(''); setShowAdd(false); toast.success('Project created') },
  })

  return (
    <div className="flex flex-1 flex-col overflow-auto pb-20">
      <PageHeader title="Projects" />
      <div className="mx-auto w-full max-w-lg space-y-4 p-4">
        {selected ? (
          <ProjectDetail project={selected} onBack={() => setSelected(null)} />
        ) : (
          <>
            <Button variant="outline" className="w-full" onClick={() => setShowAdd(!showAdd)}>
              <Plus className="mr-2 h-4 w-4" /> New Project
            </Button>
            {showAdd && (
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim()) addProject.mutate(name.trim()) }}>
                <Input placeholder="Project name..." value={name} onChange={(e) => setName(e.target.value)} autoFocus />
                <Button type="submit" disabled={addProject.isPending}>Add</Button>
              </form>
            )}
            {isLoading ? (
              <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
            ) : !projects?.length ? (
              <EmptyState icon={FolderKanban} title="No projects" description="Create your first project above" />
            ) : (
              <div className="space-y-2">
                {projects.map((p: Project) => (
                  <Card key={p.id} className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => setSelected(p)}>
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.description || 'No description'}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={statusColors[p.status] ?? ''}>{p.status}</Badge>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
