import { useEffect, useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { CERTIFICATES } from '../data/certificates';
import { OPEN_SOURCE_CONTRIBS, type OpenSourceStatus } from '../data/openSource';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { SITE } from '../data/site';
import { SKILL_GROUPS } from '../data/skills';
import './list.css';

interface ListPageProps {
  onEnterRoom: () => void;
}

const OSS_BADGE_STYLES: Record<OpenSourceStatus, React.CSSProperties> = {
  merged: { background: 'rgba(63, 185, 80, 0.2)', color: '#7CE38B' },
  'in progress': { background: 'rgba(255, 184, 107, 0.18)', color: '#FFD28E' },
  investigating: { background: 'rgba(88, 166, 255, 0.18)', color: '#8CC4FF' },
  'issue filed': { background: 'rgba(188, 140, 255, 0.18)', color: '#D2A8FF' },
  forked: { background: 'rgba(139, 148, 158, 0.22)', color: '#C9D1D9' },
};

export function ListPage({ onEnterRoom }: ListPageProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const splash = document.getElementById('initial-splash');
    if (splash) splash.remove();
    document.documentElement.classList.add('is-list-view');
    return () => {
      document.documentElement.classList.remove('is-list-view');
    };
  }, []);

  const featuredProjects = PROJECTS.filter((p) => p.featured);
  const moreProjects = PROJECTS.filter((p) => !p.featured);
  const emailDisplay = PROFILE.socials.email?.replace(/^mailto:/i, '');

  const handleCopyEmail = async () => {
    if (!emailDisplay) return;
    try {
      await navigator.clipboard.writeText(emailDisplay);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures.
    }
  };

  return (
    <div className="list-shell">
      <a href="#main-content" className="skip-link">
        {SITE.listPage.skipToContentLabel}
      </a>

      <div className="list-wrap">
        <div className="list-topbar">
          <nav className="list-section-nav" aria-label="Page sections">
            <a href="#about">{SITE.listPage.aboutHeading}</a>
            <a href="#projects">{SITE.listPage.featuredHeading}</a>
            <a href="#skills">{SITE.listPage.skillsHeading}</a>
            <a href="#achievements">{SITE.listPage.achievementsHeading}</a>
            <a href="#opensource">{SITE.listPage.openSourceHeading}</a>
            <a href="#certificates">{SITE.listPage.certificatesHeading}</a>
            <a href="#contact">{SITE.listPage.contactHeading}</a>
          </nav>

          <a
            href="/"
            className="enter-room-btn"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onEnterRoom();
              }
            }}
          >
            {SITE.listPage.enterRoomLabel}
          </a>
        </div>

        <header className="list-hero">
          <div className="list-hero-head">
            {PROFILE.photo && (
              <img src={PROFILE.photo} alt={PROFILE.name} className="list-avatar" />
            )}
            <div>
              <h1 style={{ margin: '0 0 4px', fontSize: 'clamp(26px, 4vw, 34px)', color: '#F8F2E8' }}>
                {PROFILE.name}
              </h1>
              <p style={{ margin: '0 0 4px', fontSize: '15px', color: '#FFB86B', fontWeight: 600 }}>
                {PROFILE.tagline}
              </p>
              <p style={{ margin: 0, fontSize: '13.5px', color: '#CFC5B8' }}>
                {PROFILE.headline} · {PROFILE.status}
              </p>
            </div>
          </div>

          <div className="list-socials no-print">
            {PROFILE.socials.github && (
              <a
                href={PROFILE.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                className="list-chip-link"
              >
                GitHub ↗
              </a>
            )}
            {PROFILE.socials.linkedin && (
              <a
                href={PROFILE.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="list-chip-link"
              >
                LinkedIn ↗
              </a>
            )}
            {PROFILE.socials.x && (
              <a
                href={PROFILE.socials.x}
                target="_blank"
                rel="noopener noreferrer"
                className="list-chip-link"
              >
                X ↗
              </a>
            )}
            {PROFILE.socials.email && (
              <a href={PROFILE.socials.email} className="list-chip-link">
                Email
              </a>
            )}
            {PROFILE.resumeUrl && (
              <a href={PROFILE.resumeUrl} download className="list-chip-link">
                Resume ↓
              </a>
            )}
          </div>
        </header>

        <main id="main-content">
          <section id="about" className="list-section" aria-labelledby="heading-about">
            <h2 id="heading-about">{SITE.listPage.aboutHeading}</h2>
            <p style={{ margin: '0 0 14px', color: '#EAE1D4' }}>{PROFILE.bio}</p>
            {PROFILE.now.length > 0 && (
              <div>
                <h3 style={{ margin: '0 0 8px', fontSize: '15px', color: '#FFD9A0' }}>
                  {SITE.listPage.nowHeading}
                </h3>
                <ul style={{ margin: 0, paddingLeft: '20px', color: '#D8CFC2' }}>
                  {PROFILE.now.map((item) => (
                    <li key={item.label} style={{ marginBottom: '4px' }}>
                      <strong>{item.label}:</strong> {item.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section id="projects" className="list-section" aria-labelledby="heading-projects">
            <h2 id="heading-projects">{SITE.listPage.featuredHeading}</h2>
            <div className="list-grid">
              {featuredProjects.map((project) => (
                <article key={project.id} className="list-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'flex-start' }}>
                    <h3 style={{ margin: 0, fontSize: '16.5px', color: '#F8F2E8' }}>{project.title}</h3>
                    <span className="list-tag">{project.status}</span>
                  </div>
                  {project.event && (
                    <div style={{ fontSize: '12px', color: '#FFB86B', fontWeight: 600 }}>
                      {project.event}
                      {project.rank ? ` · ${project.rank}` : ''}
                    </div>
                  )}
                  <p style={{ margin: 0, fontSize: '13.5px', color: '#DED4C6' }}>{project.oneLiner}</p>
                  <p style={{ margin: 0, fontSize: '12.5px', color: '#BFB5A8' }}>{project.description}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {project.stack.map((tech) => (
                      <span key={tech} className="list-tag">
                        {tech}
                      </span>
                    ))}
                  </div>
                  {(project.links.live || project.links.github || project.links.explorer) && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: 'auto', paddingTop: '6px' }}>
                      {project.links.live && (
                        <a
                          href={project.links.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="list-chip-link"
                        >
                          Live ↗
                        </a>
                      )}
                      {project.links.github && (
                        <a
                          href={project.links.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="list-chip-link"
                        >
                          GitHub ↗
                        </a>
                      )}
                      {project.links.explorer && (
                        <a
                          href={project.links.explorer}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="list-chip-link"
                        >
                          Explorer ↗
                        </a>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>

            {moreProjects.length > 0 && (
              <details style={{ marginTop: '18px' }}>
                <summary
                  style={{
                    cursor: 'pointer',
                    fontWeight: 700,
                    fontSize: '14.5px',
                    color: '#FFD9A0',
                    padding: '8px 0',
                  }}
                >
                  {SITE.listPage.moreProjectsLabel} ({moreProjects.length})
                </summary>
                <div className="list-grid" style={{ marginTop: '12px' }}>
                  {moreProjects.map((project) => (
                    <article key={project.id} className="list-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                        <h3 style={{ margin: 0, fontSize: '15.5px', color: '#F8F2E8' }}>{project.title}</h3>
                        <span className="list-tag">{project.status}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '13px', color: '#DED4C6' }}>{project.oneLiner}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {project.stack.map((tech) => (
                          <span key={tech} className="list-tag">
                            {tech}
                          </span>
                        ))}
                      </div>
                      {(project.links.live || project.links.github) && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: 'auto' }}>
                          {project.links.live && (
                            <a
                              href={project.links.live}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="list-chip-link"
                            >
                              Live ↗
                            </a>
                          )}
                          {project.links.github && (
                            <a
                              href={project.links.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="list-chip-link"
                            >
                              GitHub ↗
                            </a>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </details>
            )}
          </section>

          <section id="skills" className="list-section" aria-labelledby="heading-skills">
            <h2 id="heading-skills">{SITE.listPage.skillsHeading}</h2>
            <div className="list-grid">
              {SKILL_GROUPS.map((group) => (
                <div key={group.name} className="list-card">
                  <h3 style={{ margin: 0, fontSize: '15px', color: '#FFD9A0' }}>{group.name}</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {group.items.map((item) => (
                      <span
                        key={item.name}
                        className={item.learning ? 'list-tag list-tag-learning' : 'list-tag'}
                      >
                        {item.name}
                        {item.learning ? ` · ${SITE.listPage.learningBadge}` : ''}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="achievements" className="list-section" aria-labelledby="heading-achievements">
            <h2 id="heading-achievements">{SITE.listPage.achievementsHeading}</h2>
            <div className="list-stats-strip">
              <div className="list-stat-box">
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#FFB86B' }}>17th worldwide</div>
                <div style={{ fontSize: '13px', color: '#E2D9CC' }}>
                  Cleanverse &ldquo;Trusted Assets&rdquo; RWA Track (ReBind)
                </div>
              </div>
              <div className="list-stat-box">
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#FFB86B' }}>11th of 400+ teams</div>
                <div style={{ fontSize: '13px', color: '#E2D9CC' }}>
                  National Buildathon 2026 · Idea Submission
                </div>
              </div>
              <div className="list-stat-box">
                <div style={{ fontSize: '22px', fontWeight: 800, color: '#FFB86B' }}>19th rank</div>
                <div style={{ fontSize: '13px', color: '#E2D9CC' }}>
                  National Buildathon 2026 · Development Submission
                </div>
              </div>
            </div>

            <div className="list-grid">
              {ACHIEVEMENTS.map((item) => (
                <article key={item.id} className="list-card">
                  <h3 style={{ margin: 0, fontSize: '15.5px', color: '#F8F2E8' }}>{item.title}</h3>
                  <div style={{ fontSize: '12px', color: '#FFB86B', fontWeight: 600 }}>{item.org}</div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#DED4C6' }}>{item.description}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="opensource" className="list-section" aria-labelledby="heading-oss">
            <h2 id="heading-oss">{SITE.listPage.openSourceHeading}</h2>
            <div className="list-grid">
              {OPEN_SOURCE_CONTRIBS.map((item) => (
                <article key={item.id} className="list-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: '#D3C9BA', fontWeight: 600 }}>{item.repo}</span>
                    <span className="list-tag" style={OSS_BADGE_STYLES[item.status]}>
                      {item.status}
                    </span>
                  </div>
                  <h3 style={{ margin: 0, fontSize: '15px', color: '#F8F2E8' }}>{item.title}</h3>
                  <p style={{ margin: 0, fontSize: '13px', color: '#DED4C6' }}>{item.summary}</p>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="list-chip-link"
                      style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                    >
                      View on GitHub ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section id="certificates" className="list-section" aria-labelledby="heading-certs">
            <h2 id="heading-certs">{SITE.listPage.certificatesHeading}</h2>
            <div className="list-grid">
              {CERTIFICATES.map((cert) => (
                <article key={cert.id} className="list-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'flex-start' }}>
                    <h3 style={{ margin: 0, fontSize: '15px', color: '#F8F2E8' }}>{cert.title}</h3>
                    {cert.verifyUrl && (
                      <span className="list-tag list-tag-verified">{SITE.listPage.verifiedUnstopBadge}</span>
                    )}
                  </div>
                  <div style={{ fontSize: '12.5px', color: '#FFB86B' }}>{cert.issuer}</div>
                  {cert.details && (
                    <div style={{ fontSize: '12.5px', color: '#CFC5B8' }}>{cert.details}</div>
                  )}
                  <div style={{ fontSize: '12px', color: '#AEA496' }}>Recipient: {cert.recipientName}</div>
                  {cert.verifyUrl && (
                    <a
                      href={cert.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="list-chip-link"
                      style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                    >
                      Verify credential ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section id="contact" className="list-section" aria-labelledby="heading-contact">
            <h2 id="heading-contact">{SITE.listPage.contactHeading}</h2>
            <div className="list-card">
              <div style={{ fontSize: '14px', color: '#E5DDD0' }}>
                <strong>{PROFILE.name}</strong> · {PROFILE.education} · {PROFILE.location}
              </div>
              <div style={{ fontSize: '13.5px', color: '#D3C9BA' }}>{PROFILE.status}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '6px' }}>
                {emailDisplay && (
                  <button type="button" onClick={() => void handleCopyEmail()} className="list-chip-link">
                    {copied ? SITE.miniBar.copiedEmailLabel : `${SITE.miniBar.copyEmailLabel}: ${emailDisplay}`}
                  </button>
                )}
                {PROFILE.socials.linkedin && (
                  <a
                    href={PROFILE.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="list-chip-link"
                  >
                    LinkedIn ↗
                  </a>
                )}
                {PROFILE.socials.github && (
                  <a
                    href={PROFILE.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="list-chip-link"
                  >
                    GitHub ↗
                  </a>
                )}
                {PROFILE.socials.x && (
                  <a
                    href={PROFILE.socials.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="list-chip-link"
                  >
                    X ↗
                  </a>
                )}
              </div>
            </div>
          </section>
        </main>

        <footer style={{ marginTop: '44px', paddingTop: '18px', borderTop: '1px solid rgba(255, 224, 184, 0.12)', fontSize: '12.5px', color: '#9F9588' }}>
          {PROFILE.name} · {PROFILE.headline}
        </footer>
      </div>
    </div>
  );
}
