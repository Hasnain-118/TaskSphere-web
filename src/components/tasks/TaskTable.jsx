import { Link } from 'react-router-dom'
import { ArrowUpRight, Check } from 'lucide-react'
import { useDemo } from '../../context/useDemo'
import { Avatar, PriorityBadge, StatusBadge } from '../common/UI'

export function TaskTable({ tasks, compact = false }) {
  const { data, updateTask } = useDemo()
  if (!tasks.length) return <div className="table-empty">Nothing here yet. A clear next step is a good place to start.</div>
  return <div className="table-scroll"><table className={`data-table${compact ? ' compact-table' : ''}`}><thead><tr><th>Task</th><th>Project</th><th>Status</th><th>Due</th><th>Priority</th><th>Owner</th><th /></tr></thead><tbody>{tasks.map((task) => {
    const project = data.projects.find((item) => item.id === task.projectId)
    const person = data.members.find((member) => member.userId === task.assigneeId && member.workspaceId === project?.workspaceId)
    return <tr key={task.id}>
      <td><button className={`table-check${task.status === 'Completed' ? ' complete' : ''}`} type="button" aria-label={task.status === 'Completed' ? `Reopen ${task.title}` : `Complete ${task.title}`} onClick={() => updateTask(task.id, { status: task.status === 'Completed' ? 'To Do' : 'Completed' })}>{task.status === 'Completed' && <Check size={12} />}</button><Link className={`task-link${task.status === 'Completed' ? ' task-complete' : ''}`} to={`/app/tasks/${task.id}`}>{task.title}</Link></td>
      <td><Link className="table-project" to={`/app/projects/${project?.id}`}>{project?.name || 'Unknown project'}</Link></td><td><StatusBadge status={task.status} /></td><td className={task.dueDate && task.dueDate < new Date().toISOString().slice(0, 10) && task.status !== 'Completed' ? 'overdue-text' : ''}>{task.dueDate ? new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '—'}</td><td><PriorityBadge priority={task.priority} /></td><td><span className="assignee-cell"><Avatar member={person} size="small" />{!compact && <span>{person?.name.split(' ')[0] || 'Unassigned'}</span>}</span></td><td><Link className="row-open" to={`/app/tasks/${task.id}`} aria-label={`Open ${task.title}`}><ArrowUpRight size={14} /></Link></td>
    </tr>
  })}</tbody></table></div>
}
