import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Layers3, Plus, Users } from 'lucide-react'
import { useDemo } from '../context/useDemo'
import { AvatarStack, Button, EmptyState, Field, Modal, PageHeader, StatusBadge } from '../components/common/UI'

export function WorkspacesPage() {
  const { data, currentWorkspace, setWorkspace, createWorkspace } = useDemo()
  const [searchParams, setSearchParams] = useSearchParams()
  const [localCreateOpen, setLocalCreateOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const createOpen = localCreateOpen || searchParams.get('new') === '1'
  function closeCreate() {
    setLocalCreateOpen(false)
    if (searchParams.has('new')) setSearchParams({}, { replace: true })
  }
  function submit(event) {
    event.preventDefault()
    if (!name.trim()) { setError('Give your workspace a name.'); return }
    createWorkspace(name.trim(), description.trim())
    closeCreate()
    setName('')
    setDescription('')
    setError('')
  }

  return <div className="page-enter"><PageHeader eyebrow="YOUR PLACES" title="Spaces for good work." description="Keep each team’s plans and conversations together." actions={<Button onClick={() => setLocalCreateOpen(true)}><Plus size={15} /> New workspace</Button>} /><div className="workspace-grid">{data.workspaces.map((workspace, index) => {
    const members = data.members.filter((member) => member.workspaceId === workspace.id)
    const projects = data.projects.filter((project) => project.workspaceId === workspace.id && project.status !== 'Archived')
    return <article className={`workspace-card${workspace.id === currentWorkspace?.id ? ' workspace-active' : ''}`} key={workspace.id} style={{ animationDelay: `${index * 80}ms` }}><div className="workspace-card-head"><span className="workspace-large-mark">{workspace.name.slice(0, 1)}</span>{workspace.id === currentWorkspace?.id && <span className="current-pill">CURRENT SPACE</span>}</div><h2>{workspace.name}</h2><p>{workspace.description || 'A home for your team’s next good idea.'}</p><div className="workspace-card-stats"><span><Layers3 size={14} />{projects.length} projects</span><span><Users size={14} />{members.length} members</span></div><div className="workspace-card-bottom"><AvatarStack members={members} limit={4} /><button className="workspace-enter" type="button" onClick={() => { setWorkspace(workspace.id); navigate(`/app/workspaces/${workspace.id}`) }}>Open space <ArrowRight size={14} /></button></div></article>
  })}<button className="workspace-add-card" type="button" onClick={() => setLocalCreateOpen(true)}><span><Plus size={20} /></span><strong>Start another workspace</strong><small>For a different team or project</small></button></div>
    <Modal open={createOpen} onClose={closeCreate} title="Create a workspace" description="A fresh place for a different team or idea."><form className="form-stack" onSubmit={submit}><Field label="Workspace name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Studio North" autoFocus /><Field as="textarea" label="Description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What does this team make together?" rows={3} />{error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><Button type="button" variant="subtle" onClick={closeCreate}>Cancel</Button><Button type="submit">Create workspace</Button></div></form></Modal>
  </div>
}

export function WorkspaceDetailPage() {
  const { workspaceId } = useParams()
  const { data, currentWorkspaceId, setWorkspace } = useDemo()
  const workspace = data.workspaces.find((item) => item.id === workspaceId)
  useEffect(() => { if (workspace && currentWorkspaceId !== workspace.id) setWorkspace(workspace.id) }, [workspace, currentWorkspaceId, setWorkspace])
  if (!workspace) return <EmptyState title="Workspace not found" description="This space isn’t in your demo workspace list." action={<Link className="button button-outline" to="/app/workspaces">Browse workspaces</Link>} />
  const members = data.members.filter((member) => member.workspaceId === workspace.id)
  const projects = data.projects.filter((project) => project.workspaceId === workspace.id)
  const tasks = data.tasks.filter((task) => projects.some((project) => project.id === task.projectId))
  return <div className="page-enter"><PageHeader eyebrow="WORKSPACE / OVERVIEW" title={workspace.name} description={workspace.description} actions={<Link className="button button-outline" to="/app/settings">Workspace settings <ArrowUpRight size={14} /></Link>} /><section className="workspace-detail-banner"><span className="workspace-large-mark">{workspace.name.slice(0, 1)}</span><div><p className="eyebrow">A SHARED SPACE</p><h2>Good work happens together.</h2><p>Created {new Date(`${workspace.createdAt}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })} · {members.length} teammates</p></div><AvatarStack members={members} limit={5} /></section><div className="workspace-overview-grid"><section className="surface workspace-overview-panel"><div className="section-head"><div><p className="eyebrow">ACTIVE WORK</p><h2>Projects <span className="soft-count">{projects.length}</span></h2></div><Link className="text-link" to="/app/projects">All projects <ArrowUpRight size={13} /></Link></div>{projects.length ? projects.map((project) => <Link className="workspace-project-line" to={`/app/projects/${project.id}`} key={project.id}><span className={`project-mark mark-${project.color}`} /><strong>{project.name}</strong><StatusBadge status={project.status} /><ArrowRight size={14} /></Link>) : <EmptyState title="No projects yet" description="Projects created in this space will appear here." />}</section><section className="surface workspace-overview-panel"><div className="section-head"><div><p className="eyebrow">THE PEOPLE BEHIND IT</p><h2>Members <span className="soft-count">{members.length}</span></h2></div><Link className="text-link" to="/app/members">Manage <ArrowUpRight size={13} /></Link></div>{members.map((member) => <div className="workspace-member-line" key={member.id}><AvatarStack members={[member]} /><div><strong>{member.name}</strong><small>{member.email}</small></div><span className="role-tag">{member.role}</span></div>)}</section></div><div className="workspace-task-note"><span>{tasks.length}</span> total tasks in this workspace <Link to="/app/tasks">View tasks <ArrowRight size={13} /></Link></div></div>
}
