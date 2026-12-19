import { useState } from 'react'
import { MailPlus, MoreHorizontal, Shield, UserRoundPlus, Users } from 'lucide-react'
import { useDemo } from '../context/useDemo'
import { Avatar, Button, Field, Modal, PageHeader } from '../components/common/UI'

export default function MembersPage() {
  const { currentWorkspace, currentMember, workspaceMembers, inviteMember, updateMemberRole, removeMember, respondToInvitation } = useDemo()
  const [inviteOpen, setInviteOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Member')
  const [error, setError] = useState('')
  const canManage = currentMember?.role === 'Owner' || currentMember?.role === 'Manager'

  function invite(event) {
    event.preventDefault()
    const normalizedEmail = email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) { setError('Enter a valid email address.'); return }
    if (workspaceMembers.some((member) => member.email.toLowerCase() === normalizedEmail)) { setError('That person is already a member of this workspace.'); return }
    inviteMember(normalizedEmail, role)
    setEmail('')
    setError('')
    setInviteOpen(false)
  }

  function remove(member) {
    if (window.confirm(`Remove ${member.name} from ${currentWorkspace?.name}?`)) removeMember(member.id)
  }

  return <div className="page-enter"><PageHeader eyebrow={`${currentWorkspace?.name} / PEOPLE`} title="Good work takes a team." description="See who’s here, what they do, and who’s joining next." actions={canManage && <Button onClick={() => setInviteOpen(true)}><UserRoundPlus size={15} /> Invite a person</Button>} /><section className="member-summary surface"><div><span className="member-summary-icon"><Users size={17} /></span><p>PEOPLE IN THIS SPACE</p><strong>{workspaceMembers.length}</strong><small>Thoughtful minds, one shared direction.</small></div><div className="member-role-summary"><span><i className="role-owner-dot" />{workspaceMembers.filter((m) => m.role === 'Owner').length} owner</span><span><i className="role-manager-dot" />{workspaceMembers.filter((m) => m.role === 'Manager').length} managers</span><span><i className="role-member-dot" />{workspaceMembers.filter((m) => m.role === 'Member').length} members</span></div></section><section className="surface member-table-surface"><div className="section-head"><div><p className="eyebrow">THE PEOPLE</p><h2>Members <span className="soft-count">{workspaceMembers.length}</span></h2></div><span className="member-permission-note"><Shield size={14} /> {currentMember?.role || 'Guest'} access</span></div><div className="member-list">{workspaceMembers.map((member, index) => <article className="member-row" key={member.id}><span className="member-index">0{index + 1}</span><Avatar member={member} /><div className="member-identity"><strong>{member.name}</strong><small>{member.email}</small></div><span className={`role-label role-${member.role.toLowerCase()}`}>{member.invited ? 'Invited' : member.role}</span><span className="member-joined">{member.invited ? 'Invitation pending' : `Joined ${new Date(`${member.joinedAt}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`}{member.invited && <small className="invited-tag">Local demo invite</small>}</span>{member.invited ? <div className="invitation-actions"><button type="button" onClick={() => respondToInvitation(member.id, true)}>Accept</button><button type="button" onClick={() => respondToInvitation(member.id, false)}>Decline</button></div> : canManage && member.role !== 'Owner' ? <div className="member-row-actions"><label className="sr-only" htmlFor={`role-${member.id}`}>Role for {member.name}</label><select id={`role-${member.id}`} value={member.role} onChange={(event) => updateMemberRole(member.id, event.target.value)}><option>Manager</option><option>Member</option></select><button className="icon-action" type="button" aria-label={`Remove ${member.name}`} onClick={() => remove(member)}><MoreHorizontal size={17} /></button></div> : <span className="member-current-tag">{member.userId === currentMember?.userId ? 'YOU' : member.role === 'Owner' ? 'OWNER' : ''}</span>}</article>)}</div><div className="member-list-foot"><span>People make the work.</span><button type="button" onClick={() => setInviteOpen(true)} disabled={!canManage}><MailPlus size={14} /> Invite another teammate</button></div></section><div className="role-explainer"><p><Shield size={14} /> <strong>Roles keep things clear.</strong> Owners manage workspace settings and memberships. Managers can organize projects and tasks. Members can contribute and comment.</p></div>
    <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite someone in" description={`They’ll be added to ${currentWorkspace?.name} in this local demo.`}><form className="form-stack" onSubmit={invite}><Field type="email" label="Email address" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="teammate@example.com" autoFocus /><Field as="select" label="Workspace role" value={role} onChange={(event) => setRole(event.target.value)}><option>Member</option><option>Manager</option></Field>{error && <p className="form-error" role="alert">{error}</p>}<div className="modal-actions"><Button type="button" variant="subtle" onClick={() => setInviteOpen(false)}>Cancel</Button><Button type="submit"><MailPlus size={14} /> Send invitation</Button></div></form></Modal>
  </div>
}
