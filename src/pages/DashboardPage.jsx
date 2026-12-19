import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight, CheckCircle2, CircleAlert, Clock3, FolderKanban, Plus, TrendingUp } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useDemo } from '../context/useDemo'
import { Avatar, Button, PageHeader } from '../components/common/UI'
import { TaskTable } from '../components/tasks/TaskTable'
import TaskFormModal from '../components/tasks/TaskFormModal'

const today = () => new Date().toISOString().slice(0, 10)

export default function DashboardPage() {
  const { data, currentUser, currentWorkspace, workspaceProjects, workspaceTasks, workspaceMembers } = useDemo()
  const [createOpen, setCreateOpen] = useState(false)
  const [now] = useState(today)
  const completed = workspaceTasks.filter((task) => task.status === 'Completed').length
  const openTasks = workspaceTasks.filter((task) => task.status !== 'Completed')
  const assignedToMe = openTasks.filter((task) => task.assigneeId === currentUser?.id)
  const overdue = openTasks.filter((task) => task.dueDate && task.dueDate < now)
  const upcoming = openTasks.filter((task) => task.dueDate && task.dueDate >= now).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 4)
  const activeProjects = workspaceProjects.filter((project) => project.status === 'Active')
  const completionRate = workspaceTasks.length ? Math.round((completed / workspaceTasks.length) * 100) : 0
  const statusData = ['To Do', 'In Progress', 'Review', 'Completed'].map((status) => ({ name: status, count: workspaceTasks.filter((task) => task.status === status).length }))
  const progressData = workspaceProjects.filter((project) => project.status !== 'Archived').map((project) => {
    const projectTasks = workspaceTasks.filter((task) => task.projectId === project.id)
    return { name: project.name.length > 15 ? `${project.name.slice(0, 13)}…` : project.name, progress: projectTasks.length ? Math.round((projectTasks.filter((task) => task.status === 'Completed').length / projectTasks.length) * 100) : 0, color: project.color }
  })
  const activity = data.activities.filter((item) => item.workspaceId === currentWorkspace?.id).slice(0, 4)
  const upcomingTasks = upcoming.map((task) => ({ task, project: workspaceProjects.find((item) => item.id === task.projectId), member: workspaceMembers.find((item) => item.userId === task.assigneeId) }))

  const [renderDate] = useState(() => new Date())
  return <div className="page-enter">
    <PageHeader eyebrow={`${currentWorkspace?.name} / ${renderDate.toLocaleDateString(undefined, { month: 'long', day: 'numeric' }).toUpperCase()}`} title={`Good morning, ${currentUser?.name?.split(' ')[0] || 'Alex'}.`} description="A clear view of the work taking shape across your team." actions={<><Button variant="outline" onClick={() => setCreateOpen(true)}><Plus size={15} /> New task</Button><Link to="/app/projects" className="button button-primary"><FolderKanban size={15} /> Explore projects</Link></>} />
    <section className="metric-grid" aria-label="Workspace overview">
      <Metric icon={FolderKanban} label="Active projects" value={activeProjects.length.toString().padStart(2, '0')} detail={`${workspaceProjects.length} projects in this workspace`} tone="clay" trend="+2 this month" />
      <Metric icon={CheckCircle2} label="Total tasks" value={workspaceTasks.length.toString().padStart(2, '0')} detail={`${completed} completed so far`} tone="moss" trend={`${completionRate}% complete`} />
      <Metric icon={Clock3} label="My open tasks" value={assignedToMe.length.toString().padStart(2, '0')} detail={`${assignedToMe.filter((task) => task.dueDate >= now).length} due soon`} tone="gold" trend="Across all projects" />
      <Metric icon={CheckCircle2} label="Completed tasks" value={completed.toString().padStart(2, '0')} detail={`${completionRate}% completion rate`} tone="moss" trend="Good momentum" />
      <Metric icon={CircleAlert} label="Overdue" value={overdue.length.toString().padStart(2, '0')} detail={overdue.length ? `${overdue.length} need a little attention` : 'You’re all caught up'} tone="rust" trend={overdue.length ? 'Let’s get these moving' : 'Looking good'} />
    </section>

    <div className="dashboard-grid">
      <section className="surface task-overview">
        <div className="section-head"><div><p className="eyebrow">YOUR NEXT STEPS</p><h2>Tasks in motion <span className="soft-count">{assignedToMe.length}</span></h2></div><Link className="text-link" to="/app/tasks">See all tasks <ArrowUpRight size={14} /></Link></div>
        <TaskTable tasks={assignedToMe.slice(0, 5)} compact />
        <div className="surface-footer"><Link to="/app/tasks">Open your task list <ArrowUpRight size={13} /></Link><span>Updated just now</span></div>
      </section>

      <section className="surface deadline-surface">
        <div className="section-head"><div><p className="eyebrow">KEEP AN EYE ON</p><h2>Coming up</h2></div><Link to="/app/tasks" className="round-link" aria-label="View all tasks"><ArrowUpRight size={15} /></Link></div>
        {upcomingTasks.length ? <div className="upcoming-list">{upcomingTasks.map(({ task, project, member }) => <Link className="upcoming-item" key={task.id} to={`/app/tasks/${task.id}`}><div className="upcoming-date"><strong>{new Date(`${task.dueDate}T12:00:00`).getDate()}</strong><small>{new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined, { month: 'short' }).toUpperCase()}</small></div><div className="upcoming-copy"><strong>{task.title}</strong><small>{project?.name || 'Project'} · {task.dueDate === now ? 'Today' : new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' })}</small></div><Avatar member={member} size="small" /></Link>)}</div> : <div className="quiet-empty">A little breathing room. No upcoming deadlines.</div>}
        <Link className="surface-footer" to="/app/tasks">See your task calendar <ArrowUpRight size={13} /></Link>
      </section>

      <section className="surface chart-surface"><div className="section-head"><div><p className="eyebrow">THE BIG PICTURE</p><h2>Project completion</h2></div><span className="chart-caption"><TrendingUp size={14} /> {completionRate}% overall</span></div><div className="chart-wrap project-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={progressData} margin={{ top: 10, right: 12, left: -21, bottom: 0 }}><CartesianGrid vertical={false} stroke="#e8e5dc" strokeDasharray="3 5" /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#85877e', fontSize: 10 }} /><YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#a5a69c', fontSize: 9 }} tickFormatter={(value) => `${value}%`} /><Tooltip formatter={(value) => [`${value}%`, 'Complete']} contentStyle={{ border: '1px solid #e2e0d7', borderRadius: 4, fontSize: 11, background: '#fbfaf6' }} /><Bar dataKey="progress" radius={[4, 4, 0, 0]} maxBarSize={34}>{progressData.map((item) => <Cell key={item.name} fill={item.color === 'moss' ? '#74836b' : item.color === 'gold' ? '#c99a45' : '#bd6a4e'} />)}</Bar></BarChart></ResponsiveContainer></div><div className="chart-bottom"><span>Progress based on completed tasks</span><Link to="/app/projects">Project details <ArrowUpRight size={13} /></Link></div></section>

      <section className="surface status-surface"><div className="section-head"><div><p className="eyebrow">HOW WORK IS FLOWING</p><h2>Task status</h2></div></div><div className="status-chart-row"><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={statusData} dataKey="count" nameKey="name" innerRadius={45} outerRadius={62} paddingAngle={3} stroke="none">{statusData.map((entry) => <Cell key={entry.name} fill={{ 'To Do': '#c9c7bc', 'In Progress': '#bd6a4e', Review: '#c99a45', Completed: '#74836b' }[entry.name]} />)}</Pie><Tooltip contentStyle={{ border: '1px solid #e2e0d7', borderRadius: 4, fontSize: 11, background: '#fbfaf6' }} /></PieChart></ResponsiveContainer><span className="donut-total"><strong>{workspaceTasks.length}</strong><small>tasks</small></span></div><div className="legend-list">{statusData.map((item) => <div key={item.name}><i className={`legend-dot legend-${item.name.toLowerCase().replace(' ', '-')}`} /><span>{item.name}</span><strong>{item.count}</strong></div>)}</div></div><div className="completion-note"><span className="note-star">✳</span><p><strong>{completionRate}% of the way there.</strong><br />Every finished task makes room for what’s next.</p></div></section>

      <section className="surface activity-surface"><div className="section-head"><div><p className="eyebrow">THE LITTLE THINGS ADD UP</p><h2>Recent activity</h2></div><Link className="text-link" to="/app/notifications">View inbox <ArrowUpRight size={14} /></Link></div>      <div className="activity-list">{activity.length ? activity.map((item) => { const actor = data.members.find((member) => member.userId === item.actorId && member.workspaceId === currentWorkspace?.id); return <div className="activity-item" key={item.id}><Avatar member={actor} size="small" /><p><strong>{actor?.name || 'A teammate'}</strong> {item.message}<small>{relativeDate(item.time, now)}</small></p></div> }) : <p className="quiet-empty">Activity from your team will show up here.</p>}</div></section>
    </div>
    <TaskFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
  </div>
}

function Metric({ icon: Icon, label, value, detail, tone, trend }) {
  return <article className={`metric-card metric-${tone}`}><div className="metric-top"><span className="metric-icon"><Icon size={17} strokeWidth={1.7} /></span><span className="metric-trend">{tone === 'rust' ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}{trend}</span></div><p>{label}</p><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div></article>
}

function relativeDate(value, todayValue) {
  const diff = Math.floor((Date.parse(`${todayValue}T12:00:00`) - Date.parse(`${value}T12:00:00`)) / 86400000)
  if (diff <= 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return `${diff} days ago`
}
