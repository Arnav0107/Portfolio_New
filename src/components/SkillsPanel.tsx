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
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            {group.items.map((skill) => (
              <div
                key={skill.name}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  background: 'rgba(20, 18, 16, 0.55)',
                  border: skill.learning
                    ? '1px solid rgba(125, 196, 228, 0.35)'
                    : '1px solid rgba(255, 224, 184, 0.12)',
                  borderRadius: '9px',
                  padding: '7px 11px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                }}
              >
                <span>{skill.name}</span>
                {skill.learning && (
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '999px',
                      background: 'rgba(125, 196, 228, 0.16)',
                      color: '#8AD0EE',
                    }}
                  >
                    Learning
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
