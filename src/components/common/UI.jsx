import { useEffect } from 'react'
import { Check, Circle, X } from 'lucide-react'

export function Button({ children, variant = 'primary', size = 'normal', className = '', ...props }) {
  return <button className={`button button-${variant} button-${size} ${className}`} {...props}>{children}</button>
}

export function Avatar({ member, size = 'normal' }) {
  if (!member) return <span className={`avatar avatar-${size} avatar-empty`}>?</span>
  return <span className={`avatar avatar-${size} avatar-${member.color || 'clay'}`} title={member.name}>{member.initials || member.name?.slice(0, 2).toUpperCase()}</span>
}

export function AvatarStack({ members = [], limit = 3 }) {
  const visible = members.slice(0, limit)
  return <span className="avatar-stack">{visible.map((member) => <Avatar key={member.id} member={member} size="small" />)}{members.length > limit && <span className="avatar-extra">+{members.length - limit}</span>}</span>
}

export function StatusBadge({ status }) {
  const tone = status?.toLowerCase().replace(/\s+/g, '-') || 'neutral'
  return <span className={`status-badge status-${tone}`}><i />{status}</span>
}

export function PriorityBadge({ priority }) {
  const tone = priority?.toLowerCase() || 'low'
  return <span className={`priority-badge priority-${tone}`}><i />{priority}</span>
}

export function Modal({ open, onClose, title, description, children, className = '' }) {
  useEffect(() => {
    if (!open) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    document.body.classList.add('modal-open')
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.classList.remove('modal-open')
    }
  }, [open, onClose])

  if (!open) return null
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className={`modal-card ${className}`} role="dialog" aria-modal="true" aria-labelledby="modal-title"><header className="modal-header"><div><p className="eyebrow">TASKSPHERE / WORKSPACE</p><h2 id="modal-title">{title}</h2>{description && <p className="modal-description">{description}</p>}</div><button className="icon-action" type="button" aria-label="Close dialog" onClick={onClose}><X size={18} /></button></header>{children}</section></div>
}

export function Field({ label, className = '', ...props }) {
  const { as, ...inputProps } = props
  return <label className={`field ${className}`}><span>{label}</span>{as === 'textarea' ? <textarea {...inputProps} /> : as === 'select' ? <select {...inputProps} /> : <input {...inputProps} />}</label>
}

export function EmptyState({ icon: Icon = Circle, title, description, action }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={20} /></span><h3>{title}</h3><p>{description}</p>{action}</div>
}

export function Toast({ message, onClose }) {
  if (!message) return null
  return <div className="toast" role="status"><span className="toast-check"><Check size={14} /></span><span>{message}</span><button type="button" aria-label="Dismiss message" onClick={onClose}><X size={14} /></button></div>
}

export function PageHeader({ eyebrow, title, description, actions }) {
  return <div className="page-header"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{description && <p className="page-description">{description}</p>}</div>{actions && <div className="page-actions">{actions}</div>}</div>
}
