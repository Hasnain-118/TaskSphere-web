import { initialDemoData } from '../data/mockData'

const storageKey = 'tasksphere-demo-v3'
const legacyStorageKey = 'tasksphere-demo-v2'
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')
let pendingSave = Promise.resolve()

function isAppData(value) {
  return value
    && Array.isArray(value.workspaces)
    && Array.isArray(value.projects)
    && Array.isArray(value.tasks)
    && Array.isArray(value.members)
    && Array.isArray(value.notifications)
    && Array.isArray(value.activities)
}

function mergeAppData(value) {
  return {
    ...initialDemoData,
    ...value,
    user: { ...initialDemoData.user, ...value.user },
  }
}

function readLocalData() {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (!isAppData(parsed)) throw new Error('Saved TaskSphere demo data is incomplete.')
      return mergeAppData(parsed)
    }

    const legacy = localStorage.getItem(legacyStorageKey)
    if (!legacy) return initialDemoData
    const parsed = JSON.parse(legacy)
    if (!isAppData(parsed)) throw new Error('Saved TaskSphere demo data is incomplete.')
    return mergeAppData({ ...parsed, theme: 'light' })
  } catch (error) {
    console.error('Unable to read TaskSphere demo data.', error)
    throw new Error('Unable to read TaskSphere demo data. Check browser storage and reload.', { cause: error })
  }
}

async function requestState(method, body) {
  const response = await fetch(`${apiBaseUrl}/state`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    throw new Error(`TaskSphere API request failed with status ${response.status}.`)
  }

  if (response.status === 204) return null
  const responseBody = await response.text()
  if (!responseBody) return null

  try {
    return JSON.parse(responseBody)
  } catch (error) {
    throw new Error('TaskSphere API returned invalid JSON.', { cause: error })
  }
}

export async function loadAppData() {
  if (!apiBaseUrl) return readLocalData()

  const value = await requestState('GET')
  if (!isAppData(value)) {
    throw new Error('TaskSphere API must return workspaces, projects, tasks, members, notifications, and activities.')
  }
  return mergeAppData(value)
}

export async function saveAppData(data) {
  if (!apiBaseUrl) {
    localStorage.setItem(storageKey, JSON.stringify(data))
    return
  }

  const save = pendingSave.catch(() => {}).then(() => requestState('PUT', data))
  pendingSave = save
  await save
}

