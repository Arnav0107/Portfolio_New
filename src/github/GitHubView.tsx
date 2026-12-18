import { useEffect, useState } from 'react';
import {
  fetchGitHubProfile,
  getFallbackGitHubProfile,
  type GitHubProfilePayload,
} from './githubApi';

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  GLSL: '#5686a5',
  Rust: '#dea584',
  Python: '#3572A5',
  HTML: '#e34c26',
  CSS: '#563d7c',
};

const HEAT_COLORS = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];

export function GitHubView() {
  const [data, setData] = useState<GitHubProfilePayload>(() => getFallbackGitHubProfile());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void fetchGitHubProfile().then((res) => {
      if (!cancelled) {
        setData(res);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const { user, repos, contributions, isCached, cacheReason } = data;
  const weeks: number[][] = [];
  for (let w = 0; w < contributions.length; w += 7) {
    weeks.push(contributions.slice(w, w + 7));
  }

  return (
    <div
      style={{
        width: 1120,
        height: 620,
        boxSizing: 'border-box',
        background: '#0d1117',
        color: '#e6edf3',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
        overflowY: 'auto',
        padding: '22px 28px',
        pointerEvents: 'auto',
        userSelect: 'none',
      }}
      onWheel={(e) => e.stopPropagation()}
    >
      {/* Top GitHub header bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 16,
          borderBottom: '1px solid #21262d',
          marginBottom: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: '#f0f6fc',
              color: '#0d1117',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: 15,
            }}
          >
            GH
          </div>
          <span style={{ fontSize: 17, fontWeight: 600 }}>github.com / {user.login}</span>
          {isCached && (
            <span
              title={
                cacheReason === 'fallback'
                  ? 'Showing snapshot fallback data'
                  : 'Serving 1h cached profile response'
              }
              style={{
                fontSize: 11,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'rgba(210, 153, 34, 0.16)',
                border: '1px solid rgba(210, 153, 34, 0.45)',
                color: '#e3b341',
                fontWeight: 600,
              }}
            >
              cached
            </span>
          )}
          {loading && (
            <span style={{ fontSize: 12, color: '#8b949e' }}>Syncing...</span>
          )}
        </div>

        <a
          href={user.html_url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            background: '#238636',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: 13,
            textDecoration: 'none',
            border: '1px solid rgba(240,246,252,0.1)',
          }}
        >
          Open on GitHub ↗
        </a>
      </div>

      {/* Main two-column GitHub profile layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '290px 1fr', gap: 26, alignItems: 'start' }}>
        {/* Left profile column */}
        <div
          style={{
            background: '#161b22',
            border: '1px solid #30363d',
            borderRadius: 12,
            padding: 18,
          }}
        >
          <img
            src={user.avatar_url}
            alt={user.name}
            style={{
              width: 116,
              height: 116,
              borderRadius: '50%',
              objectFit: 'cover',
              border: '2px solid #30363d',
              background: '#0d1117',
            }}
          />
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 12 }}>{user.name}</div>
          <div style={{ fontSize: 15, color: '#8b949e', marginBottom: 10 }}>@{user.login}</div>
          <p style={{ fontSize: 13.5, lineHeight: 1.5, color: '#c9d1d9', margin: '0 0 14px' }}>
            {user.bio}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 8,
              paddingTop: 12,
              borderTop: '1px solid #21262d',
              textAlign: 'center',
            }}
          >
            <div>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{user.followers}</div>
              <div style={{ fontSize: 11, color: '#8b949e' }}>Followers</div>
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{user.following}</div>
              <div style={{ fontSize: 11, color: '#8b949e' }}>Following</div>
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 700 }}>{user.public_repos}</div>
              <div style={{ fontSize: 11, color: '#8b949e' }}>Repos</div>
            </div>
          </div>
        </div>

        {/* Right repos + contribution grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 10, color: '#e6edf3' }}>
              Pinned &amp; Recent Repositories
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
              {repos.slice(0, 6).map((repo) => (
                <a
                  key={repo.id}
                  href={repo.html_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '13px 15px',
                    borderRadius: 10,
                    background: '#161b22',
                    border: '1px solid #30363d',
                    color: 'inherit',
                    textDecoration: 'none',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 600, color: '#58a6ff' }}>{repo.name}</div>
                    <div
                      style={{
                        fontSize: 12,
                        color: '#8b949e',
                        marginTop: 5,
                        lineHeight: 1.4,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {repo.description || 'No description provided.'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 12, color: '#8b949e' }}>
                    {repo.language && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        <span
                          style={{
                            width: 9,
                            height: 9,
                            borderRadius: '50%',
                            background: LANG_COLORS[repo.language] || '#8b949e',
                          }}
                        />
                        {repo.language}
                      </span>
                    )}
                    <span>★ {repo.stargazers_count}</span>
                    <span>⑂ {repo.forks_count}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Contribution heat grid */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 10,
              background: '#161b22',
              border: '1px solid #30363d',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 13 }}>
              <span style={{ fontWeight: 600 }}>Contribution Snapshot (12 Weeks)</span>
              <span style={{ color: '#8b949e', fontSize: 11.5 }}>Less ▢ ▢ ▢ ▢ More</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${weeks.length}, 1fr)`, gap: 6 }}>
              {weeks.map((week, wIdx) => (
                <div key={wIdx} style={{ display: 'grid', gridTemplateRows: 'repeat(7, 1fr)', gap: 5 }}>
                  {week.map((lvl, dIdx) => (
                    <div
                      key={dIdx}
                      style={{
                        height: 15,
                        borderRadius: 3,
                        background: HEAT_COLORS[Math.min(4, Math.max(0, lvl))],
                        border: '1px solid rgba(255,255,255,0.04)',
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
