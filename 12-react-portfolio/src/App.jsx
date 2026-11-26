import { useState } from "react";
import { profile, skills, projects } from "./data.js";

const navigation = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Work", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <nav className="navbar page-width" aria-label="Main navigation">
        <a href="#home" className="logo" aria-label={`${profile.name}, home`}>
          {profile.name}
          <span className="logo-mark" aria-hidden="true">.</span>
        </a>
        <button
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="primary-navigation"
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
        <ul id="primary-navigation" className={open ? "nav-links open" : "nav-links"}>
          {navigation.map((item, index) => (
            <li key={item.href}>
              <a href={item.href} onClick={() => setOpen(false)}>
                <span className="nav-index">0{index + 1}</span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

function Hero() {
  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <section id="home" className="hero page-width">
      <div className="hero-copy">
        <p className="eyebrow"><span className="status-dot" /> Computer science student</p>
        <h1>
          I build useful
          <span>things for the</span>
          <em>web.</em>
        </h1>
        <p className="hero-intro">{profile.tagline}</p>
        <div className="hero-actions">
          <a className="button button-dark" href="#projects">Explore my work <span aria-hidden="true">↘</span></a>
          <a className="text-link" href="#about">A little about me <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <aside className="hero-note" aria-label="Introduction">
        <div className="monogram" aria-hidden="true">
          <span>{initials}</span>
          <i className="monogram-orbit orbit-one" />
          <i className="monogram-orbit orbit-two" />
        </div>
        <div className="hero-note-copy">
          <span className="eyebrow">Currently</span>
          <p>{profile.role}</p>
          <span className="note-rule" />
          <span className="note-caption">Learning by building.</span>
        </div>
      </aside>
      <a className="scroll-cue" href="#about"><span /> Scroll to explore</a>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="section about-section">
      <div className="page-width section-grid">
        <div className="section-heading">
          <span className="section-number">01 / THE PERSON</span>
          <h2>More than<br /><em>just code.</em></h2>
        </div>
        <div className="about-copy">
          <p className="lead">{profile.about}</p>
          <p className="small-note">These projects are where I explore my tools, try ideas, and learn by making.</p>
        </div>
      </div>
    </section>
  );
}

function Skills() {
  return (
    <section id="skills" className="section skills-section">
      <div className="page-width">
        <div className="section-topline">
          <span className="section-number">02 / THE TOOLKIT</span>
          <h2>Things I work with</h2>
          <p>A practical mix of tools for turning good ideas into thoughtful experiences.</p>
        </div>
        <div className="skills-list">
          {skills.map((skill, index) => (
            <div className="skill-row" key={skill.name}>
              <span className="skill-index">0{index + 1}</span>
              <span className="skill-name">{skill.name}</span>
              <div
                className="skill-track"
                role="meter"
                aria-label={`${skill.name} proficiency`}
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={skill.level}
              >
                <span style={{ width: `${skill.level}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section id="projects" className="section projects-section">
      <div className="page-width">
        <div className="projects-heading">
          <div>
            <span className="section-number">03 / SELECTED WORK</span>
            <h2>Made with purpose.</h2>
          </div>
          <p>A few things built to solve real problems and make everyday tasks easier.</p>
        </div>
        <div className="project-list">
          {projects.map((project, index) => (
            <article className="project-card" key={project.title}>
              <span className="project-number">0{index + 1}</span>
              <div className="project-content">
                <h3>{project.title}</h3>
                <p>{project.text}</p>
              </div>
              <span className="project-tech">{project.tech}</span>
              <span className="project-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [form, setForm] = useState({ name: "", message: "" });
  const [status, setStatus] = useState("");

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      setStatus("Please add your name and a message.");
      return;
    }

    const subject = encodeURIComponent(`Portfolio message from ${form.name}`);
    const body = encodeURIComponent(form.message);
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
    setStatus("Your email app is opening with your message.");
  };

  return (
    <section id="contact" className="section contact-section">
      <div className="page-width contact-grid">
        <div className="contact-intro">
          <span className="section-number">04 / SAY HELLO</span>
          <h2>Have something<br /><em>in mind?</em></h2>
          <p>Have a project in mind? Send me a note and tell me a little about it.</p>
          <a className="email-link" href={`mailto:${profile.email}`}>{profile.email} <span aria-hidden="true">↗</span></a>
          <div className="social-links">
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <label htmlFor="contact-name">Your name</label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="How should I address you?"
            value={form.name}
            onChange={handleChange}
          />
          <label htmlFor="contact-message">A little about your project</label>
          <textarea
            id="contact-message"
            name="message"
            rows="4"
            placeholder="What are you working on?"
            value={form.message}
            onChange={handleChange}
          />
          <button className="button button-dark" type="submit">Send a note <span aria-hidden="true">↗</span></button>
          <p className="status" role="status" aria-live="polite">{status}</p>
        </form>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <footer className="site-footer">
        <div className="page-width footer-inner">
          <a href="#home" className="logo">{profile.name}<span className="logo-mark">.</span></a>
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <a href="#home" className="back-top">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}
