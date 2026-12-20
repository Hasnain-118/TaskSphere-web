import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, ChevronsLeft, ChevronsRight, Command, FolderKanban, LayoutDashboard, LogOut, Menu, Search, Settings, Users, X, CheckSquare, Layers3, Plus, Moon, Sun, ArrowUpRight, Circle, Info } from 'lucide-react'
import { useDemo } from '../../context/useDemo'
import { Avatar, Toast } from '../common/UI'

const primaryLinks = [
  { label: 'Overview', to: '/app', icon: LayoutDashboard, end: true },
  { label: 'My tasks', to: '/app/tasks', icon: CheckSquare },
  { label: 'Projects', to: '/app/projects', icon: FolderKanban },
  { label: 'Workspaces', to: '/app/workspaces', icon: Layers3 },
  { label: 'Members', to: '/app/members', icon: Users },
  { label: 'Notifications', to: '/app/notifications', icon: Bell, notification: true },
]
const currentYear = new Date().getFullYear()

export default function AppLayout() {
  const { data, dataSyncError, currentUser, currentWorkspace, workspaceProjects, workspaceNotifications, setWorkspace, setTheme, logout } = useDemo()
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [menu, setMenu] = useState('')
  const [toast, setToast] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const unreadCount = workspaceNotifications.filter((item) => !item.read).length
  const closeNavigation = () => { setDrawerOpen(false); setMenu('') }
  const matches = useMemo(() => {
    if (!search.trim()) return []
    const needle = search.toLowerCase()
    return [
        ...data.tasks.filter((task) => task.title.toLowerCase().includes(needle) && workspaceProjects.some((project) => project.id === task.projectId)).slice(0, 4).map((task) => ({ id: task.id, title: task.title, type: 'Task', to: `/app/tasks/${task.id}` })),
      ...workspaceProjects.filter((project) => project.name.toLowerCase().includes(needle)).slice(0, 3).map((project) => ({ id: project.id, title: project.name, type: 'Project', to: `/app/projects/${project.id}` })),
    ]
  }, [data.tasks, search, workspaceProjects])

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((value) => !value)
        setTimeout(() => document.querySelector('.global-search-input')?.focus(), 0)
      }
      if (event.key === 'Escape') { setSearchOpen(false); setMenu(''); setDrawerOpen(false) }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  function handleLogout() {
    logout()
    navigate('/login')
  }

  function chooseWorkspace(id) {
    setWorkspace(id)
    setMenu('')
    setDrawerOpen(false)
    setToast('Workspace switched')
    window.setTimeout(() => setToast(''), 2600)
  }

  function renderNavigation() {
    return <>
      <div className="side-section-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        {primaryLinks.map(({ label, to, icon: Icon, end, notification }) => <NavLink key={to} to={to} end={end} onClick={closeNavigation} className={({ isActive }) => `side-link${isActive ? ' selected' : ''}`} title={collapsed ? label : undefined}><Icon size={17} strokeWidth={1.7} /><span>{label}</span>{notification && unreadCount > 0 && <span className="nav-count">{unreadCount}</span>}</NavLink>)}
      </nav>
      <div className="side-section-label projects-label"><span>IN THIS WORKSPACE</span><button aria-label="Create project" type="button" onClick={() => { closeNavigation(); navigate('/app/projects?new=1') }}><Plus size={14} /></button></div>
      <div className="project-shortcuts">{workspaceProjects.slice(0, 5).map((project) => <Link className="project-shortcut" key={project.id} to={`/app/projects/${project.id}`} onClick={closeNavigation} title={collapsed ? project.name : undefined}><span className={`project-mark mark-${project.color}`} /><span>{project.name}</span></Link>)}</div>
    </>
  }

  return <div className={`shell${collapsed ? ' is-collapsed' : ''}${data.theme === 'dark' ? ' theme-dark' : ''}`}>
    {drawerOpen && <button className="drawer-scrim" type="button" aria-label="Close navigation" onClick={() => setDrawerOpen(false)} />}
    <aside className={`app-sidebar${drawerOpen ? ' drawer-open' : ''}`}>
      <div className="sidebar-brand-row"><Link className="brand" to="/app" onClick={closeNavigation}><span className="brand-mark"><i /><i /><i /><i /></span>{!collapsed && <span>TaskSphere</span>}</Link><button className="collapse-button" type="button" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed((value) => !value)}>{collapsed ? <ChevronsRight size={16} /> : <ChevronsLeft size={16} />}</button><button className="mobile-close" type="button" aria-label="Close menu" onClick={() => setDrawerOpen(false)}><X size={18} /></button></div>
      <div className="workspace-picker-wrap"><button className="workspace-picker" type="button" onClick={() => setMenu(menu === 'workspace' ? '' : 'workspace')}><span className="workspace-glyph">{currentWorkspace?.name.slice(0, 1)}</span>{!collapsed && <><span className="workspace-picker-copy"><strong>{currentWorkspace?.name}</strong><small>Free workspace</small></span><ChevronDown size={15} /></>}</button>
        {menu === 'workspace' && <div className="popover workspace-popover"><p className="popover-title">Switch workspace</p>{data.workspaces.map((workspace) => <button className="workspace-option" key={workspace.id} type="button" onClick={() => chooseWorkspace(workspace.id)}><span className="workspace-glyph">{workspace.name.slice(0, 1)}</span><span>{workspace.name}</span>{workspace.id === data.currentWorkspaceId && <span className="workspace-current">CURRENT</span>}</button>)}<button className="popover-create" type="button" onClick={() => { setMenu(''); navigate('/app/workspaces?new=1') }}><Plus size={14} /> Create workspace</button></div>}
      </div>
      {renderNavigation()}
      <div className="sidebar-spacer" />
      <div className="sidebar-footer">
        <NavLink to="/app/settings" onClick={closeNavigation} className={({ isActive }) => `side-link${isActive ? ' selected' : ''}`} title={collapsed ? 'Settings' : undefined}><Settings size={17} strokeWidth={1.7} /><span>Settings</span></NavLink>
        {!collapsed && <div className="sidebar-note"><span className="note-symbol">✳</span><p>Make space for your best work.</p><button type="button" onClick={() => setToast('You’re already doing great work.')}>A little note <ArrowUpRight size={13} /></button></div>}
        <button className="account-chip" type="button" onClick={() => setMenu(menu === 'profile' ? '' : 'profile')}><Avatar member={{ ...data.user, color: 'clay' }} /><span className="account-copy"><strong>{currentUser?.name || 'Alex Morgan'}</strong><small>{currentUser?.email || 'Demo account'}</small></span><span className="account-more">···</span></button>
        {menu === 'profile' && <div className="popover profile-popover"><Link to="/app/settings" onClick={closeNavigation}><Settings size={15} /> Profile settings</Link><button type="button" onClick={() => setTheme(data.theme === 'dark' ? 'light' : 'dark')}>{data.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />} Switch to {data.theme === 'dark' ? 'light' : 'dark'} theme</button><button type="button" onClick={handleLogout}><LogOut size={15} /> Sign out</button></div>}
      </div>
    </aside>
    <main className="main-area">
      <header className="top-navigation">
        <button className="mobile-menu" type="button" aria-label="Open navigation" onClick={() => setDrawerOpen(true)}><Menu size={19} /></button>
        <div className="top-workspace-name"><span>{currentWorkspace?.name}</span><span className="top-separator">/</span><span className="top-current">{primaryLinks.find((item) => item.to === location.pathname)?.label || (location.pathname.includes('/about') ? 'About TaskSphere' : location.pathname.includes('/board') ? 'Project board' : location.pathname.includes('/tasks/') ? 'Task details' : location.pathname.includes('/projects/') ? 'Project details' : location.pathname.includes('/workspaces/') ? 'Workspace' : 'Workspace')}</span></div>
        <div className="top-tools">
          <button className="search-trigger" type="button" aria-label="Search" onClick={() => setSearchOpen((value) => !value)}><Search size={16} /><span>Search anything</span><kbd><Command size={10} /> K</kbd></button>
          <Link className={`top-about-link${location.pathname === '/app/about' ? ' active' : ''}`} to="/app/about"><Info size={14} /> About</Link>
          <div className="top-menu-anchor"><button className={`top-icon-button${menu === 'notifications' ? ' on' : ''}`} type="button" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`} onClick={() => setMenu(menu === 'notifications' ? '' : 'notifications')}><Bell size={18} />{unreadCount > 0 && <i />}</button>
          {menu === 'notifications' && <div className="popover notification-popover"><div className="popover-heading"><div><p className="eyebrow">YOUR INBOX</p><strong>Notifications</strong></div><Link to="/app/notifications" onClick={() => setMenu('')}>View all <ArrowUpRight size={13} /></Link></div>{workspaceNotifications.slice(0, 3).map((item) => <button className={`notification-preview${item.read ? '' : ' unread'}`} key={item.id} type="button" onClick={() => { setMenu(''); navigate('/app/notifications') }}><span className="notification-mark"><Circle size={8} fill="currentColor" /></span><span><strong>{item.title}</strong><small>{item.message}</small></span></button>)}<Link className="notification-all" to="/app/notifications" onClick={() => setMenu('')}>Open notification center <ArrowUpRight size={13} /></Link></div>}</div>
          <div className="top-menu-anchor"><button className="top-avatar-button" type="button" aria-label="Open profile menu" onClick={() => setMenu(menu === 'profile-top' ? '' : 'profile-top')}><Avatar member={{ ...data.user, color: 'clay' }} /></button>{menu === 'profile-top' && <div className="popover profile-top-popover"><div className="profile-popover-person"><Avatar member={{ ...data.user, color: 'clay' }} /><span><strong>{currentUser?.name || 'Alex Morgan'}</strong><small>{currentUser?.email}</small></span></div><Link to="/app/settings" onClick={() => setMenu('')}><Settings size={15} /> Profile settings</Link><button type="button" onClick={() => setTheme(data.theme === 'dark' ? 'light' : 'dark')}>{data.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />} Switch to {data.theme === 'dark' ? 'light' : 'dark'} theme</button><button type="button" onClick={handleLogout}><LogOut size={15} /> Sign out</button></div>}</div>
        </div>
      </header>
      <div className="route-container">
        {dataSyncError && <p className="sync-alert" role="status">Workspace data could not be loaded or saved. {dataSyncError}</p>}
        <Outlet />
      </div>
      <footer className="app-footer">
        <span>© {currentYear} TaskSphere <i /> Make room for good work.</span>
        <Link to="/app/about">About this project <ArrowUpRight size={13} /></Link>
      </footer>
    </main>
    {searchOpen && <div className="search-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setSearchOpen(false); setSearch('') } }}><section className="search-dialog" role="dialog" aria-modal="true" aria-label="Search your workspace"><div className="search-dialog-input"><Search size={19} /><input className="global-search-input" autoFocus placeholder="Search tasks and projects..." value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>ESC</kbd><button className="icon-action" type="button" aria-label="Close search" onClick={() => { setSearchOpen(false); setSearch('') }}><X size={16} /></button></div><div className="search-results">{search.trim() ? matches.length ? matches.map((item) => <button key={`${item.type}-${item.id}`} type="button" onClick={() => { setSearchOpen(false); setSearch(''); navigate(item.to) }}><span className="search-result-icon">{item.type === 'Task' ? <CheckSquare size={15} /> : <FolderKanban size={15} />}</span><span>{item.title}</span><small>{item.type}</small></button>) : <p>No matching tasks or projects. Try another search.</p> : <p className="search-hint">Search across tasks and projects in {currentWorkspace?.name}.</p>}</div></section></div>}
    <Toast message={toast} onClose={() => setToast('')} />
  </div>
}
