import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Moon, RotateCcw, Save, Sun, UserRound, Users, X } from 'lucide-react'
import { useDemo } from '../context/useDemo'
import { Avatar, Button, Field, PageHeader } from '../components/common/UI'

export default function SettingsPage() {
  const { data, currentUser, currentWorkspace, currentMember, updateProfile, updateWorkspace, setTheme, resetDemo } = useDemo()
  const [tab, setTab] = useState('Profile')
  const [name, setName] = useState(currentUser?.name || '')
  const [email, setEmail] = useState(currentUser?.email || '')
  const [title, setTitle] = useState(currentUser?.title || '')
  const [workspaceName, setWorkspaceName] = useState(currentWorkspace?.name || '')
  const [workspaceDescription, setWorkspaceDescription] = useState(currentWorkspace?.description || '')
  const [saved, setSaved] = useState('')

  function saveProfile(event) {
    event.preventDefault()
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return
    updateProfile({ name: name.trim(), email: email.trim(), title: title.trim() })
    showSaved('Your profile is up to date.')
  }

  function saveWorkspace(event) {
    event.preventDefault()
    if (!workspaceName.trim()) return
    updateWorkspace(currentWorkspace.id, { name: workspaceName.trim(), description: workspaceDescription.trim() })
    showSaved('Workspace details saved.')
  }

  function showSaved(message) {
    setSaved(message)
    window.setTimeout(() => setSaved(''), 2600)
  }

  function reset() {
    if (window.confirm('Reset all TaskSphere demo changes in this browser? This cannot be undone.')) {
      resetDemo()
      window.location.assign('/app')
    }
  }

  return <div className="page-enter"><PageHeader eyebrow="MAKE IT YOURS" title="Settings & preferences." description="A few small things to make this space feel like yours." /><div className="settings-layout"><nav className="settings-nav" aria-label="Settings sections">{[{ name: 'Profile', icon: UserRound }, { name: 'Workspace', icon: Users }, { name: 'Appearance', icon: data.theme === 'dark' ? Moon : Sun }].map(({ name: label, icon: Icon }) => <button key={label} type="button" className={tab === label ? 'selected' : ''} onClick={() => setTab(label)}><Icon size={16} />{label}</button>)}</nav><main className="surface settings-content">{tab === 'Profile' ? <><div className="settings-title"><div><p className="eyebrow">YOUR ACCOUNT</p><h2>Profile details</h2><p>How you show up across your workspace.</p></div><Avatar member={{ ...currentUser, color: 'clay' }} size="large" /></div><form className="form-stack settings-form" onSubmit={saveProfile}><Field label="Full name" value={name} onChange={(event) => setName(event.target.value)} /><Field label="Email address" type="email" value={email} onChange={(event) => setEmail(event.target.value)} /><Field label="Role or title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Product designer" /><div className="settings-foot"><span>Demo account · changes are saved in this browser.</span><Button type="submit"><Save size={14} /> Save changes</Button></div></form></> : tab === 'Workspace' ? <><div className="settings-title"><div><p className="eyebrow">THE SHARED SPACE</p><h2>Workspace details</h2><p>Set the tone and name for this team.</p></div><span className="workspace-large-mark">{currentWorkspace?.name.slice(0, 1)}</span></div><form className="form-stack settings-form" onSubmit={saveWorkspace}><Field label="Workspace name" value={workspaceName} onChange={(event) => setWorkspaceName(event.target.value)} /><Field as="textarea" label="Description" value={workspaceDescription} onChange={(event) => setWorkspaceDescription(event.target.value)} rows={3} /><div className="settings-foot"><span>Your role: <strong>{currentMember?.role || 'Guest'}</strong></span><Button type="submit"><Save size={14} /> Save workspace</Button></div></form><div className="workspace-settings-links">  <Link to="/app/members">Manage people <Users size={14} /></Link><span>Workspace created {new Date(`${currentWorkspace?.createdAt}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span></div></> : <><div className="settings-title"><div><p className="eyebrow">A COMFORTABLE VIEW</p><h2>Appearance</h2><p>Choose the light that works for you.</p></div></div><div className="theme-options"><button type="button" className={data.theme !== 'dark' ? 'chosen' : ''} onClick={() => setTheme('light')}><span className="theme-preview theme-preview-light"><i /><i /><i /></span><strong><Sun size={15} /> Light</strong>{data.theme !== 'dark' && <Check size={16} />}</button><button type="button" className={data.theme === 'dark' ? 'chosen' : ''} onClick={() => setTheme('dark')}><span className="theme-preview theme-preview-dark"><i /><i /><i /></span><strong><Moon size={15} /> Dark</strong>{data.theme === 'dark' && <Check size={16} />}</button></div><div className="settings-note"><strong>Respect reduced motion</strong><span>TaskSphere follows your device’s reduced-motion preference.</span></div></>}
      {saved && <p className="settings-saved" role="status"><Check size={14} />{saved}<button type="button" aria-label="Dismiss" onClick={() => setSaved('')}><X size={13} /></button></p>}</main></div><section className="surface demo-reset"><div><p className="eyebrow">A FRESH START</p><h2>Reset the demo data</h2><p>Clear locally saved edits and return to the original sample workspace.</p></div><Button variant="outline" onClick={reset}><RotateCcw size={14} /> Reset demo</Button></section></div>
}
