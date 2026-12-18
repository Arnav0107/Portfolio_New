import { SKILL_GROUPS } from '../data/skills';

interface SkillsPanelProps {
  compact?: boolean;
}

export function SkillsPanel({ compact = false }: SkillsPanelProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? '14px' : '18px',
        color: '#F5EFE6',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      {SKILL_GROUPS.map((group) => (
        <div
          key={group.name}
          style={{
            background: 'rgba(255, 240, 220, 0.05)',
            border: '1px solid rgba(255, 224, 184, 0.12)',
            borderRadius: '12px',
            padding: compact ? '12px 14px' : '14px 16px',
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
            {group.name}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: compact ? '1fr' : 'repeat(auto-fill, minmax(190px, 1fr))',
              gap: '10px',
            }}
          >
            {group.items.map((skill) => (
              <div
                key={skill.name}
                style={{
                  background: 'rgba(20, 18, 16, 0.55)',
                  border: '1px solid rgba(255, 224, 184, 0.1)',
                  borderRadius: '9px',
                  padding: '8px 10px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '13px',
                    fontWeight: 600,
                    marginBottom: '6px',
                  }}
                >
                  <span>{skill.name}</span>
                  <span style={{ fontSize: '11px', color: '#C8BCAE' }}>{skill.level}%</span>
                </div>
                <div
                  style={{
                    height: '6px',
                    borderRadius: '999px',
                    background: 'rgba(255, 240, 220, 0.1)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${skill.level}%`,
                      height: '100%',
                      borderRadius: '999px',
                      background: 'linear-gradient(90deg, #D99254 0%, #FFB86B 100%)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
