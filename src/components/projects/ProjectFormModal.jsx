import { useState } from 'react'
import { useDemo } from '../../context/useDemo'
import { Button, Field, Modal } from '../common/UI'

const blank = { name: '', description: '', status: 'Planning', category: 'Product', startDate: '', dueDate: '', managerId: '' }

export default function ProjectFormModal({ open, onClose, project = null }) {
  if (!open) return null
  return <Modal open onClose={onClose} title={project ? 'Edit project' : 'Start a project'} description="Give the team a shared place to make progress."><ProjectForm key={project?.id || 'new'} project={project} onClose={onClose} /></Modal>
}

function ProjectForm({ project, onClose }) {
  const { workspaceMembers, createProject, updateProject } = useDemo()
  const [form, setForm] = useState(() => project ? { ...blank, ...project, managerId: project.managerId || '' } : { ...blank, managerId: workspaceMembers[0]?.userId || '' })
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    if (!form.name.trim()) { setError('Add a name for your project.'); return }
    if (form.startDate && form.dueDate && form.dueDate < form.startDate) { setError('The due date can’t be earlier than the start date.'); return }
    const values = { ...form, name: form.name.trim(), description: form.description.trim() }
    if (project) updateProject(project.id, values)
    else createProject(values)
    onClose()
  }

  return <form className="form-stack" onSubmit={submit}>
      <Field label="Project name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="A name people can remember" autoFocus />
      <Field as="textarea" label="Project description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="What are you working toward?" rows={3} />
      <div className="form-row">
        <Field as="select" label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{['Planning', 'Active', 'Completed', 'Archived'].map((status) => <option key={status}>{status}</option>)}</Field>
        <Field as="select" label="Project lead" value={form.managerId} onChange={(event) => setForm({ ...form, managerId: event.target.value })}><option value="">Unassigned</option>{workspaceMembers.map((member) => <option value={member.userId} key={member.id}>{member.name}</option>)}</Field>
      </div>
      <div className="form-row">
        <Field type="date" label="Start date" value={form.startDate || ''} onChange={(event) => setForm({ ...form, startDate: event.target.value })} />
        <Field type="date" label="Due date" value={form.dueDate || ''} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} />
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-actions"><Button type="button" variant="subtle" onClick={onClose}>Cancel</Button><Button type="submit">{project ? 'Save changes' : 'Create project'}</Button></div>
  </form>
}
