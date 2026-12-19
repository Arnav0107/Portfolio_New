import { useState } from 'react';
import { SkillsPanel } from '../components/SkillsPanel';
import { ACHIEVEMENTS } from '../data/achievements';
import { CERTIFICATES, type CertificateItem } from '../data/certificates';
import { OPEN_SOURCE_CONTRIBS, type OpenSourceStatus } from '../data/openSource';
import { PROFILE } from '../data/profile';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/projects';
import { viewStore } from '../view/viewStore';

export type FinderSection =
  | 'projects'
  | 'open-source'
  | 'certificates'
  | 'achievements'
  | 'skills'
  | 'resume';

type ProjectFilter = 'featured' | ProjectCategory;

interface FinderWindowProps {
  initialSection: FinderSection;
  onOpenProjectDetail: (project: ProjectItem) => void;
  onOpenProjectById: (projectId: string) => void;
  onOpenCertificatePreview: (cert: CertificateItem) => void;
}

const SIDEBAR_ITEMS: Array<{ id: FinderSection; label: string; glyph: string }> = [
  { id: 'projects', label: 'Projects', glyph: '🚀' },
  { id: 'open-source', label: 'Open Source', glyph: '🌍' },
  { id: 'certificates', label: 'Certificates', glyph: '📜' },
  { id: 'achievements', label: 'Achievements', glyph: '🏆' },
  { id: 'skills', label: 'Skills', glyph: '⚡' },
  { id: 'resume', label: 'Resume.pdf', glyph: '📄' },
];

const PROJECT_TABS: Array<{ id: ProjectFilter; label: string }> = [
  { id: 'featured', label: 'Featured' },
  { id: 'web3', label: 'Web3' },
  { id: 'ai-fullstack', label: 'AI & Full-stack' },
  { id: 'other', label: 'Other builds' },
];

const OSS_STATUS_STYLES: Record<OpenSourceStatus, { bg: string; fg: string }> = {
  merged: { bg: 'rgba(63, 185, 80, 0.2)', fg: '#7CE38B' },
  'in progress': { bg: 'rgba(255, 184, 107, 0.18)', fg: '#FFD28E' },
  investigating: { bg: 'rgba(88, 166, 255, 0.18)', fg: '#8CC4FF' },
  'issue filed': { bg: 'rgba(188, 140, 255, 0.18)', fg: '#D2A8FF' },
  forked: { bg: 'rgba(139, 148, 158, 0.22)', fg: '#C9D1D9' },
};

function CertificateGraphicCard({
  cert,
  height,
}: {
  cert: CertificateItem;
  height: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (cert.image && !imgFailed) {
    return (
      <img
        src={cert.image}
        alt={cert.title}
        onError={() => setImgFailed(true)}
        style={{
          width: '100%',
          height: `${height}px`,
          objectFit: 'cover',
          borderRadius: '8px',
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: `${height}px`,
        borderRadius: '9px',
        background:
          'linear-gradient(135deg, rgba(64, 48, 34, 0.95) 0%, rgba(30, 26, 24, 0.96) 65%, rgba(46, 36, 28, 0.95) 100%)',
        border: '1px solid rgba(255, 200, 128, 0.28)',
        padding: '14px 16px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <span
          style={{
            fontSize: '10.5px',
            fontWeight: 700,
            letterSpacing: '0.07em',
            textTransform: 'uppercase',
            color: '#FFB86B',
          }}
        >
          {cert.issuer}
        </span>
        <span style={{ fontSize: '15px' }}>🏅</span>
      </div>
      <div>
        <div style={{ fontSize: '15px', fontWeight: 700, color: '#F7F1E8', lineHeight: 1.25 }}>
          {cert.title}
        </div>
        <div style={{ fontSize: '11.5px', color: '#C8BCAE', marginTop: '4px' }}>
          Awarded to {cert.recipientName}
        </div>
      </div>
    </div>
  );
}

export function OpenSourceList() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {OPEN_SOURCE_CONTRIBS.map((item) => {
        const st = OSS_STATUS_STYLES[item.status];
        return (
          <div
            key={item.id}
            style={{
              padding: '14px 16px',
              borderRadius: '12px',
              background: 'rgba(255, 240, 220, 0.05)',
              border: '1px solid rgba(255, 224, 184, 0.13)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#FFB86B' }}>
                {item.repo}
                {item.program ? ` · ${item.program}` : ''}
              </div>
              <span
                style={{
                  fontSize: '11.5px',
                  fontWeight: 700,
                  padding: '2px 9px',
                  borderRadius: '999px',
                  background: st.bg,
                  color: st.fg,
                  textTransform: 'capitalize',
                }}
              >
                {item.status}
              </span>
            </div>

            <div style={{ fontSize: '15px', fontWeight: 700, color: '#F5EFE6' }}>
              {item.title}
            </div>

            <div style={{ fontSize: '13.5px', color: '#D6CEC2', lineHeight: 1.45 }}>
              {item.summary}
            </div>

            {item.url && (
              <div style={{ marginTop: '4px' }}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-block',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#8CC4FF',
                    textDecoration: 'none',
                  }}
                >
                  Open on GitHub ↗
                </a>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function AboutMeApp() {
  return (
    <div
      style={{
        padding: '22px 26px',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        color: '#F2ECE1',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
      }}
    >
      <div style={{ borderBottom: '1px solid rgba(255, 224, 184, 0.14)', paddingBottom: '14px' }}>
        <div style={{ fontSize: '12px', color: '#FFB86B', marginBottom: '4px' }}>
          ~/portfolio/About Me.txt
        </div>
        <h2 style={{ margin: '0 0 4px', fontSize: '21px', fontFamily: 'system-ui, sans-serif' }}>
          {PROFILE.name}
        </h2>
        <div style={{ fontSize: '13.5px', color: '#D8CBB8', fontFamily: 'system-ui, sans-serif' }}>
          {PROFILE.headline} · {PROFILE.location}
        </div>
      </div>

      <p
        style={{
          margin: 0,
          fontSize: '14.5px',
          lineHeight: 1.65,
          color: '#EAE2D5',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {PROFILE.bio}
      </p>

      <div
        style={{
          padding: '14px 16px',
          borderRadius: '11px',
          background: 'rgba(255, 240, 220, 0.05)',
          border: '1px solid rgba(255, 224, 184, 0.12)',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: '#FFB86B',
            marginBottom: '10px',
          }}
        >
          Right now
        </div>
        <div style={{ display: 'grid', gap: '8px', fontSize: '14px' }}>
          {PROFILE.now.map((entry) => (
            <div key={entry.label} style={{ lineHeight: 1.45 }}>
              <strong style={{ color: '#FFE0B8' }}>{entry.label}:</strong>{' '}
              <span style={{ color: '#E2D8C9' }}>{entry.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ fontSize: '13px', color: '#9BD69B', fontFamily: 'system-ui, sans-serif' }}>
        Status: {PROFILE.status}
      </div>
    </div>
  );
}

export function FinderApp({
  initialSection,
  onOpenProjectDetail,
  onOpenProjectById,
  onOpenCertificatePreview,
}: FinderWindowProps) {
  const [section, setSection] = useState<FinderSection>(initialSection);
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('featured');

  const filteredProjects =
    projectFilter === 'featured'
      ? PROJECTS.filter((p) => p.featured)
      : PROJECTS.filter((p) => p.category === projectFilter).sort(
          (a, b) => Number(b.featured) - Number(a.featured)
        );

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      {/* Finder Sidebar */}
      <div
        style={{
          width: '205px',
          padding: '16px 12px',
          background: 'rgba(18, 16, 14, 0.55)',
          borderRight: '1px solid rgba(255, 224, 184, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            fontSize: '12px',
            fontWeight: 700,
            color: '#A99C8E',
            padding: '4px 10px 8px',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}
        >
          Favorites
        </div>
        {SIDEBAR_ITEMS.map((item) => {
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                borderRadius: '9px',
                border: 'none',
                background: active ? 'rgba(255, 184, 107, 0.2)' : 'transparent',
                color: active ? '#FFD9A0' : '#E5DDD0',
                fontSize: '15px',
                fontWeight: active ? 600 : 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span>{item.glyph}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, padding: '20px 24px', overflow: 'auto', fontSize: '14.5px' }}>
        {section === 'projects' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
                marginBottom: '16px',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>
                Projects ({filteredProjects.length})
              </h2>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {PROJECT_TABS.map((tab) => {
                  const active = projectFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setProjectFilter(tab.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: active
                          ? '1px solid rgba(255, 184, 107, 0.45)'
                          : '1px solid rgba(255, 224, 184, 0.14)',
                        background: active ? 'rgba(255, 184, 107, 0.2)' : 'rgba(255, 240, 220, 0.05)',
                        color: active ? '#FFD9A0' : '#E5DDD0',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(245px, 1fr))',
                gap: '14px',
              }}
            >
              {filteredProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onOpenProjectDetail(proj)}
                  style={{
                    textAlign: 'left',
                    padding: '14px',
                    borderRadius: '12px',
                    background: 'rgba(255, 240, 220, 0.06)',
                    border: '1px solid rgba(255, 224, 184, 0.14)',
                    color: '#F5EFE6',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '7px',
                  }}
                >
                  {proj.images[0] && (
                    <img
                      src={proj.images[0]}
                      alt={proj.title}
                      style={{
                        width: '100%',
                        height: '116px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        marginBottom: '4px',
                      }}
                    />
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '15.5px', fontWeight: 700 }}>{proj.title}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                      {proj.links.live && (
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '999px',
                            background: 'rgba(63, 185, 80, 0.2)',
                            color: '#7CE38B',
                          }}
                        >
                          Live
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: '11px',
                          padding: '2px 7px',
                          borderRadius: '999px',
                          background: 'rgba(255, 240, 220, 0.1)',
                          color: '#E6DAC9',
                        }}
                      >
                        {proj.status}
                      </span>
                    </div>
                  </div>
                  {proj.rank && (
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#FFB86B' }}>
                      {proj.rank}
                    </div>
                  )}
                  <div style={{ fontSize: '13.5px', color: '#C8BCAE', lineHeight: 1.4 }}>
                    {proj.oneLiner}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: 'auto', paddingTop: '4px' }}>
                    {proj.stack.slice(0, 5).map((tech) => (
                      <span
                        key={tech}
                        style={{
                          fontSize: '11.5px',
                          padding: '2px 7px',
                          borderRadius: '6px',
                          background: 'rgba(255, 184, 107, 0.14)',
                          color: '#FFD9A0',
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {section === 'open-source' && (
          <div>
            <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 700 }}>
              Open Source Contributions
            </h2>
            <OpenSourceList />
          </div>
        )}

        {section === 'certificates' && (
          <div>
            <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 700 }}>Certificates</h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '16px',
              }}
            >
              {CERTIFICATES.map((cert) => (
                <button
                  key={cert.id}
                  type="button"
                  onClick={() => onOpenCertificatePreview(cert)}
                  style={{
                    textAlign: 'left',
                    padding: '13px',
                    borderRadius: '12px',
                    background: 'rgba(255, 240, 220, 0.06)',
                    border: '1px solid rgba(255, 224, 184, 0.14)',
                    color: '#F5EFE6',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <CertificateGraphicCard cert={cert} height={116} />
                  <div>
                    <div style={{ fontSize: '15.5px', fontWeight: 700, marginBottom: '4px' }}>
                      {cert.title}
                    </div>
                    <div style={{ fontSize: '13px', color: '#C8BCAE' }}>
                      {cert.issuer}
                      {cert.date ? ` • ${cert.date}` : ''}
                    </div>
                    {cert.verifyUrl && (
                      <div
                        style={{
                          display: 'inline-block',
                          marginTop: '6px',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          background: 'rgba(63, 185, 80, 0.18)',
                          color: '#7CE38B',
                        }}
                      >
                        Verified on Unstop
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {section === 'achievements' && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '16px',
                flexWrap: 'wrap',
              }}
            >
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>
                Hackathons &amp; Achievements
              </h2>
              <button
                type="button"
                onClick={() => viewStore.openAchievementsPage()}
                style={{
                  padding: '7px 14px',
                  borderRadius: '9px',
                  border: '1px solid rgba(255, 184, 107, 0.4)',
                  background: 'rgba(255, 184, 107, 0.16)',
                  color: '#FFD9A0',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Open full page ↗
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {ACHIEVEMENTS.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    gap: '14px',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    background: 'rgba(255, 240, 220, 0.05)',
                    border: '1px solid rgba(255, 224, 184, 0.12)',
                  }}
                >
                  <div
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '50%',
                      background: '#FFB86B',
                      marginTop: '6px',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '15px', fontWeight: 700 }}>{item.title}</div>
                    <div style={{ fontSize: '13px', color: '#FFB86B', margin: '3px 0 6px' }}>
                      {item.org}
                      {item.date ? ` • ${item.date}` : ''}
                    </div>
                    <div style={{ fontSize: '13.5px', color: '#D6CEC2', lineHeight: 1.45 }}>
                      {item.description}
                    </div>
                    {item.projectId && (
                      <button
                        type="button"
                        onClick={() => onOpenProjectById(item.projectId!)}
                        style={{
                          marginTop: '9px',
                          padding: '6px 12px',
                          borderRadius: '8px',
                          border: '1px solid rgba(255, 184, 107, 0.35)',
                          background: 'rgba(255, 184, 107, 0.14)',
                          color: '#FFD9A0',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Open Project Card →
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'skills' && (
          <div>
            <h2 style={{ margin: '0 0 14px', fontSize: '20px', fontWeight: 700 }}>Skills</h2>
            <SkillsPanel />
          </div>
        )}

        {section === 'resume' && (
          <div
            style={{
              padding: '22px',
              borderRadius: '12px',
              background: 'rgba(255, 240, 220, 0.06)',
              border: '1px solid rgba(255, 224, 184, 0.14)',
            }}
          >
            <div style={{ fontSize: '20px', fontWeight: 700, marginBottom: '4px' }}>
              {PROFILE.name}
            </div>
            <div style={{ fontSize: '14px', color: '#FFB86B', marginBottom: '6px' }}>
              {PROFILE.headline}
            </div>
            <div style={{ fontSize: '13px', color: '#C8BCAE', marginBottom: '12px' }}>
              {PROFILE.location} · {PROFILE.status}
            </div>
            <p style={{ fontSize: '14px', color: '#D6CEC2', lineHeight: 1.55, marginBottom: '16px' }}>
              {PROFILE.bio}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              {PROFILE.socials.github && (
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    background: 'rgba(255, 240, 220, 0.12)',
                    color: '#F5EFE6',
                    fontWeight: 600,
                    fontSize: '13.5px',
                    textDecoration: 'none',
                  }}
                >
                  GitHub ↗
                </a>
              )}
              {PROFILE.socials.linkedin && (
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    background: 'rgba(255, 240, 220, 0.12)',
                    color: '#F5EFE6',
                    fontWeight: 600,
                    fontSize: '13.5px',
                    textDecoration: 'none',
                  }}
                >
                  LinkedIn ↗
                </a>
              )}
              {PROFILE.socials.x && (
                <a
                  href={PROFILE.socials.x}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    background: 'rgba(255, 240, 220, 0.12)',
                    color: '#F5EFE6',
                    fontWeight: 600,
                    fontSize: '13.5px',
                    textDecoration: 'none',
                  }}
                >
                  X ↗
                </a>
              )}
              {PROFILE.resumeUrl && (
                <a
                  href={PROFILE.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    background: '#FFB86B',
                    color: '#1F1B18',
                    fontWeight: 700,
                    fontSize: '13.5px',
                    textDecoration: 'none',
                  }}
                >
                  Download Resume
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProjectDetailApp({ project }: { project: ProjectItem }) {
  const [imgIdx, setImgIdx] = useState(0);
  const imgs = project.images;
  const hasAnyLinks = Boolean(
    project.links.github || project.links.live || project.links.demo || project.links.explorer
  );

  return (
    <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {imgs.length > 0 && (
        <div style={{ position: 'relative' }}>
          <img
            src={imgs[imgIdx]}
            alt={project.title}
            style={{ width: '100%', height: '210px', objectFit: 'cover', borderRadius: '10px' }}
          />
          {imgs.length > 1 && (
            <div
              style={{
                position: 'absolute',
                inset: '0 10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                pointerEvents: 'none',
              }}
            >
              <button
                type="button"
                onClick={() => setImgIdx((i) => (i - 1 + imgs.length) % imgs.length)}
                style={{
                  pointerEvents: 'auto',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  border: 'none',
                  background: 'rgba(20,18,16,0.75)',
                  color: '#F5EFE6',
                  cursor: 'pointer',
                }}
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setImgIdx((i) => (i + 1) % imgs.length)}
                style={{
                  pointerEvents: 'auto',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  border: 'none',
                  background: 'rgba(20,18,16,0.75)',
                  color: '#F5EFE6',
                  cursor: 'pointer',
                }}
              >
                ›
              </button>
            </div>
          )}
        </div>
      )}

      <div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 700,
              padding: '2px 9px',
              borderRadius: '999px',
              background: 'rgba(255, 184, 107, 0.16)',
              color: '#FFB86B',
            }}
          >
            {project.status}
          </span>
          {project.rank && (
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#FFD9A0' }}>
              {project.rank}
            </span>
          )}
          {project.event && (
            <span style={{ fontSize: '12.5px', color: '#C8BCAE' }}>{project.event}</span>
          )}
        </div>

        <h2 style={{ margin: '2px 0 6px', fontSize: '21px' }}>{project.title}</h2>
        {project.aliases && project.aliases.length > 0 && (
          <div style={{ fontSize: '12.5px', color: '#B8AA9B', marginBottom: '8px' }}>
            Also known as: {project.aliases.join(', ')}
          </div>
        )}
        <p style={{ margin: 0, fontSize: '14px', color: '#D6CEC2', lineHeight: 1.58 }}>
          {project.description}
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {project.stack.map((tech) => (
          <span
            key={tech}
            style={{
              fontSize: '12.5px',
              padding: '3px 9px',
              borderRadius: '999px',
              background: 'rgba(255, 184, 107, 0.16)',
              color: '#FFD9A0',
            }}
          >
            {tech}
          </span>
        ))}
      </div>

      {hasAnyLinks && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
          {project.links.github && (
            <a
              href={project.links.github}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'rgba(255, 240, 220, 0.12)',
                color: '#F5EFE6',
                fontSize: '13.5px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              GitHub ↗
            </a>
          )}
          {project.links.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                background: '#FFB86B',
                color: '#1F1B18',
                fontSize: '13.5px',
                fontWeight: 700,
                textDecoration: 'none',
              }}
            >
              Live ↗
            </a>
          )}
          {project.links.demo && (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'rgba(255, 240, 220, 0.12)',
                color: '#F5EFE6',
                fontSize: '13.5px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Demo ↗
            </a>
          )}
          {project.links.explorer && (
            <a
              href={project.links.explorer}
              target="_blank"
              rel="noreferrer"
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'rgba(125, 196, 228, 0.18)',
                color: '#8CC4FF',
                fontSize: '13.5px',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Sepolia Explorer ↗
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export function CertificatePreviewApp({ cert }: { cert: CertificateItem }) {
  const verifyHref = cert.verifyUrl || cert.url;

  return (
    <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <CertificateGraphicCard cert={cert} height={210} />
      <div>
        <h2 style={{ margin: '0 0 4px', fontSize: '19px' }}>{cert.title}</h2>
        <div style={{ fontSize: '13.5px', color: '#C8BCAE' }}>
          {cert.issuer}
          {cert.date ? ` • ${cert.date}` : ''}
        </div>
        {cert.details && (
          <div style={{ fontSize: '13.5px', color: '#E2D8C9', marginTop: '6px' }}>{cert.details}</div>
        )}
        {cert.verifyUrl && (
          <div
            style={{
              display: 'inline-block',
              marginTop: '8px',
              fontSize: '11.5px',
              fontWeight: 700,
              padding: '3px 9px',
              borderRadius: '999px',
              background: 'rgba(63, 185, 80, 0.18)',
              color: '#7CE38B',
            }}
          >
            Verified on Unstop
          </div>
        )}
      </div>
      {verifyHref && (
        <div>
          <a
            href={verifyHref}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-block',
              padding: '8px 14px',
              borderRadius: '8px',
              background: '#FFB86B',
              color: '#1F1B18',
              fontSize: '13.5px',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            Verify Credential ↗
          </a>
        </div>
      )}
    </div>
  );
}
