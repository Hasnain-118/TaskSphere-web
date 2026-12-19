import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, CalendarDays, CheckCircle2, ClipboardList, MoreHorizontal, Plus, Users } from 'lucide-react'
import { useDemo } from '../context/useDemo'
import { AvatarStack, Button, EmptyState, PageHeader, StatusBadge } from '../components/common/UI'
import { TaskTable } from '../components/tasks/TaskTable'
import ProjectFormModal from '../components/projects/ProjectFormModal'
import TaskFormModal from '../components/tasks/TaskFormModal'

export default function ProjectDetailPage() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { workspaceProjects, workspaceTasks, workspaceMembers, deleteProject } = useDemo()
  const [editOpen, setEditOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const project = workspaceProjects.find((item) => item.id === projectId)

  if (!project) return <div className="page-enter"><Link to="/app/projects" className="back-link"><ArrowLeft size={15} /> Projects</Link><EmptyState title="Project not found" description="It may belong to another workspace or have been archived." action={<Button variant="outline" onClick={() => navigate('/app/projects')}>Back to projects</Button>} /></div>

  const tasks = workspaceTasks.filter((task) => task.projectId === project.id)
  const completed = tasks.filter((task) => task.status === 'Completed').length
  const lead = workspaceMembers.find((member) => member.userId === project.managerId)
  const members = workspaceMembers.filter((member) => tasks.some((task) => task.assigneeId === member.userId))

  function remove() {
    if (window.confirm(`Delete “${project.name}” and its tasks from this demo workspace?`)) {
      deleteProject(project.id)
      navigate('/app/projects')
    }
  }

  return <div className="page-enter">
    <Link to="/app/projects" className="back-link"><ArrowLeft size={15} /> All projects</Link>
    <PageHeader eyebrow={`${project.category} / PROJECT`} title={project.name} description={project.description} actions={<><Link className="button button-outline" to={`/app/projects/${project.id}/board`}><ClipboardList size={15} /> Open board</Link><Button variant="outline" onClick={() => setEditOpen(true)}>Edit project</Button><button className="button-icon-border" type="button" aria-label="Delete project" title="Delete project" onClick={remove}><MoreHorizontal size={18} /></button></>} />
    <section className="project-detail-meta"><div><span className="eyebrow">PROJECT STATUS</span><StatusBadge status={project.status} /></div><div><span className="eyebrow">PROJECT LEAD</span><div className="meta-person">{lead && <AvatarStack members={[lead]} />}<strong>{lead?.name || 'Not assigned'}</strong></div></div><div><span className="eyebrow">TIMELINE</span><span className="meta-inline"><CalendarDays size={15} />{project.startDate ? new Date(`${project.startDate}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No start'} — {project.dueDate ? new Date(`${project.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date'}</span></div><div><span className="eyebrow">TEAM</span><span className="meta-inline"><Users size={15} />{members.length} contributors <AvatarStack members={members} limit={4} /></span></div></section>
    <div className="project-stat-grid"><article className="surface project-stat"><span className="stat-icon-small"><ClipboardList size={16} /></span><p>Total tasks</p><strong>{tasks.length}</strong><small>Across this project</small></article><article className="surface project-stat"><span className="stat-icon-small moss"><CheckCircle2 size={16} /></span><p>Completed</p><strong>{completed}</strong><small>{tasks.length ? Math.round(completed / tasks.length * 100) : 0}% of all tasks</small></article><article className="surface project-stat"><span className="stat-icon-small gold"><CalendarDays size={16} /></span><p>Next deadline</p><strong>{tasks.filter((task) => task.status !== 'Completed' && task.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0]?.dueDate ? new Date(`${tasks.filter((task) => task.status !== 'Completed' && task.dueDate).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0].dueDate}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—'}</strong><small>Upcoming milestone</small></article></div>
    <section className="surface project-task-section"><div className="section-head"><div><p className="eyebrow">THE WORK</p><h2>Tasks in this project <span className="soft-count">{tasks.length}</span></h2></div><Button size="small" onClick={() => setCreateOpen(true)}><Plus size={14} /> Add task</Button></div>{tasks.length ? <TaskTable tasks={tasks} /> : <EmptyState title="No tasks in this project yet" description="Add a first task to turn this project into a plan." action={<Button onClick={() => setCreateOpen(true)}><Plus size={14} /> Add a task</Button>} />}</section>
    <div className="project-detail-bottom"><span>Keep the work moving, one step at a time.</span><Link to={`/app/projects/${project.id}/board`}>Take a look at the board <ArrowUpRight size={13} /></Link></div>
    <ProjectFormModal open={editOpen} onClose={() => setEditOpen(false)} project={project} /><TaskFormModal open={createOpen} onClose={() => setCreateOpen(false)} projectId={project.id} />
  </div>
}
