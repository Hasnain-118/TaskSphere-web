import { useState } from 'react'
import { useDemo } from '../../context/useDemo'
import { Button, Field, Modal } from '../common/UI'

const empty = { title: '', description: '', projectId: '', status: 'To Do', priority: 'Medium', dueDate: '', assigneeId: '' }

export default function TaskFormModal({ open, onClose, task = null, projectId = '' }) {
  if (!open) return null
  return <Modal open onClose={onClose} title={task ? 'Edit task' : 'Create a task'} description="Small, clear steps make good work easier."><TaskForm key={task?.id || projectId || 'new'} onClose={onClose} task={task} projectId={projectId} /></Modal>
}

function TaskForm({ onClose, task, projectId }) {
  const { workspaceProjects, workspaceMembers, createTask, updateTask } = useDemo()
  const [form, setForm] = useState(() => task ? { ...empty, ...task, assigneeId: task.assigneeId || '' } : { ...empty, projectId: projectId || workspaceProjects[0]?.id || '' })
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    if (!form.title.trim()) { setError('Give this task a clear name.'); return }
    if (!form.projectId) { setError('Choose a project for this task.'); return }
    const values = { ...form, title: form.title.trim(), description: form.description.trim(), assigneeId: form.assigneeId || null }
    if (task) updateTask(task.id, values)
    else createTask(values)
    onClose()
  }

  return <form className="form-stack" onSubmit={submit}>
      <Field label="Task name" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="What needs to get done?" autoFocus />
      <Field as="textarea" label="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="A little context goes a long way." rows={3} />
      <div className="form-row">
        <Field as="select" label="Project" value={form.projectId} onChange={(event) => setForm({ ...form, projectId: event.target.value })}>{workspaceProjects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}</Field>
        <Field as="select" label="Status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{['To Do', 'In Progress', 'Review', 'Completed'].map((status) => <option key={status}>{status}</option>)}</Field>
      </div>
      <div className="form-row">
        <Field as="select" label="Priority" value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>{['Low', 'Medium', 'High', 'Urgent'].map((priority) => <option key={priority}>{priority}</option>)}</Field>
        <Field as="select" label="Assignee" value={form.assigneeId} onChange={(event) => setForm({ ...form, assigneeId: event.target.value })}><option value="">Unassigned</option>{workspaceMembers.map((member) => <option value={member.userId} key={member.id}>{member.name}</option>)}</Field>
      </div>
      <Field type="date" label="Due date" value={form.dueDate || ''} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} />
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="modal-actions"><Button type="button" variant="subtle" onClick={onClose}>Cancel</Button><Button type="submit">{task ? 'Save changes' : 'Create task'}</Button></div>
  </form>
}
