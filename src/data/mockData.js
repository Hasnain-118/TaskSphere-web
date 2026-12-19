const day = (offset) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

export const initialDemoData = {
  currentUserId: 'u1',
  currentWorkspaceId: 'w1',
  theme: 'light',
  user: { id: 'u1', name: 'Alex Morgan', email: 'alex@studionorth.co', title: 'Product designer', initials: 'AM' },
  workspaces: [
    { id: 'w1', name: 'Studio North', description: 'A small independent product studio making useful things for people.', ownerId: 'u1', createdAt: day(-120) },
    { id: 'w2', name: 'Fieldnotes Collective', description: 'Research, writing, and the occasional very good cup of coffee.', ownerId: 'u4', createdAt: day(-42) },
  ],
  members: [
    { id: 'm1', workspaceId: 'w1', userId: 'u1', name: 'Alex Morgan', email: 'alex@studionorth.co', initials: 'AM', role: 'Owner', color: 'clay', joinedAt: day(-120) },
    { id: 'm2', workspaceId: 'w1', userId: 'u2', name: 'Sam Kim', email: 'sam@studionorth.co', initials: 'SK', role: 'Manager', color: 'moss', joinedAt: day(-110) },
    { id: 'm3', workspaceId: 'w1', userId: 'u3', name: 'Jordan Lee', email: 'jordan@studionorth.co', initials: 'JL', role: 'Member', color: 'blue', joinedAt: day(-98) },
    { id: 'm4', workspaceId: 'w1', userId: 'u5', name: 'Riley Chen', email: 'riley@studionorth.co', initials: 'RC', role: 'Member', color: 'gold', joinedAt: day(-77) },
    { id: 'm5', workspaceId: 'w2', userId: 'u4', name: 'Taylor Brooks', email: 'taylor@fieldnotes.co', initials: 'TB', role: 'Owner', color: 'blue', joinedAt: day(-42) },
    { id: 'm6', workspaceId: 'w2', userId: 'u1', name: 'Alex Morgan', email: 'alex@studionorth.co', initials: 'AM', role: 'Member', color: 'clay', joinedAt: day(-35) },
  ],
  projects: [
    { id: 'p1', workspaceId: 'w1', name: 'Website redesign', description: 'A thoughtful new home for the studio: clearer stories, calmer navigation, and a little more character.', status: 'Active', category: 'Design', startDate: day(-25), dueDate: day(12), managerId: 'u2', color: 'clay' },
    { id: 'p2', workspaceId: 'w1', name: 'Mobile app', description: 'A field-ready companion for teams who do their best work away from a desk.', status: 'Active', category: 'Product', startDate: day(-18), dueDate: day(26), managerId: 'u1', color: 'moss' },
    { id: 'p3', workspaceId: 'w1', name: 'Marketing site', description: 'A smaller, brighter campaign site to introduce the next chapter of our studio.', status: 'Planning', category: 'Marketing', startDate: day(3), dueDate: day(35), managerId: 'u3', color: 'gold' },
    { id: 'p4', workspaceId: 'w2', name: 'Orchard field guide', description: 'A practical illustrated guide for the new growers joining this season.', status: 'Active', category: 'Research', startDate: day(-10), dueDate: day(22), managerId: 'u4', color: 'moss' },
  ],
  tasks: [
    { id: 't1', projectId: 'p1', title: 'Review homepage wireframes', description: 'Walk through the latest homepage directions and leave feedback on the content hierarchy.', status: 'In Progress', priority: 'High', dueDate: day(0), assigneeId: 'u1', createdAt: day(-5), comments: [{ id: 'c1', authorId: 'u2', body: 'The second direction is feeling really strong. I left a few notes in the file.', createdAt: day(-1) }], activity: [{ id: 'a1', actorId: 'u2', message: 'moved this task to In Progress', createdAt: day(-1) }] },
    { id: 't2', projectId: 'p2', title: 'Prepare user interview questions', description: 'Draft a short guide for the first round of customer interviews.', status: 'To Do', priority: 'Medium', dueDate: day(1), assigneeId: 'u3', createdAt: day(-3), comments: [], activity: [] },
    { id: 't3', projectId: 'p1', title: 'Update component library', description: 'Bring the button, form, and navigation components in line with the new visual language.', status: 'Review', priority: 'Low', dueDate: day(2), assigneeId: 'u2', createdAt: day(-8), comments: [], activity: [{ id: 'a2', actorId: 'u1', message: 'requested a design review', createdAt: day(0) }] },
    { id: 't4', projectId: 'p3', title: 'Share sprint update with team', description: 'Summarize what shipped and call out decisions needed for next week.', status: 'To Do', priority: 'Medium', dueDate: day(4), assigneeId: 'u1', createdAt: day(-2), comments: [], activity: [] },
    { id: 't5', projectId: 'p1', title: 'Map the new navigation', description: 'Check the proposed page structure against the most common user journeys.', status: 'Completed', priority: 'High', dueDate: day(-2), assigneeId: 'u3', createdAt: day(-12), comments: [], activity: [{ id: 'a3', actorId: 'u3', message: 'completed this task', createdAt: day(-2) }] },
    { id: 't6', projectId: 'p2', title: 'Prototype offline mode', description: 'Explore a resilient flow for capturing notes without a connection.', status: 'In Progress', priority: 'Urgent', dueDate: day(-1), assigneeId: 'u1', createdAt: day(-9), comments: [{ id: 'c2', authorId: 'u3', body: 'I can test the first pass with the field team tomorrow.', createdAt: day(-1) }], activity: [] },
    { id: 't7', projectId: 'p2', title: 'Collect field team feedback', description: 'Gather notes on the onboarding flow from two people in the field.', status: 'To Do', priority: 'Low', dueDate: day(7), assigneeId: 'u4', createdAt: day(-6), comments: [], activity: [] },
    { id: 't8', projectId: 'p3', title: 'Write launch page outline', description: 'Create a clear first draft with the product promise, proof points, and next step.', status: 'Completed', priority: 'Medium', dueDate: day(-4), assigneeId: 'u2', createdAt: day(-14), comments: [], activity: [] },
    { id: 't9', projectId: 'p4', title: 'Interview three growers', description: 'Ask about the seasonal decisions that are hardest to make on the ground.', status: 'In Progress', priority: 'High', dueDate: day(3), assigneeId: 'u4', createdAt: day(-4), comments: [], activity: [] },
  ],
  notifications: [
    { id: 'n1', workspaceId: 'w1', title: 'Sam mentioned you in a comment', message: '“The second direction is feeling really strong.”', category: 'Comment', time: day(0), read: false, taskId: 't1' },
    { id: 'n2', workspaceId: 'w1', title: 'You have a task due today', message: 'Review homepage wireframes is due today.', category: 'Reminder', time: day(0), read: false, taskId: 't1' },
    { id: 'n3', workspaceId: 'w1', title: 'Jordan completed a task', message: 'Map the new navigation was marked complete.', category: 'Update', time: day(-1), read: true, taskId: 't5' },
    { id: 'n4', workspaceId: 'w1', title: 'You were invited to Mobile app', message: 'Sam added you to the project team.', category: 'Project', time: day(-2), read: true, taskId: 't2' },
  ],
  activities: [
    { id: 'e1', workspaceId: 'w1', actorId: 'u2', message: 'moved Review homepage wireframes to In Progress', time: day(-1), taskId: 't1' },
    { id: 'e2', workspaceId: 'w1', actorId: 'u3', message: 'completed Map the new navigation', time: day(-2), taskId: 't5' },
    { id: 'e3', workspaceId: 'w1', actorId: 'u1', message: 'created the Mobile app project', time: day(-5) },
    { id: 'e4', workspaceId: 'w1', actorId: 'u2', message: 'left a comment on Review homepage wireframes', time: day(-1), taskId: 't1' },
  ],
}

export function readDemoData() {
  try {
    const saved = localStorage.getItem('tasksphere-demo-v2')
    if (!saved) return initialDemoData
    const parsed = JSON.parse(saved)
    if (!parsed || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.projects)) return initialDemoData
    return { ...initialDemoData, ...parsed, user: { ...initialDemoData.user, ...parsed.user } }
  } catch {
    return initialDemoData
  }
}
