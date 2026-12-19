import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, Plus } from 'lucide-react'
import { useDemo } from '../context/useDemo'
import { Avatar, Button, PageHeader, PriorityBadge } from '../components/common/UI'
import TaskFormModal from '../components/tasks/TaskFormModal'

const columns = ['To Do', 'In Progress', 'Review', 'Completed']

export default function BoardPage() {
  const { projectId } = useParams()
  const { workspaceProjects, workspaceTasks, workspaceMembers, updateTask } = useDemo()
  const [createOpen, setCreateOpen] = useState(false)
  const [dragging, setDragging] = useState(null)
  const project = workspaceProjects.find((item) => item.id === projectId)
  if (!project) return <div className="page-enter"><Link to="/app/projects" className="back-link"><ArrowLeft size={15} /> All projects</Link><p className="page-description">Project not found in this workspace.</p></div>

  function dropTask(status) {
    if (dragging) updateTask(dragging, { status })
    setDragging(null)
  }

  return <div className="page-enter board-page">
    <Link to={`/app/projects/${project.id}`} className="back-link"><ArrowLeft size={15} /> {project.name}</Link>
    <PageHeader eyebrow={`${project.category} / BOARD`} title="Move the work forward." description="Drag a card between stages. Your changes are saved in this browser." actions={<Button onClick={() => setCreateOpen(true)}><Plus size={15} /> Add task</Button>} />
    <div className="board-caption"><span>{project.name}</span><span>{workspaceTasks.filter((task) => task.projectId === project.id).length} cards <i /> Drag a task to change its status</span></div>
    <div className="kanban-board">{columns.map((status) => {
      const tasks = workspaceTasks.filter((task) => task.projectId === project.id && task.status === status)
      return <section className={`kanban-column column-${status.toLowerCase().replace(' ', '-')}${dragging ? ' can-drop' : ''}`} key={status} onDragOver={(event) => event.preventDefault()} onDrop={() => dropTask(status)}><header className="kanban-column-head"><span className="column-marker" /><h2>{status}</h2><span className="column-count">{tasks.length}</span><button type="button" className="column-add" aria-label={`Add task in ${status}`} onClick={() => setCreateOpen(true)}><Plus size={15} /></button></header><div className="kanban-cards">{tasks.map((task) => {
        const member = workspaceMembers.find((item) => item.userId === task.assigneeId)
        return <article className={`kanban-card${dragging === task.id ? ' being-dragged' : ''}`} key={task.id} draggable onDragStart={() => setDragging(task.id)} onDragEnd={() => setDragging(null)}><div className="kanban-card-top"><PriorityBadge priority={task.priority} /><Link to={`/app/tasks/${task.id}`} className="card-open" aria-label={`Open ${task.title}`}>↗</Link></div><Link to={`/app/tasks/${task.id}`} className="kanban-title">{task.title}</Link><p className="kanban-description">{task.description || 'No description added yet.'}</p><footer><span className={`kanban-date${task.dueDate && task.dueDate < new Date().toISOString().slice(0, 10) && status !== 'Completed' ? ' overdue-text' : ''}`}><CalendarDays size={13} />{task.dueDate ? new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No date'}</span><Avatar member={member} size="small" /></footer><label className="kanban-status-select"><span className="sr-only">Change status</span><select value={task.status} onChange={(event) => updateTask(task.id, { status: event.target.value })} aria-label={`Status for ${task.title}`}>{columns.map((item) => <option key={item}>{item}</option>)}</select></label></article>
      })}{!tasks.length && <div className="column-drop-hint">{dragging ? 'Drop here to move' : 'Nothing here yet'}</div>}</div><button className="add-card-link" type="button" onClick={() => setCreateOpen(true)}><Plus size={14} /> Add a task</button></section>
    })}</div>
    <TaskFormModal open={createOpen} onClose={() => setCreateOpen(false)} projectId={project.id} />
  </div>
}
