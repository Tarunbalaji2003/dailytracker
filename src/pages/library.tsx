import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Library as LibraryIcon, Plus, Star, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/page-header'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/empty-state'
import { resourcesRepo } from '@/lib/repositories/resources'
import { cn } from '@/lib/utils'
import type { Resource } from '@/lib/types'

const TYPES = ['all', 'doc', 'youtube', 'github', 'article', 'other'] as const

const typeColors: Record<string, string> = {
  doc: 'bg-blue-500/20 text-blue-400',
  youtube: 'bg-red-500/20 text-red-400',
  github: 'bg-purple-500/20 text-purple-400',
  article: 'bg-green-500/20 text-green-400',
  other: 'bg-gray-500/20 text-gray-400',
}

export default function LibraryPage() {
  const qc = useQueryClient()
  const [filter, setFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [type, setType] = useState<Resource['type']>('article')

  const { data: resources, isLoading } = useQuery({
    queryKey: ['resources'],
    queryFn: resourcesRepo.list,
  })

  const addResource = useMutation({
    mutationFn: () => resourcesRepo.create({ title, url, type, favorite: false }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['resources'] }); setTitle(''); setUrl(''); setShowAdd(false); toast.success('Resource saved') },
  })

  const toggleFav = useMutation({
    mutationFn: (r: Resource) => resourcesRepo.update(r.id, { favorite: !r.favorite }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['resources'] }),
  })

  const filtered = resources
    ?.filter((r: Resource) => filter === 'all' || r.type === filter)
    .filter((r: Resource) => !search || r.title?.toLowerCase().includes(search.toLowerCase()) || r.tags?.toLowerCase().includes(search.toLowerCase()))
    ?? []

  return (
    <div className="flex flex-1 flex-col overflow-auto pb-20">
      <PageHeader title="Library" />
      <div className="mx-auto w-full max-w-lg space-y-4 p-4">
        <Input placeholder="Search resources..." value={search} onChange={(e) => setSearch(e.target.value)} />

        <div className="flex gap-2 overflow-x-auto pb-1">
          {TYPES.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors whitespace-nowrap',
                filter === t ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <Button variant="outline" className="w-full" onClick={() => setShowAdd(!showAdd)}>
          <Plus className="mr-2 h-4 w-4" /> Add Resource
        </Button>

        {showAdd && (
          <Card>
            <CardContent className="space-y-3 p-4">
              <Input placeholder="URL" value={url} onChange={(e) => setUrl(e.target.value)} autoFocus />
              <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={type}
                onChange={(e) => setType(e.target.value as Resource['type'])}
              >
                {TYPES.filter((t) => t !== 'all').map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <Button className="w-full" onClick={() => addResource.mutate()} disabled={!title.trim() || addResource.isPending}>
                Save
              </Button>
            </CardContent>
          </Card>
        )}

        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
        ) : !filtered.length ? (
          <EmptyState icon={LibraryIcon} title="No resources" description={search ? 'Nothing matches your search' : 'Save your first resource'} />
        ) : (
          <div className="space-y-2">
            {filtered.map((r: Resource) => (
              <Card key={r.id}>
                <CardContent className="flex items-start gap-3 p-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{r.title}</p>
                    {r.url && (
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary truncate">
                        <ExternalLink className="h-3 w-3 shrink-0" /> {r.url}
                      </a>
                    )}
                  </div>
                  <Badge className={typeColors[r.type] ?? ''}>{r.type}</Badge>
                  <button onClick={() => toggleFav.mutate(r)} aria-label="Toggle favorite" className="min-h-[44px] min-w-[44px] flex items-center justify-center">
                    <Star className={cn('h-5 w-5', r.favorite ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground')} />
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
