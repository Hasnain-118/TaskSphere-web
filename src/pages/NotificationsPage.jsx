import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Check, CheckCheck, MessageCircle, Sparkles } from 'lucide-react'
import { useDemo } from '../context/useDemo'
import { Button, EmptyState, PageHeader } from '../components/common/UI'

export default function NotificationsPage() {
  const { workspaceNotifications, markNotificationRead, markAllNotificationsRead } = useDemo()
  const [filter, setFilter] = useState('All')
  const navigate = useNavigate()
  const unread = workspaceNotifications.filter((item) => !item.read).length
  const visible = useMemo(() => workspaceNotifications.filter((item) => filter === 'All' || (filter === 'Unread' ? !item.read : item.category === filter)), [workspaceNotifications, filter])

  function openNotification(item) {
    markNotificationRead(item.id)
    if (item.taskId) navigate(`/app/tasks/${item.taskId}`)
  }

  return <div className="page-enter"><PageHeader eyebrow="YOUR WORKSPACE / INBOX" title="A few things to know." description="The moments worth keeping in the loop about." actions={unread > 0 && <Button variant="outline" onClick={markAllNotificationsRead}><CheckCheck size={15} /> Mark all read</Button>} /><section className="notification-center surface"><header className="notification-center-head"><div className="notification-filter-tabs">{['All', 'Unread', 'Comment', 'Reminder', 'Update'].map((item) => <button key={item} type="button" className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{item}{item === 'Unread' && unread > 0 && <span>{unread}</span>}</button>)}</div><span className="inbox-count">{unread} unread</span></header>{visible.length ? <div className="notification-list">{visible.map((item) => <button className={`notification-row${item.read ? '' : ' is-unread'}`} type="button" key={item.id} onClick={() => openNotification(item)}><span className={`notification-type type-${item.category.toLowerCase()}`}>{item.category === 'Comment' ? <MessageCircle size={16} /> : item.category === 'Reminder' ? <Bell size={16} /> : <Sparkles size={16} />}</span><span className="notification-content"><strong>{item.title}</strong><span>{item.message}</span><small>{new Date(`${item.time}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</small></span><span className="notification-row-right">{!item.read && <i aria-label="Unread" />}<span className="read-action" onClick={(event) => { event.stopPropagation(); markNotificationRead(item.id) }} aria-label={item.read ? 'Already read' : 'Mark read'}>{item.read ? <Check size={15} /> : <span>Mark read</span>}</span></span></button>)}</div> : <EmptyState icon={Bell} title="Nothing new here." description="You’re up to date. A rare and lovely feeling." />}</section><p className="notification-foot"><span className="notification-foot-mark">✳</span> You’re seeing activity from {workspaceNotifications.length ? 'this workspace' : 'your workspace'} only.</p></div>
}
