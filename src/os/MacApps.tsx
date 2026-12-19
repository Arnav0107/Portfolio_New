import { useState } from 'react';
import { SkillsPanel } from '../components/SkillsPanel';
import { ACHIEVEMENTS } from '../data/achievements';
import { CERTIFICATES, type CertificateItem } from '../data/certificates';
import { PROFILE } from '../data/profile';
import { PROJECTS, type ProjectItem } from '../data/projects';

export type FinderSection = 'projects' | 'certificates' | 'achievements' | 'skills' | 'resume';

interface FinderWindowProps {
  initialSection: FinderSection;
  onOpenProjectDetail: (project: ProjectItem) => void;
  onOpenCertificatePreview: (cert: CertificateItem) => void;
}

const SIDEBAR_ITEMS: Array<{ id: FinderSection; label: string; glyph: string }> = [
  { id: 'projects', label: 'Projects', glyph: '🚀' },
  { id: 'certificates', label: 'Certificates', glyph: '📜' },
  { id: 'achievements', label: 'Achievements', glyph: '🏆' },
  { id: 'skills', label: 'Skills', glyph: '⚡' },
  { id: 'resume', label: 'Resume.pdf', glyph: '📄' },
];

export function FinderApp({
  initialSection,
  onOpenProjectDetail,
  onOpenCertificatePreview,
}: FinderWindowProps) {
  const [section, setSection] = useState<FinderSection>(initialSection);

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
            <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 700 }}>Projects</h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '16px',
              }}
            >
              {PROJECTS.map((proj) => (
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
                  }}
                >
                  <img
                    src={proj.images[0]}
                    alt={proj.title}
                    style={{
                      width: '100%',
                      height: '122px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      marginBottom: '10px',
                    }}
                  />
                  <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '5px' }}>
                    {proj.title}
                  </div>
                  <div style={{ fontSize: '14px', color: '#C8BCAE', marginBottom: '10px', lineHeight: 1.4 }}>
                    {proj.oneLiner}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {proj.stack.map((tech) => (
                      <span
                        key={tech}
                        style={{
                          fontSize: '12.5px',
                          padding: '3px 8px',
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

        {section === 'certificates' && (
          <div>
            <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 700 }}>Certificates</h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
                gap: '16px',
              }}
            >
              {CERTIFICATES.map((cert) => (
                <button
                  key={cert.title}
                  type="button"
                  onClick={() => onOpenCertificatePreview(cert)}
                  style={{
                    textAlign: 'left',
                    padding: '14px',
                    borderRadius: '12px',
                    background: 'rgba(255, 240, 220, 0.06)',
                    border: '1px solid rgba(255, 224, 184, 0.14)',
                    color: '#F5EFE6',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={cert.image}
                    alt={cert.title}
                    style={{
                      width: '100%',
                      height: '116px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      marginBottom: '10px',
                    }}
                  />
                  <div style={{ fontSize: '16px', fontWeight: 700, marginBottom: '5px' }}>
                    {cert.title}
                  </div>
                  <div style={{ fontSize: '14px', color: '#C8BCAE' }}>
                    {cert.issuer} • {cert.date}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {section === 'achievements' && (
          <div>
            <h2 style={{ margin: '0 0 16px', fontSize: '17px', fontWeight: 700 }}>Achievements</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {ACHIEVEMENTS.map((item) => (
                <div
                  key={item.title}
                  style={{
                    display: 'flex',
                    gap: '14px',
                    padding: '12px 14px',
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
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 700 }}>{item.title}</div>
                    <div style={{ fontSize: '12px', color: '#FFB86B', margin: '3px 0 6px' }}>
                      {item.org} • {item.date}
                    </div>
                    <div style={{ fontSize: '13px', color: '#D6CEC2' }}>{item.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'skills' && (
          <div>
            <h2 style={{ margin: '0 0 14px', fontSize: '17px', fontWeight: 700 }}>Skills</h2>
            <SkillsPanel />
          </div>
        )}

        {section === 'resume' && (
          <div
            style={{
              padding: '20px',
              borderRadius: '12px',
              background: 'rgba(255, 240, 220, 0.06)',
              border: '1px solid rgba(255, 224, 184, 0.14)',
            }}
          >
            <div style={{ fontSize: '18px', fontWeight: 700, marginBottom: '4px' }}>
              {PROFILE.name} — Resume.pdf
            </div>
            <div style={{ fontSize: '13px', color: '#FFB86B', marginBottom: '12px' }}>
              {PROFILE.tagline}
            </div>
            <p style={{ fontSize: '13px', color: '#D6CEC2', lineHeight: 1.55, marginBottom: '16px' }}>
              {PROFILE.bio}
            </p>
            <a
              href={PROFILE.resumeUrl}
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'inline-block',
                padding: '8px 14px',
                borderRadius: '8px',
                background: '#FFB86B',
                color: '#1F1B18',
                fontWeight: 700,
                fontSize: '13px',
                textDecoration: 'none',
              }}
            >
              Download Resume
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProjectDetailApp({ project }: { project: ProjectItem }) {
  const [imgIdx, setImgIdx] = useState(0);
  const imgs = project.images;

  return (
    <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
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

      <div>
        <div style={{ fontSize: '12px', color: '#FFB86B', fontWeight: 700 }}>{project.year}</div>
        <h2 style={{ margin: '2px 0 8px', fontSize: '19px' }}>{project.title}</h2>
        <p style={{ margin: 0, fontSize: '13px', color: '#D6CEC2', lineHeight: 1.55 }}>
          {project.description}
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {project.stack.map((tech) => (
          <span
            key={tech}
            style={{
              fontSize: '12px',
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

      <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
        <a
          href={project.links.github}
          target="_blank"
          rel="noreferrer"
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            background: 'rgba(255, 240, 220, 0.12)',
            color: '#F5EFE6',
            fontSize: '13px',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          GitHub
        </a>
        <a
          href={project.links.live}
          target="_blank"
          rel="noreferrer"
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            background: '#FFB86B',
            color: '#1F1B18',
            fontSize: '13px',
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          Live Demo
        </a>
      </div>
    </div>
  );
}

export function CertificatePreviewApp({ cert }: { cert: CertificateItem }) {
  return (
    <div style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <img
        src={cert.image}
        alt={cert.title}
        style={{ width: '100%', height: '240px', objectFit: 'cover', borderRadius: '10px' }}
      />
      <div>
        <h2 style={{ margin: '0 0 4px', fontSize: '18px' }}>{cert.title}</h2>
        <div style={{ fontSize: '13px', color: '#C8BCAE' }}>
          {cert.issuer} • {cert.date}
        </div>
      </div>
      <div>
        <a
          href={cert.url}
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-block',
            padding: '8px 14px',
            borderRadius: '8px',
            background: '#FFB86B',
            color: '#1F1B18',
            fontSize: '13px',
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          Verify Credential
        </a>
      </div>
    </div>
  );
}
