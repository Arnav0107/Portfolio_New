import { useEffect, useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { CERTIFICATES } from '../data/certificates';
import { OPEN_SOURCE_CONTRIBS, type OpenSourceStatus } from '../data/openSource';
import { PROFILE } from '../data/profile';
import { PROJECTS } from '../data/projects';
import { viewStore } from '../view/viewStore';

function useCountUp(target: number, durationMs = 700): number {
  const [val, setVal] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVal(target);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const ease = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(target * ease));
      if (t < 1) {
        raf = window.requestAnimationFrame(tick);
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return val;
}

const PARTICIPATION_EVENTS = [
  'SIH 2026',
  'CodeForge 2026',
  'HH Goa 2026',
  'Vikasit Nagpur',
  'IDBI Innovate 2026',
  "Technex '25 (IIT BHU)",
  'Hack2Skill Ideathon',
];

const OSS_STATUS_STYLES: Record<OpenSourceStatus, { bg: string; fg: string }> = {
  merged: { bg: 'rgba(63, 185, 80, 0.22)', fg: '#7CE38B' },
  'in progress': { bg: 'rgba(255, 184, 107, 0.18)', fg: '#FFD28E' },
  investigating: { bg: 'rgba(88, 166, 255, 0.18)', fg: '#8CC4FF' },
  'issue filed': { bg: 'rgba(188, 140, 255, 0.18)', fg: '#D2A8FF' },
  forked: { bg: 'rgba(139, 148, 158, 0.22)', fg: '#C9D1D9' },
};

export function AchievementsPage() {
  const rank17 = useCountUp(17, 650);
  const rank11 = useCountUp(11, 650);
  const teams400 = useCountUp(400, 750);
  const rank19 = useCountUp(19, 650);

  const rankResults = ACHIEVEMENTS.filter((a) => a.kind === 'rank');
  const leadershipItems = ACHIEVEMENTS.filter(
    (a) => a.kind === 'leadership' || a.kind === 'in-progress'
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Achievements & Honors"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 48,
        background: 'rgba(16, 14, 12, 0.84)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        color: '#F5EFE6',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        overflowY: 'auto',
        padding: '28px 20px 56px',
        animation: 'achFadeIn 0.28s ease-out',
      }}
    >
      <style>{`
        @keyframes achFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>

      <div style={{ maxWidth: '1040px', margin: '0 auto', display: 'grid', gap: '24px' }}>
        {/* Header bar */}
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            flexWrap: 'wrap',
            paddingBottom: '14px',
            borderBottom: '1px solid rgba(255, 224, 184, 0.16)',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: '#FFB86B',
              }}
            >
              {PROFILE.name} · Honors &amp; Milestones
            </div>
            <h1 style={{ margin: '4px 0 0', fontSize: '28px', fontWeight: 800 }}>
              Achievements &amp; Track Record
            </h1>
          </div>

          <button
            type="button"
            onClick={() => viewStore.closeAchievementsPage()}
            style={{
              background: 'rgba(255, 240, 220, 0.1)',
              border: '1px solid rgba(255, 224, 184, 0.24)',
              color: '#F5EFE6',
              borderRadius: '10px',
              padding: '9px 16px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Back to Medals (Esc)
          </button>
        </header>

        {/* (a) Headline stats strip with count-up numerals */}
        <section
          aria-label="Headline stats"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
          }}
        >
          <div
            style={{
              padding: '18px 20px',
              borderRadius: '14px',
              background: 'rgba(255, 184, 107, 0.1)',
              border: '1px solid rgba(255, 184, 107, 0.26)',
            }}
          >
            <div style={{ fontSize: '34px', fontWeight: 800, color: '#FFB86B' }}>
              {rank17}th
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '4px' }}>
              Worldwide · Cleanverse RWA
            </div>
            <div style={{ fontSize: '12.5px', color: '#D6CEC2', marginTop: '3px' }}>
              Trusted Assets Hackathon with ReBind
            </div>
          </div>

          <div
            style={{
              padding: '18px 20px',
              borderRadius: '14px',
              background: 'rgba(255, 184, 107, 0.1)',
              border: '1px solid rgba(255, 184, 107, 0.26)',
            }}
          >
            <div style={{ fontSize: '34px', fontWeight: 800, color: '#FFB86B' }}>
              {rank11}th <span style={{ fontSize: '16px', fontWeight: 600 }}>of {teams400}+ teams</span>
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '4px' }}>
              National Buildathon 2026
            </div>
            <div style={{ fontSize: '12.5px', color: '#D6CEC2', marginTop: '3px' }}>
              Idea Submission · Team DevGems
            </div>
          </div>

          <div
            style={{
              padding: '18px 20px',
              borderRadius: '14px',
              background: 'rgba(255, 184, 107, 0.1)',
              border: '1px solid rgba(255, 184, 107, 0.26)',
            }}
          >
            <div style={{ fontSize: '34px', fontWeight: 800, color: '#FFB86B' }}>
              {rank19}th
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, marginTop: '4px' }}>
              National Buildathon 2026
            </div>
            <div style={{ fontSize: '12.5px', color: '#D6CEC2', marginTop: '3px' }}>
              Development Submission · Team DevGems
            </div>
          </div>
        </section>

        {/* (b) Result cards from achievements.ts */}
        <section aria-label="Competition results">
          <h2 style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: 700 }}>
            Competition Results
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '14px' }}>
            {rankResults.map((item) => {
              const linkedProject = item.projectId
                ? PROJECTS.find((p) => p.id === item.projectId)
                : null;
              const isBuildathon = item.id === 'national-buildathon-2026';

              return (
                <div
                  key={item.id}
                  style={{
                    padding: '18px 20px',
                    borderRadius: '14px',
                    background: 'rgba(34, 29, 26, 0.84)',
                    border: '1px solid rgba(255, 224, 184, 0.16)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>{item.title}</div>
                  <div style={{ fontSize: '13px', color: '#FFB86B', fontWeight: 600 }}>
                    {item.org}
                    {item.date ? ` • ${item.date}` : ''}
                  </div>
                  <p style={{ margin: 0, fontSize: '13.5px', color: '#D6CEC2', lineHeight: 1.5 }}>
                    {item.description}
                  </p>
                  <div style={{ marginTop: 'auto', paddingTop: '8px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {linkedProject && (
                      <button
                        type="button"
                        onClick={() => viewStore.openProjectFromOverlay(linkedProject.id)}
                        style={{
                          padding: '7px 13px',
                          borderRadius: '8px',
                          border: '1px solid rgba(255, 184, 107, 0.35)',
                          background: 'rgba(255, 184, 107, 0.16)',
                          color: '#FFD9A0',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Open {linkedProject.title} Card →
                      </button>
                    )}
                    {isBuildathon && (
                      <button
                        type="button"
                        onClick={() =>
                          viewStore.openCertificateFromOverlay('national-buildathon-2026')
                        }
                        style={{
                          padding: '7px 13px',
                          borderRadius: '8px',
                          border: '1px solid rgba(255, 224, 184, 0.2)',
                          background: 'rgba(255, 240, 220, 0.08)',
                          color: '#F5EFE6',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Open Certificate Preview →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* (c) Participation chips */}
        <section aria-label="Hackathon participation">
          <h2 style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: 700 }}>
            Selected &amp; Participated
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '9px' }}>
            {PARTICIPATION_EVENTS.map((ev) => (
              <span
                key={ev}
                style={{
                  padding: '7px 14px',
                  borderRadius: '999px',
                  background: 'rgba(255, 240, 220, 0.08)',
                  border: '1px solid rgba(255, 224, 184, 0.16)',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  color: '#F3E7D4',
                }}
              >
                {ev}
              </span>
            ))}
          </div>
        </section>

        {/* (d) Open-source highlight */}
        <section aria-label="Open source highlights">
          <h2 style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: 700 }}>
            Open Source
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {OPEN_SOURCE_CONTRIBS.map((item) => {
              const st = OSS_STATUS_STYLES[item.status];
              return (
                <div
                  key={item.id}
                  style={{
                    padding: '14px 16px',
                    borderRadius: '12px',
                    background: 'rgba(34, 29, 26, 0.78)',
                    border: '1px solid rgba(255, 224, 184, 0.14)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#FFB86B' }}>
                      {item.repo}
                    </span>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: st.bg,
                        color: st.fg,
                        textTransform: 'capitalize',
                      }}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 700 }}>{item.title}</div>
                  <div style={{ fontSize: '12.5px', color: '#D6CEC2', lineHeight: 1.45 }}>
                    {item.summary}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* (e) Leadership */}
        <section aria-label="Leadership and community">
          <h2 style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: 700 }}>
            Leadership &amp; Community
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {leadershipItems.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: '15px 17px',
                  borderRadius: '12px',
                  background: 'rgba(34, 29, 26, 0.78)',
                  border: '1px solid rgba(255, 224, 184, 0.14)',
                }}
              >
                <div style={{ fontSize: '15px', fontWeight: 700 }}>{item.title}</div>
                <div style={{ fontSize: '12.5px', color: '#FFB86B', margin: '4px 0 6px' }}>
                  {item.org}
                </div>
                <div style={{ fontSize: '13px', color: '#D6CEC2', lineHeight: 1.5 }}>
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* (f) Certificates strip */}
        <section aria-label="Certificates">
          <h2 style={{ margin: '0 0 12px', fontSize: '18px', fontWeight: 700 }}>
            Certificates
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {CERTIFICATES.map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => viewStore.openCertificateFromOverlay(cert.id)}
                style={{
                  textAlign: 'left',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  background: 'rgba(34, 29, 26, 0.84)',
                  border: '1px solid rgba(255, 224, 184, 0.16)',
                  color: '#F5EFE6',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '5px',
                }}
              >
                <div style={{ fontSize: '14.5px', fontWeight: 700 }}>{cert.title}</div>
                <div style={{ fontSize: '12.5px', color: '#C8BCAE' }}>
                  {cert.issuer}
                  {cert.date ? ` • ${cert.date}` : ''}
                </div>
                {cert.details && (
                  <div style={{ fontSize: '12px', color: '#E2D8C9' }}>{cert.details}</div>
                )}
                {cert.verifyUrl && (
                  <span
                    style={{
                      alignSelf: 'flex-start',
                      marginTop: '4px',
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: 'rgba(63, 185, 80, 0.18)',
                      color: '#7CE38B',
                    }}
                  >
                    Verified on Unstop
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
