import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowUpRight, CalendarDays, FolderKanban, MoreHorizontal, Plus, Search } from 'lucide-react'
import { useDemo } from '../context/useDemo'
import { AvatarStack, Button, PageHeader, StatusBadge } from '../components/common/UI'
import ProjectFormModal from '../components/projects/ProjectFormModal'

export default function ProjectsPage() {
  const { currentWorkspace, workspaceProjects, workspaceTasks, workspaceMembers, deleteProject, updateProject } = useDemo()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All projects')
  const [editing, setEditing] = useState(null)
  const [localCreateOpen, setLocalCreateOpen] = useState(false)
  const createOpen = localCreateOpen || searchParams.get('new') === '1'
  function closeCreate() {
    setLocalCreateOpen(false)
    if (searchParams.has('new')) setSearchParams({}, { replace: true })
  }

  const filtered = useMemo(() => workspaceProjects.filter((project) => {
    return project.name.toLowerCase().includes(search.toLowerCase()) && (filter === 'All projects' || project.status === filter)
  }), [workspaceProjects, search, filter])

  function removeProject(project) {
    if (window.confirm(`Delete “${project.name}” and its tasks from this demo workspace?`)) deleteProject(project.id)
  }

  function archiveProject(project) {
    updateProject(project.id, { status: 'Archived' })
  }

  return <div className="page-enter">
    <PageHeader eyebrow={`${currentWorkspace?.name} / PROJECTS`} title="Projects, in good company." description="A little structure for the big things you’re making." actions={<Button onClick={() => setLocalCreateOpen(true)}><Plus size={15} /> New project</Button>} />
    <section className="project-summary-strip"><div><span className="strip-number">{workspaceProjects.filter((item) => item.status === 'Active').length.toString().padStart(2, '0')}</span><span>active projects</span></div><i /><div><span className="strip-number">{workspaceTasks.length.toString().padStart(2, '0')}</span><span>tasks across this space</span></div><i /><div><span className="strip-number">{workspaceMembers.length.toString().padStart(2, '0')}</span><span>people working together</span></div></section>
    <div className="project-tools"><div className="project-tabs">{['All projects', 'Active', 'Planning', 'Completed'].map((item) => <button key={item} type="button" className={filter === item ? 'current' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div><label className="inline-search project-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a project" /></label></div>
    {filtered.length ? <div className="project-grid">{filtered.map((project, index) => {
      const tasks = workspaceTasks.filter((task) => task.projectId === project.id)
      const completed = tasks.filter((task) => task.status === 'Completed').length
      const manager = workspaceMembers.find((member) => member.userId === project.managerId)
      const members = workspaceMembers.filter((member) => tasks.some((task) => task.assigneeId === member.userId))
      const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0
      return <article className={`project-card-large project-color-${project.color || 'clay'}`} key={project.id} style={{ animationDelay: `${index * 70}ms` }}>
        <div className="project-card-topline"><span className="project-card-mark"><FolderKanban size={16} /></span><span className="project-category">{project.category}</span><div className="project-menu"><button className="icon-action" type="button" aria-label={`Project options for ${project.name}`} onClick={(event) => { const menu = event.currentTarget.nextElementSibling; menu.hidden = !menu.hidden }}><MoreHorizontal size={18} /></button><div className="mini-menu" hidden><button type="button" onClick={(event) => { event.currentTarget.closest('.mini-menu').hidden = true; setEditing(project) }}>Edit project</button><button type="button" onClick={(event) => { event.currentTarget.closest('.mini-menu').hidden = true; archiveProject(project) }}>Archive project</button><button type="button" onClick={(event) => { event.currentTarget.closest('.mini-menu').hidden = true; removeProject(project) }}>Delete project</button></div></div></div>
        <Link className="project-card-title" to={`/app/projects/${project.id}`}>{project.name}<ArrowUpRight size={16} /></Link><p className="project-description">{project.description || 'A shared space for the next good idea.'}</p>
        <div className="project-dates"><span><CalendarDays size={13} /> {project.dueDate ? `Due ${new Date(`${project.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : 'No due date'}</span><StatusBadge status={project.status} /></div>
        <div className="project-progress-heading"><span>Progress</span><strong>{progress}%</strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
        <footer className="project-card-footer"><span>{completed} of {tasks.length} tasks</span><span className="project-team"><AvatarStack members={members} /><small>{manager ? `Lead ${manager.name.split(' ')[0]}` : 'No lead'}</small></span></footer>
      </article>
    })}</div> : <div className="surface project-empty"><span className="empty-icon"><FolderKanban size={20} /></span><h2>{search ? 'No projects found.' : 'A fresh page.'}</h2><p>{search ? 'Try another name or clear the search.' : 'Create the first project in this workspace and give your team a place to start.'}</p><Button onClick={() => setLocalCreateOpen(true)}><Plus size={15} /> Create project</Button></div>}
    <ProjectFormModal open={createOpen} onClose={closeCreate} /><ProjectFormModal open={Boolean(editing)} project={editing} onClose={() => setEditing(null)} />
  </div>
}
