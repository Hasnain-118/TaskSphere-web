import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListFilter, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { useDemo } from '../context/useDemo'
import { Button, Field, PageHeader } from '../components/common/UI'
import { TaskTable } from '../components/tasks/TaskTable'
import TaskFormModal from '../components/tasks/TaskFormModal'

export default function TasksPage() {
  const { currentWorkspace, currentUser, workspaceTasks, workspaceProjects } = useDemo()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All status')
  const [priority, setPriority] = useState('All priority')
  const [mineOnly, setMineOnly] = useState(false)
  const [sort, setSort] = useState('due')
  const [createOpen, setCreateOpen] = useState(false)

  const tasks = useMemo(() => workspaceTasks.filter((task) => {
    const project = workspaceProjects.find((item) => item.id === task.projectId)
    const matchesText = `${task.title} ${task.description} ${project?.name}`.toLowerCase().includes(query.toLowerCase())
    return matchesText && (status === 'All status' || task.status === status) && (priority === 'All priority' || task.priority === priority) && (!mineOnly || task.assigneeId === currentUser?.id)
  }).sort((a, b) => {
    if (sort === 'priority') return ['Urgent', 'High', 'Medium', 'Low'].indexOf(a.priority) - ['Urgent', 'High', 'Medium', 'Low'].indexOf(b.priority)
    if (sort === 'recent') return b.createdAt.localeCompare(a.createdAt)
    return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31')
  }), [workspaceTasks, workspaceProjects, query, status, priority, mineOnly, currentUser, sort])
  const filtersActive = status !== 'All status' || priority !== 'All priority' || mineOnly || query

  return <div className="page-enter">
    <PageHeader eyebrow={`${currentWorkspace?.name} / TASKS`} title="My tasks" description="Make the next step visible. The rest can wait." actions={<Button onClick={() => setCreateOpen(true)}><Plus size={15} /> Create task</Button>} />
    <div className="toolbar surface task-filters"><label className="inline-search"><Search size={16} /><input placeholder="Find a task..." value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search tasks" /></label><div className="filter-controls"><Field as="select" aria-label="Filter by status" label="" value={status} onChange={(event) => setStatus(event.target.value)}><option>All status</option>{['To Do', 'In Progress', 'Review', 'Completed'].map((value) => <option key={value}>{value}</option>)}</Field><Field as="select" aria-label="Filter by priority" label="" value={priority} onChange={(event) => setPriority(event.target.value)}><option>All priority</option>{['Urgent', 'High', 'Medium', 'Low'].map((value) => <option key={value}>{value}</option>)}</Field><Field as="select" aria-label="Sort tasks" label="" value={sort} onChange={(event) => setSort(event.target.value)}><option value="due">Due date</option><option value="priority">Priority</option><option value="recent">Recently added</option></Field><Button variant={mineOnly ? 'soft' : 'outline'} size="small" onClick={() => setMineOnly(!mineOnly)}><SlidersHorizontal size={14} /> Assigned to me</Button></div></div>
    <section className="surface task-list-surface"><div className="list-heading"><div><p className="eyebrow"><ListFilter size={12} /> YOUR WORK QUEUE</p><h2>{filtersActive ? 'Filtered tasks' : 'All tasks'} <span className="soft-count">{tasks.length}</span></h2></div><p>Click a task to see its full details.</p></div><TaskTable tasks={tasks} /></section>
    <div className="task-list-foot"><span>Showing {tasks.length} of {workspaceTasks.length} tasks in {currentWorkspace?.name}</span><Link to="/app/projects">Browse by project →</Link></div>
    <TaskFormModal open={createOpen} onClose={() => setCreateOpen(false)} />
  </div>
}
