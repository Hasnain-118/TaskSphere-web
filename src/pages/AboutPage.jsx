import { lazy, Suspense } from 'react'
import { ArrowRight, Bell, CheckCircle2, FolderKanban, Layers3, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/common/UI'

const TaskSphereModel = lazy(() => import('../components/about/TaskSphereModel'))

const features = [
  { icon: CheckCircle2, title: 'Tasks with momentum', copy: 'Keep ownership, priority, status, and due dates clear from the first step to done.' },
  { icon: FolderKanban, title: 'Projects in context', copy: 'See progress, people, and the next important milestone together.' },
  { icon: Layers3, title: 'Workspaces that fit', copy: 'Give each team a shared home without losing sight of the work.' },
  { icon: Bell, title: 'Updates that matter', copy: 'Bring comments, deadlines, and changes into one thoughtful inbox.' },
]

export default function AboutPage() {
  return <div className="page-enter about-page">
    <PageHeader eyebrow="A LITTLE ABOUT THE PRODUCT" title="Meet TaskSphere." description="A calm, connected home for the work you want to move forward." />

    <section className="surface about-hero">
      <div className="about-hero-copy">
        <span className="about-kicker"><Sparkles size={14} /> Less noise, more progress</span>
        <h2>Make room for <em>good work.</em></h2>
        <p>TaskSphere brings projects, tasks, people, and the small details that keep a team moving into one clear workspace. It is designed to feel simple to start and steady as the work grows.</p>
        <Link className="button" to="/app">Explore your workspace <ArrowRight size={15} /></Link>
      </div>
      <Suspense fallback={<div className="about-model about-model-fallback">TaskSphere</div>}>
        <TaskSphereModel />
      </Suspense>
      <span className="about-hero-orbit about-orbit-one" />
      <span className="about-hero-orbit about-orbit-two" />
    </section>

    <section className="about-section">
      <div className="about-section-heading">
        <div><p className="eyebrow">BUILT AROUND YOUR FLOW</p><h2>Everything has a place.</h2></div>
        <p>Useful structure, with enough breathing room to make it your own.</p>
      </div>
      <div className="about-feature-grid">
        {features.map(({ icon: Icon, title, copy }, index) => <article className="surface about-feature" key={title} style={{ '--feature-index': index }}>
          <span className="about-feature-icon"><Icon size={19} strokeWidth={1.7} /></span>
          <h3>{title}</h3>
          <p>{copy}</p>
        </article>)}
      </div>
    </section>

    <section className="surface about-foundation">
      <span className="about-foundation-icon"><ShieldCheck size={19} /></span>
      <div><p className="eyebrow">PRACTICAL BY DESIGN</p><h2>Ready to grow beyond the demo.</h2><p>The app keeps its sample workspace in your browser by default. When you are ready, set <code>VITE_API_BASE_URL</code> to connect a JSON API that reads and saves the TaskSphere workspace state.</p></div>
      <span className="about-foundation-tag">React · Vite · API-ready</span>
    </section>

    <blockquote className="about-quote">
      <span className="about-quote-mark">“</span>
      <p>and so, time will do what it always does—heal.</p>
      <span className="about-quote-rule" />
    </blockquote>
  </div>
}
