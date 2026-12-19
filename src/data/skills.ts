export interface SkillItem {
  name: string;
  level?: number;
  learning?: boolean;
  shelf?: boolean;
}

export interface SkillGroup {
  name: string;
  items: SkillItem[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    name: 'Frontend',
    items: [
      { name: 'React', shelf: true },
      { name: 'Next.js' },
      { name: 'Tailwind CSS' },
      { name: 'React Three Fiber / Three.js' },
      { name: 'HTML / CSS' },
      { name: 'MetaMask & Wallet Integration' },
      { name: 'Dashboards & Charts' },
      { name: 'Vercel Deployments' },
    ],
  },
  {
    name: 'Backend',
    items: [
      { name: 'Node.js', shelf: true },
      { name: 'Express' },
      { name: 'FastAPI', shelf: true },
      { name: 'JWT / OAuth2' },
      { name: 'SQLAlchemy' },
      { name: 'Prisma' },
      { name: 'MongoDB (Atlas)' },
      { name: 'PostgreSQL (pgvector)' },
      { name: 'SQLite' },
      { name: 'Redis' },
      { name: 'Socket.io / WebSockets' },
    ],
  },
  {
    name: 'Web3',
    items: [
      { name: 'Solidity', shelf: true },
      { name: 'Foundry', shelf: true },
      { name: 'Hardhat' },
      { name: 'ethers.js' },
      { name: 'OpenZeppelin' },
      { name: 'Chainlink VRF & Automation' },
      { name: 'Anvil' },
      { name: 'ERC-20 / ERC-721 / ERC-1155 / ERC-1404' },
      { name: 'EIP-712 & ecrecover' },
      { name: 'EVM Internals, Auctions & Vaults' },
      { name: 'Sepolia / Polygon Amoy / Base Sepolia / Monad' },
    ],
  },
  {
    name: 'AI / Agents',
    items: [
      { name: 'LangChain' },
      { name: 'LangGraph', shelf: true },
      { name: 'CrewAI' },
      { name: 'RAG Pipelines' },
      { name: 'FAISS' },
      { name: 'sentence-transformers' },
      { name: 'Groq (Llama)' },
      { name: 'Gemini API' },
      { name: 'MCP Servers' },
      { name: 'ASI:One uAgents' },
      { name: 'Playwright' },
      { name: 'scikit-learn & SHAP' },
      { name: 'Anomaly Detection & RUL Estimation' },
    ],
  },
  {
    name: 'Languages',
    items: [
      { name: 'TypeScript' },
      { name: 'JavaScript' },
      { name: 'Python', shelf: true },
      { name: 'C++ (DSA)' },
      { name: 'Rust', learning: true, shelf: true },
    ],
  },
  {
    name: 'Tools & DevOps',
    items: [
      { name: 'Git / GitHub' },
      { name: 'GitHub Actions CI' },
      { name: 'WSL2 (Ubuntu)' },
      { name: 'VS Code & Antigravity IDE' },
      { name: 'Render' },
      { name: 'Prometheus' },
      { name: 'Telegram & Discord Bots' },
      { name: 'AutoCAD AutoLISP' },
      { name: 'uv & Python venv' },
      { name: 'Jupyter' },
    ],
  },
  {
    name: 'CS Fundamentals',
    items: [
      { name: 'DSA (Graphs, BSTs, Dijkstra)' },
      { name: 'Digital Electronics' },
      { name: 'Applied Mathematics' },
    ],
  },
  {
    name: 'Learning',
    items: [
      { name: 'Solana & Anchor', learning: true },
      { name: 'Async Rust (tokio)', learning: true },
      { name: 'Turbin3 Builder Program', learning: true },
      { name: 'Agentic AI (Krish Naik course)', learning: true },
    ],
  },
];

// Bookshelf spines strictly follow skills marked `shelf: true`
export const SHELF_BOOK_SKILLS: string[] = SKILL_GROUPS.flatMap((g) =>
  g.items.filter((item) => item.shelf).map((item) => item.name)
);
