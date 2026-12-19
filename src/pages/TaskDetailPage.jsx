import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, MessageCircle, Send, Trash2 } from 'lucide-react'
import { useDemo } from '../context/useDemo'
import { Avatar, Button, Field, PriorityBadge, StatusBadge } from '../components/common/UI'
import TaskFormModal from '../components/tasks/TaskFormModal'

export default function TaskDetailPage() {
  const { taskId } = useParams()
  const navigate = useNavigate()
  const { data, workspaceTasks, workspaceProjects, workspaceMembers, updateTask, addComment, deleteTask, currentUser } = useDemo()
  const [comment, setComment] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const task = workspaceTasks.find((item) => item.id === taskId)
  if (!task) return <div className="page-enter"><Link to="/app/tasks" className="back-link"><ArrowLeft size={15} /> My tasks</Link><section className="surface detail-not-found"><h2>Task not found</h2><p>This task may belong to a different workspace.</p><Link className="button button-outline" to="/app/tasks">Back to tasks</Link></section></div>
  const project = workspaceProjects.find((item) => item.id === task.projectId)
  const assignee = workspaceMembers.find((item) => item.userId === task.assigneeId)
  const comments = task.comments || []
  const taskActivity = [...data.activities.filter((item) => item.taskId === task.id).map((item) => ({ id: item.id, actorId: item.actorId, message: item.message, createdAt: item.time })), ...(task.activity || [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  function submitComment(event) {
    event.preventDefault()
    if (!comment.trim()) return
    addComment(task.id, comment.trim())
    setComment('')
  }

  function remove() {
    if (window.confirm(`Delete “${task.title}” from this demo workspace?`)) {
      deleteTask(task.id)
      navigate('/app/tasks')
    }
  }

  return <div className="page-enter">
    <Link to={project ? `/app/projects/${project.id}` : '/app/tasks'} className="back-link"><ArrowLeft size={15} /> {project?.name || 'My tasks'}</Link>
    <div className="task-detail-head"><div><p className="eyebrow">{project?.category || 'TASK'} / TASK DETAILS</p><h1>{task.title}</h1><p className="task-detail-project"><Link to={`/app/projects/${project?.id}`}>{project?.name}</Link><span>·</span> Created {new Date(`${task.createdAt}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</p></div><div className="detail-actions"><button className="button-icon-border" type="button" aria-label="Delete task" onClick={remove}><Trash2 size={16} /></button><Button variant="outline" onClick={() => setEditOpen(true)}>Edit task</Button></div></div>
    <div className="task-detail-grid">
      <main className="surface task-description-panel"><div className="task-detail-toolbar"><label className="detail-status-label"><span>STATUS</span><select value={task.status} onChange={(event) => updateTask(task.id, { status: event.target.value })}>{['To Do', 'In Progress', 'Review', 'Completed'].map((status) => <option key={status}>{status}</option>)}</select></label><PriorityBadge priority={task.priority} /></div><div className="description-body"><p className="eyebrow">DESCRIPTION</p><p>{task.description || 'No description yet. Add a little context so everyone knows what good looks like.'}</p></div><section className="comments-section"><div className="section-head"><div><p className="eyebrow">TEAM NOTES</p><h2>Conversation <span className="soft-count">{comments.length}</span></h2></div><MessageCircle size={17} className="muted-icon" /></div><form className="comment-composer" onSubmit={submitComment}><Avatar member={{ ...currentUser, color: 'clay' }} size="small" /><Field as="textarea" label="" aria-label="Write a comment" rows={2} placeholder="Leave a thoughtful note..." value={comment} onChange={(event) => setComment(event.target.value)} /><Button size="small" type="submit" disabled={!comment.trim()}><Send size={14} /> Send</Button></form><div className="comment-list">{comments.map((item) => { const author = data.members.find((member) => member.userId === item.authorId) || currentUser; return <article className="comment-item" key={item.id}><Avatar member={author} size="small" /><div><header><strong>{author?.name || 'Teammate'}</strong><time>{new Date(`${item.createdAt}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time></header><p>{item.body}</p></div></article> })}{!comments.length && <p className="quiet-empty comment-empty">No notes yet. Start the conversation.</p>}</div></section></main>
      <aside className="task-aside">
        <section className="surface detail-properties"><p className="eyebrow">TASK DETAILS</p><Property label="Project"><Link to={`/app/projects/${project?.id}`} className="property-project"><span className={`project-mark mark-${project?.color || 'clay'}`} />{project?.name || 'Unknown'}</Link></Property><Property label="Assignee"><div className="property-assignee"><Avatar member={assignee} size="small" /><span>{assignee?.name || 'Unassigned'}</span></div></Property><Property label="Due date"><span className="property-inline"><CalendarDays size={14} />{task.dueDate ? new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) : 'No due date'}</span></Property><Property label="Priority"><PriorityBadge priority={task.priority} /></Property><Property label="Current status"><StatusBadge status={task.status} /></Property></section>
        <section className="surface task-activity-panel"><div className="section-head"><div><p className="eyebrow">A LITTLE HISTORY</p><h2>Activity</h2></div></div>{taskActivity.length ? <div className="detail-activity-list">{taskActivity.map((item) => { const actor = data.members.find((member) => member.userId === item.actorId) || currentUser; return <div className="detail-activity" key={item.id}><Avatar member={actor} size="small" /><p><strong>{actor?.name || 'A teammate'}</strong> {item.message}<small>{new Date(`${item.createdAt}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></p></div> })}</div> : <p className="quiet-empty">Updates to this task will appear here.</p>}</section>
      </aside>
    </div>
    <TaskFormModal open={editOpen} onClose={() => setEditOpen(false)} task={task} />
  </div>
}

function Property({ label, children }) {
  return <div className="property-row"><span>{label}</span>{children}</div>
}
