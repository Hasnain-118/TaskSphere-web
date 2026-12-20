import { useEffect, useMemo, useState } from 'react'
import { initialDemoData } from '../data/mockData'
import { loadAppData, saveAppData } from '../services/dataService'
import { DemoContext } from './demo-context'

const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
const today = () => new Date().toISOString().slice(0, 10)

export function DemoProvider({ children }) {
  const [data, setData] = useState(initialDemoData)
  const [dataReady, setDataReady] = useState(false)
  const [dataLoadFailed, setDataLoadFailed] = useState(false)
  const [dataSyncError, setDataSyncError] = useState('')

  useEffect(() => {
    let active = true
    loadAppData()
      .then((loadedData) => {
        if (!active) return
        setData(loadedData)
        setDataReady(true)
      })
      .catch((error) => {
        if (!active) return
        console.error('Unable to load TaskSphere data.', error)
        setDataSyncError(error.message)
        setDataLoadFailed(true)
        setDataReady(true)
      })
    return () => { active = false }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = data.theme || 'light'
  }, [data.theme])

  useEffect(() => {
    if (!dataReady || dataLoadFailed) return
    let active = true
    saveAppData(data)
      .then(() => {
        if (active) setDataSyncError('')
      })
      .catch((error) => {
        if (!active) return
        console.error('Unable to save TaskSphere data.', error)
        setDataSyncError(error.message)
      })
    return () => { active = false }
  }, [data, dataLoadFailed, dataReady])

  const currentWorkspace = data.workspaces.find((workspace) => workspace.id === data.currentWorkspaceId) || data.workspaces[0]
  const currentMember = data.members.find((member) => member.workspaceId === currentWorkspace?.id && member.userId === data.currentUserId)

  const value = useMemo(() => ({
    data,
    dataSyncError,
    isDataReady: dataReady,
    currentWorkspace,
    currentMember,
    currentUser: data.user,
    workspaceProjects: data.projects.filter((project) => project.workspaceId === currentWorkspace?.id),
    workspaceTasks: data.tasks.filter((task) => data.projects.some((project) => project.id === task.projectId && project.workspaceId === currentWorkspace?.id)),
    workspaceMembers: data.members.filter((member) => member.workspaceId === currentWorkspace?.id),
    workspaceNotifications: data.notifications.filter((notification) => notification.workspaceId === currentWorkspace?.id),
    currentWorkspaceId: currentWorkspace?.id,
    setWorkspace: (workspaceId) => setData((current) => ({ ...current, currentWorkspaceId: workspaceId })),
    setTheme: (theme) => setData((current) => ({ ...current, theme })),
    login: (email) => setData((current) => ({ ...current, user: { ...current.user, email: email || current.user.email }, currentUserId: 'u1' })),
    logout: () => setData((current) => ({ ...current, currentUserId: null })),
    register: (name, email) => setData((current) => {
      const user = { ...current.user, name, email, initials: name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() }
      return { ...current, user, members: current.members.map((member) => member.userId === 'u1' ? { ...member, name: user.name, email: user.email, initials: user.initials } : member), currentUserId: 'u1' }
    }),
    updateProfile: (updates) => setData((current) => {
      const user = { ...current.user, ...updates, initials: (updates.name || current.user.name).split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase() }
      return { ...current, user, members: current.members.map((member) => member.userId === current.currentUserId ? { ...member, name: user.name, email: user.email, initials: user.initials } : member) }
    }),
    createTask: (fields) => setData((current) => {
      const task = { id: uid('task'), description: '', status: 'To Do', priority: 'Medium', assigneeId: current.currentUserId, createdAt: today(), comments: [], activity: [], ...fields }
      const project = current.projects.find((item) => item.id === task.projectId)
      const event = { id: uid('event'), workspaceId: project?.workspaceId || current.currentWorkspaceId, actorId: current.currentUserId, message: `created ${task.title}`, time: today(), taskId: task.id }
      return { ...current, tasks: [task, ...current.tasks], activities: [event, ...current.activities] }
    }),
    updateTask: (taskId, updates) => setData((current) => {
      const original = current.tasks.find((task) => task.id === taskId)
      if (!original) return current
      const task = { ...original, ...updates }
      const statusChanged = updates.status && updates.status !== original.status
      const event = statusChanged ? { id: uid('event'), workspaceId: current.projects.find((project) => project.id === task.projectId)?.workspaceId, actorId: current.currentUserId, message: `moved ${task.title} to ${task.status}`, time: today(), taskId } : null
      return { ...current, tasks: current.tasks.map((item) => item.id === taskId ? task : item), activities: event ? [event, ...current.activities] : current.activities }
    }),
    deleteTask: (taskId) => setData((current) => ({ ...current, tasks: current.tasks.filter((task) => task.id !== taskId) })),
    addComment: (taskId, body) => setData((current) => {
      const comment = { id: uid('comment'), authorId: current.currentUserId, body, createdAt: today() }
      const task = current.tasks.find((item) => item.id === taskId)
      const project = current.projects.find((item) => item.id === task?.projectId)
      const activity = { id: uid('event'), workspaceId: project?.workspaceId || current.currentWorkspaceId, actorId: current.currentUserId, message: `commented on ${task?.title || 'a task'}`, time: today(), taskId }
      const notification = { id: uid('notification'), workspaceId: activity.workspaceId, title: `${current.user.name} added a comment`, message: task?.title || 'Task conversation', category: 'Comment', time: today(), read: false, taskId }
      return { ...current, tasks: current.tasks.map((item) => item.id === taskId ? { ...item, comments: [...(item.comments || []), comment] } : item), activities: [activity, ...current.activities], notifications: [notification, ...current.notifications] }
    }),
    createProject: (fields) => setData((current) => {
      const project = { id: uid('project'), workspaceId: current.currentWorkspaceId, status: 'Planning', category: 'Product', startDate: today(), dueDate: '', managerId: current.currentUserId, color: 'moss', description: '', ...fields }
      return { ...current, projects: [project, ...current.projects] }
    }),
    updateProject: (projectId, updates) => setData((current) => ({ ...current, projects: current.projects.map((project) => project.id === projectId ? { ...project, ...updates } : project) })),
    deleteProject: (projectId) => setData((current) => ({ ...current, projects: current.projects.filter((project) => project.id !== projectId), tasks: current.tasks.filter((task) => task.projectId !== projectId) })),
    createWorkspace: (name, description) => setData((current) => {
      const workspace = { id: uid('workspace'), name, description, ownerId: current.currentUserId, createdAt: today() }
      const member = { id: uid('member'), workspaceId: workspace.id, userId: current.currentUserId, name: current.user.name, email: current.user.email, initials: current.user.initials, role: 'Owner', color: 'clay', joinedAt: today() }
      return { ...current, workspaces: [workspace, ...current.workspaces], members: [member, ...current.members], currentWorkspaceId: workspace.id }
    }),
    inviteMember: (email, role) => setData((current) => {
      const name = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
      const member = { id: uid('member'), workspaceId: current.currentWorkspaceId, userId: uid('user'), email, name, initials: name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(), role, color: 'blue', joinedAt: today(), invited: true }
      const notification = { id: uid('notification'), workspaceId: current.currentWorkspaceId, title: `Invitation sent to ${name}`, message: `${role} invitation is ready in this demo.`, category: 'Update', time: today(), read: false }
      return { ...current, members: [...current.members, member], notifications: [notification, ...current.notifications] }
    }),
    updateMemberRole: (memberId, role) => setData((current) => ({ ...current, members: current.members.map((member) => member.id === memberId ? { ...member, role } : member) })),
    respondToInvitation: (memberId, accepted) => setData((current) => ({
      ...current,
      members: accepted
        ? current.members.map((member) => member.id === memberId ? { ...member, invited: false } : member)
        : current.members.filter((member) => member.id !== memberId),
    })),
    removeMember: (memberId) => setData((current) => ({ ...current, members: current.members.filter((member) => member.id !== memberId) })),
    updateWorkspace: (workspaceId, updates) => setData((current) => ({ ...current, workspaces: current.workspaces.map((workspace) => workspace.id === workspaceId ? { ...workspace, ...updates } : workspace) })),
    addNotification: (notification) => setData((current) => ({ ...current, notifications: [{ id: uid('notification'), workspaceId: current.currentWorkspaceId, time: today(), read: false, ...notification }, ...current.notifications] })),
    markNotificationRead: (notificationId) => setData((current) => ({ ...current, notifications: current.notifications.map((notification) => notification.id === notificationId ? { ...notification, read: true } : notification) })),
    markAllNotificationsRead: () => setData((current) => ({ ...current, notifications: current.notifications.map((notification) => notification.workspaceId === current.currentWorkspaceId ? { ...notification, read: true } : notification) })),
    resetDemo: () => setData(initialDemoData),
  }), [data, dataReady, dataSyncError, currentWorkspace, currentMember])

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>
}
