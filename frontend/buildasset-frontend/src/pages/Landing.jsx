import { Link } from 'react-router-dom'

export default function Landing() {
  return <main className="landing-page">
    <div className="landing-grid" aria-hidden="true" />
    <div className="landing-orbit landing-orbit-one" aria-hidden="true" />
    <div className="landing-orbit landing-orbit-two" aria-hidden="true" />
    <div className="landing-glow landing-glow-one" aria-hidden="true" />
    <div className="landing-glow landing-glow-two" aria-hidden="true" />
    <section className="landing-content">
      <h1>Build<span>Asset</span></h1>
      <div className="landing-actions">
        <Link className="landing-login" to="/login">Login</Link>
        <Link className="landing-signup" to="/signup">Sign up</Link>
      </div>
    </section>
  </main>
}
