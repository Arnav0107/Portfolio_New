// TODO(kanak): Replace with your real projects and screenshots.
export interface ProjectItem {
  id: string;
  title: string;
  oneLiner: string;
  description: string;
  stack: string[];
  links: {
    github: string;
    live: string;
    demo: string;
  };
  images: string[];
  year: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'proj-room-portfolio',
    title: 'Interactive 3D Room Portfolio',
    oneLiner: 'Stylized isometric room with playable pool & desktop OS.',
    description:
      'Placeholder project description: built an interactive 3D workspace in React Three Fiber featuring custom 2D pool physics, procedural foliage, and embedded web OS windows.',
    stack: ['React', 'TypeScript', 'Three.js', 'R3F'],
    links: {
      github: 'https://github.com/octocat',
      live: 'https://example.com',
      demo: 'https://example.com/demo',
    },
    images: ['/covers/cover-1.svg', '/covers/cover-2.svg'],
    year: '2026',
  },
  {
    id: 'proj-realtime-canvas',
    title: 'Collab Canvas Engine',
    oneLiner: 'Multiplayer infinite whiteboard with CRDT sync.',
    description:
      'Placeholder project description: low-latency collaborative vector canvas supporting offline-first editing, spatial indexing, and keyboard-first workflows.',
    stack: ['TypeScript', 'WebSockets', 'CRDT', 'Canvas'],
    links: {
      github: 'https://github.com/octocat',
      live: 'https://example.com',
      demo: 'https://example.com/demo',
    },
    images: ['/covers/cover-2.svg', '/covers/cover-3.svg'],
    year: '2025',
  },
  {
    id: 'proj-telemetry-cli',
    title: 'Edge Trace CLI',
    oneLiner: 'Lightweight terminal profiler for serverless builds.',
    description:
      'Placeholder project description: fast CLI inspector visualizing cold starts, bundle graphs, and trace waterfalls directly in your terminal.',
    stack: ['Node.js', 'Rust', 'WebAssembly', 'SQLite'],
    links: {
      github: 'https://github.com/octocat',
      live: 'https://example.com',
      demo: 'https://example.com/demo',
    },
    images: ['/covers/cover-3.svg', '/covers/cover-1.svg'],
    year: '2025',
  },
];
