"use client"

import { useState } from 'react'
import type { ProjectMeta, ProjectCategory } from '@/lib/projects'
import ProjectCard from './ProjectCard'

type Filter = 'all' | ProjectCategory | 'winners'

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'ai', label: 'AI' },
  { key: 'web3', label: 'Web3' },
  { key: 'general', label: 'General' },
  { key: 'winners', label: 'Winners' },
]

interface ProjectWithNew extends ProjectMeta {
  isNew: boolean
}

export default function ProjectsFilter({ projects }: { projects: ProjectWithNew[] }) {
  const [filter, setFilter] = useState<Filter>('all')
  const filtered =
    filter === 'all'
      ? projects
      : filter === 'winners'
        ? projects.filter(p => p.winner)
        : projects.filter(p => p.category === filter)

  return (
    <div>
      <div className="flex flex-wrap gap-1 sm:gap-2 max-sm:mb-4 mb-6">
        {FILTERS.map(f => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            data-cuelume-toggle
            className={`flex-auto sm:flex-none font-mono text-xs sm:tracking-widest sm:uppercase border px-1 sm:px-3 min-h-10 sm:min-h-8 py-1 transition-colors ${
              filter === f.key
                ? 'bg-(--fg) text-(--bg) border-(--fg)'
                : 'bg-(--bg) text-(--fg) border-(--border) hover:bg-(--fg) hover:text-(--bg)'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="font-mono text-sm text-(--muted)">nothing here yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project, i) => (
            <div key={project.slug} className="border border-(--border)">
              <ProjectCard project={project} priority={i === 0} isNew={project.isNew} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
