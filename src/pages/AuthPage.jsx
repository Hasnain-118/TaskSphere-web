import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Leaf } from 'lucide-react'
import { useDemo } from '../context/useDemo'

export function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { data, login, register } = useDemo()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('alex@studionorth.co')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')

  if (data.currentUserId) return <Navigate to="/app" replace />

  function submit(event) {
    event.preventDefault()
    setError('')
    if (isRegister && name.trim().length < 2) {
      setError('Add your name so your team knows who you are.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    if (password.length < 8) {
      setError('Use at least 8 characters for your password.')
      return
    }
    if (isRegister) register(name.trim(), email)
    else login(email)
    navigate('/app', { replace: true })
  }

  return <main className="auth-page">
    <section className="auth-aside">
      <Link to="/login" className="brand auth-brand"><span className="brand-mark"><i /><i /><i /><i /></span><span>TaskSphere</span></Link>
      <div className="auth-aside-content"><p className="eyebrow">A BETTER WAY TO WORK TOGETHER</p><h1>Make good work<br /><em>feel lighter.</em></h1><p>Bring your projects, people, and small wins into one calm place.</p><div className="auth-quote"><span>“</span><p>The kind of clarity that gives you room to do your best work.</p><small>— Studio North, since 2024</small></div></div>
      <div className="auth-aside-footer"><span>✳ Thoughtfully made for small teams</span><span>01 / 04</span></div>
      <div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" />
    </section>
    <section className="auth-form-side"><div className="auth-form-wrap">
      <div className="auth-mobile-brand"><Leaf size={17} /> TASKSPHERE</div>
      <p className="eyebrow">{isRegister ? 'YOUR NEXT CHAPTER STARTS HERE' : 'WELCOME BACK'}</p>
      <h2>{isRegister ? 'Create your account' : 'Sign in to your workspace'}</h2>
      <p className="auth-subtitle">{isRegister ? 'Start with a free workspace for your team.' : 'Pick up right where you left off.'}</p>
      <form className="auth-form" onSubmit={submit} noValidate>
        {isRegister && <label className="field"><span>Your name</span><input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex Morgan" /></label>}
        <label className="field"><span>Email address</span><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" /></label>
        <label className="field password-field"><span>Password</span><input type={showPassword ? 'text' : 'password'} autoComplete={isRegister ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" /><button type="button" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></label>
        {!isRegister && <div className="auth-options"><label className="remember-check"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /><span>Remember me</span></label><button type="button" className="auth-text-button" onClick={() => setError('Password recovery is a frontend demo flow. Ask your workspace owner for help.')}>Forgot password?</button></div>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="auth-submit" type="submit">{isRegister ? 'Create account' : 'Sign in'}<ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch">{isRegister ? 'Already part of the team?' : 'New to TaskSphere?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p>
      <p className="demo-caption">DEMO MODE · Any valid email and an 8-character password will work.</p>
    </div><footer className="auth-footer"><span>Terms</span><span>Privacy</span><span>© TaskSphere 2025</span></footer></section>
  </main>
}
