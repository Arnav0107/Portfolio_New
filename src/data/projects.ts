export type ProjectCategory = 'web3' | 'ai-fullstack' | 'other';
export type ProjectStatus = 'live' | 'shipped' | 'hackathon' | 'in-progress';

export interface ProjectLinks {
  github?: string;
  live?: string;
  demo?: string;
  explorer?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  aliases?: string[];
  category: ProjectCategory;
  featured: boolean;
  oneLiner: string;
  description: string;
  stack: string[];
  status: ProjectStatus;
  event?: string;
  rank?: string;
  links: ProjectLinks;
  images: string[];
}

export const PROJECTS: ProjectItem[] = [
  // Featured projects (shown first)
  {
    id: 'creditbridge',
    title: 'CreditBridge',
    aliases: ['Bahi Score', 'Saksham'],
    category: 'web3',
    featured: true,
    oneLiner: 'Blockchain-verified credit scoring for MSMEs.',
    description:
      'I built an MSME financial health scoring platform with an ML scoring layer, fraud detection, and score anchoring on Polygon Amoy via a Solidity contract (SakshamAuditRegistry). It includes a What-If Simulator with SHAP explanations, an Indian ledger ("khata") UI, and a 14-slide pitch deck. I also debugged gas-cap RPC failures, Prisma schema drift, cold-start timeouts, and fixed non-deterministic score seeding.',
    stack: [
      'Next.js',
      'Node.js',
      'Express',
      'FastAPI',
      'Prisma',
      'Solidity',
      'Polygon Amoy',
      'Render',
      'Vercel',
    ],
    status: 'hackathon',
    event: 'IDBI Innovate 2026 via Hack2Skill (team Antigravity)',
    links: {
      github: 'https://github.com/Arnav0107/CREDIT_BRIDGE',
      live: 'https://hack2-skill-final.vercel.app',
    },
    images: [],
  },
  {
    id: 'rebind',
    title: 'ReBind',
    category: 'web3',
    featured: true,
    oneLiner: 'On-chain recovery infrastructure for compliance-restricted real-world assets.',
    description:
      'Holders re-bind assets to a new wallet via identity equivalence. Core contracts are BindingRegistry, RebindableRWA (ERC-20 + ERC-1404), RecoveryQueue with EIP-712 claims, RebindExecutor, and BridgeAdvanceVault. Planned updates include vault failover on repayment and a guardian replacement flow with identity re-verification and a cure window.',
    stack: ['Solidity', 'Hardhat', 'Node.js', 'Base Sepolia'],
    status: 'hackathon',
    event: 'Cleanverse "Trusted Assets" Hackathon (RWA track)',
    rank: '17th overall worldwide',
    links: {
      github: 'https://github.com/Arnav0107/ReBind',
      live: 'https://re-bind.vercel.app/',
    },
    images: [],
  },
  {
    id: 'greenproof',
    title: 'GreenProof',
    aliases: ['Decentralized Environmental Data Provenance Network'],
    category: 'web3',
    featured: true,
    oneLiner: 'Decentralized environmental data provenance with signature-verified claims.',
    description:
      'Signature-based claim verification using ecrecover and organisation signatures, paired with a Tamper Lab feature and a Submit Claim UI.',
    stack: [
      'Foundry',
      'Solidity',
      'Sepolia',
      'Express.js',
      'MongoDB',
      'React',
      'Tailwind CSS',
      'Render',
      'Vercel',
    ],
    status: 'live',
    event: 'CodeForge 2026, Intelligent Systems track (problem E-01)',
    links: {
      live: 'https://cf-26-e-01-half-stacks.vercel.app',
    },
    images: [],
  },
  {
    id: 'prism-exdate',
    title: 'Prism (Exdate)',
    aliases: ['Prism', 'Exdate', 'dividend stripping'],
    category: 'web3',
    featured: true,
    oneLiner: 'Splits a tokenized stock into price exposure and dividend exposure.',
    description:
      'A vault locks a tokenized stock and issues a Principal Token (price exposure) plus per-epoch Epoch Coupons (dividend exposure) traded on an order book. Includes a Dutch auction module and 30 passing Foundry tests.',
    stack: ['Foundry', 'Vite', 'Node.js', 'Monad'],
    status: 'hackathon',
    event: 'Monad Metropolis, Track 1 (Onchain Finance & Trading)',
    links: {
      github: 'https://github.com/Arnav0107/Prism',
      live: 'https://prism-pink-ten.vercel.app/',
    },
    images: [],
  },
  {
    id: 'clearinghouse',
    title: 'Clearinghouse',
    category: 'web3',
    featured: true,
    oneLiner: 'Cross-protocol risk-netting and margin-netting layer for DeFi.',
    description:
      'Design whitepaper is complete covering Position Oracle, Netting Engine, Unwind Coordinator, and Mutual Default Fund. The build is in progress with me leading a 4-person team.',
    stack: ['Solana'],
    status: 'in-progress',
    links: {},
    images: [],
  },
  {
    id: 'trashtrail',
    title: 'TrashTrail',
    aliases: ['AuditChain Nagpur'],
    category: 'web3',
    featured: true,
    oneLiner: 'Contractor-fraud audit platform for waste and road works.',
    description:
      'Features an immutable weighbridge ledger, GPS-vs-weighbridge contradiction checks, ML anomaly detection, an auditor dashboard, and a road-repair SLA tracker.',
    stack: ['React', 'FastAPI', 'Solidity'],
    status: 'shipped',
    event: 'Vikasit Nagpur',
    links: {
      github: 'https://github.com/Arnav0107/TRASH_TRAIL',
    },
    images: [],
  },
  {
    id: 'pyclimaexplorer',
    title: 'PyClimaExplorer',
    category: 'ai-fullstack',
    featured: true,
    oneLiner: 'NetCDF climate data visualization platform with an AI chat.',
    description:
      'Climate data visualization platform featuring a 3D globe, 2D map, and a Groq/LLaMA conversational chat.',
    stack: ['FastAPI', 'React', 'Groq / LLaMA', 'Vercel', 'Render'],
    status: 'live',
    event: "Technex '25 (IIT BHU)",
    links: {},
    images: [],
  },
  {
    id: 'ai-smart-contract-architect',
    title: 'AI Smart Contract Architect',
    aliases: ['contract-architect'],
    category: 'ai-fullstack',
    featured: true,
    oneLiner: 'Agentic RAG pipeline that designs contract architecture before generating Solidity.',
    description:
      'Runs Planner, Architecture (grounded in real contract patterns), and Code Generator agents with Foundry for generated contracts. Uses a 9-file corpus including OpenZeppelin patterns and a curated marketplace reference.',
    stack: [
      'Foundry',
      'LangChain',
      'LangGraph',
      'FAISS',
      'sentence-transformers',
      'Groq (llama-3.3-70b)',
    ],
    status: 'shipped',
    links: {
      github: 'https://github.com/Arnav0107/contract-architect',
    },
    images: [],
  },
  {
    id: 'sih-crypto-fraud-attribution',
    title: 'SIH: Crypto Fraud Attribution System',
    category: 'ai-fullstack',
    featured: true,
    oneLiner: 'Traces victim-reported crypto wallets to the nearest exchange.',
    description:
      'Performs wallet tracing, nearest exchange/VASP identification, risk scoring, laundering pattern flagging, fund-flow visualization, law-enforcement reports, and SAHYOG/NCRP integration.',
    stack: ['Blockchain Analytics', 'Full-Stack'],
    status: 'hackathon',
    event: 'Smart India Hackathon (SIH) 2026',
    links: {
      github: 'https://github.com/Arnav0107/ChainNetra',
    },
    images: [],
  },
  {
    id: 'male-uav-digital-twin',
    title: 'Digital Twin for MALE UAV Engine',
    aliases: ['MALE UAV Digital Twin'],
    category: 'ai-fullstack',
    featured: true,
    oneLiner: 'Digital twin for aero piston engine health monitoring.',
    description:
      'Physics simulator with engine profiles and fault injection feeding engine and atmosphere simulators into an ML layer for anomaly detection, fault detection, RUL prediction, and maintenance recommendations, with a live dashboard rendering engine and atmosphere heatmaps over WebSockets.',
    stack: ['React', 'FastAPI', 'scikit-learn', 'Unity', 'WebSockets'],
    status: 'hackathon',
    event: 'SIH 2026 (DRDO problem statement; Rotax 914 piston engine)',
    links: {
      github: 'https://github.com/Arnav0107/MALE_UAV_Examiner',
      live: 'https://sih-1-tau-sage.vercel.app/',
    },
    images: [],
  },
  {
    id: 'preflight',
    title: 'PreFlight',
    category: 'ai-fullstack',
    featured: true,
    oneLiner: 'An agent that checks a link in a real browser and returns the top fixes.',
    description:
      'Working prototype built with an ASI:One agent and Playwright. Audits links in a real browser to report console errors, failed requests, and mobile layout overflow, with an SSRF guard.',
    stack: ['Python', 'ASI:One', 'Playwright'],
    status: 'shipped',
    links: {
      github: 'https://github.com/Arnav0107/Preflight',
    },
    images: [],
  },
  {
    id: 'streakbadge',
    title: 'StreakBadge',
    category: 'web3',
    featured: true,
    oneLiner: 'Evolving NFT with attendance-based tiers and fully on-chain metadata.',
    description:
      'Deployed contract on Ethereum Sepolia with Bronze, Silver, and Gold tiers, Base64 JSON and SVG metadata stored fully on-chain without IPFS, event management, gas-efficient batch check-ins, 10 Foundry tests, and a React/Vite frontend with MetaMask and an organizer check-in desk.',
    stack: ['Solidity', 'Foundry', 'Ethereum Sepolia', 'React', 'Vite', 'MetaMask'],
    status: 'shipped',
    links: {
      github: 'https://github.com/Arnav0107/streak-badge',
      live: 'https://streak-badge-zeta.vercel.app',
      explorer: 'https://sepolia.etherscan.io/address/0x76D3E6D8eB26Df76189cAd1eb065016FAF7EF561',
    },
    images: [],
  },

  // Other builds
  {
    id: 'split-splitbill',
    title: 'SPLIT (SplitBill)',
    aliases: ['SPLIT', 'SplitBill'],
    category: 'web3',
    featured: false,
    oneLiner: 'On-chain expense splitter using an ERC-20 token with ETH settlement.',
    description:
      'On-chain expense splitter using an ERC-20 token with ETH settlement and token burning, built in public with Foundry on WSL.',
    stack: ['Solidity', 'Foundry', 'ERC-20', 'WSL'],
    status: 'shipped',
    links: {
      github: 'https://github.com/Arnav0107/split-bill',
      live: 'https://split-bill-iota-one.vercel.app',
    },
    images: [],
  },
  {
    id: 'campus-blockchain-coin',
    title: 'Campus Blockchain Coin System',
    category: 'web3',
    featured: false,
    oneLiner: 'Campus token system powered by ERC-20, Anvil, and Express.',
    description:
      'Campus blockchain coin implementation built using an ERC-20 contract on Anvil paired with an Express backend.',
    stack: ['ERC-20', 'Anvil', 'Express.js'],
    status: 'shipped',
    links: {},
    images: [],
  },
  {
    id: 'foundational-contracts',
    title: 'Foundational Contracts',
    category: 'web3',
    featured: false,
    oneLiner: 'Foundry learning builds covering FundMe, VRF lottery, ERC-20, and staking.',
    description:
      'Collection of foundational smart contract builds including FundMe, a Chainlink VRF v2 and Automation lottery from Patrick Collins\'s Foundry course, foundry-erc20 using OpenZeppelin, a staking dApp, and ERC-20 implementations.',
    stack: ['Solidity', 'Foundry', 'Chainlink VRF', 'OpenZeppelin'],
    status: 'shipped',
    links: {},
    images: [],
  },
  {
    id: 'redrob-copilot',
    title: 'Redrob Copilot for Hiring Managers',
    category: 'ai-fullstack',
    featured: false,
    oneLiner: 'Agentic AI hiring layer built for the Hack2Skill Ideathon.',
    description:
      'Agentic AI hiring assistant layer built for the Hack2Skill Ideathon.',
    stack: ['Agentic AI'],
    status: 'hackathon',
    event: 'Hack2Skill Ideathon',
    links: {},
    images: [],
  },
  {
    id: 'voice-rag-system',
    title: 'Voice RAG System',
    category: 'ai-fullstack',
    featured: false,
    oneLiner: 'Voice retrieval-augmented generation build on ai4bharat/MSMARCO-XI.',
    description:
      'Built for the HH Goa 2026 shortlisting task using the ai4bharat/MSMARCO-XI dataset.',
    stack: ['Python', 'RAG', 'ai4bharat/MSMARCO-XI'],
    status: 'hackathon',
    event: 'HH Goa 2026 shortlisting task',
    links: {},
    images: [],
  },
  {
    id: 'crypto-ai-copilot',
    title: 'Crypto AI Copilot',
    category: 'ai-fullstack',
    featured: false,
    oneLiner: 'Full-stack FastAPI app bridging SQLAlchemy, JWT auth, and LangChain.',
    description:
      'Full-stack FastAPI project with a modular backend, SQLAlchemy, JWT auth, and APIRouters bridging into LangChain.',
    stack: ['FastAPI', 'SQLAlchemy', 'JWT', 'LangChain'],
    status: 'shipped',
    links: {},
    images: [],
  },
  {
    id: 'coinflow-api',
    title: 'CoinFlow API',
    aliases: ['CoinFlow'],
    category: 'ai-fullstack',
    featured: false,
    oneLiner: 'FastAPI backend with JWT auth, SQLAlchemy, and a Vite frontend.',
    description:
      'Full-stack application pairing a FastAPI backend with JWT auth and SQLAlchemy with a Vite frontend.',
    stack: ['FastAPI', 'JWT', 'SQLAlchemy', 'Vite'],
    status: 'shipped',
    links: {
      github: 'https://github.com/Arnav0107/CoinFlow',
      live: 'https://coin-flow-three.vercel.app',
    },
    images: [],
  },
  {
    id: 'streaming-ai-chatbox',
    title: 'Streaming AI Chatbox',
    category: 'ai-fullstack',
    featured: false,
    oneLiner: 'Streaming conversational UI built with Next.js, React, and Groq SDK.',
    description:
      'Next.js and React chatbox powered by the Groq SDK with real-time streaming responses.',
    stack: ['Next.js', 'React', 'Groq SDK'],
    status: 'shipped',
    links: {},
    images: [],
  },
  {
    id: 'crispr-monitor',
    title: 'CRISPR Monitor',
    category: 'other',
    featured: false,
    oneLiner: 'Server monitoring dashboard with WebSockets, alerts, and Prometheus metrics.',
    description:
      'Node.js server monitoring dashboard featuring a WebSocket UI, Telegram bot, Discord alerts, and Prometheus metrics.',
    stack: ['Node.js', 'WebSockets', 'Prometheus', 'Telegram Bot', 'Discord'],
    status: 'shipped',
    links: {},
    images: [],
  },
  {
    id: 'chatify',
    title: 'Chatify',
    category: 'other',
    featured: false,
    oneLiner: 'MERN and Socket.io real-time chat with a built-in drawing game.',
    description:
      'MERN and Socket.io real-time chat application with a built-in Skribbl.io-style drawing game.',
    stack: ['MongoDB', 'Express', 'React', 'Node.js', 'Socket.io'],
    status: 'shipped',
    links: {},
    images: [],
  },
  {
    id: 'blogging-platform-mern',
    title: 'Blogging Platform (MERN)',
    category: 'other',
    featured: false,
    oneLiner: 'Full-stack publishing app with EditorJS, Cloudinary, and Firebase Auth.',
    description:
      'MERN blogging platform built with EditorJS, Cloudinary, Firebase Auth, JWT, and MongoDB Atlas.',
    stack: ['MongoDB Atlas', 'Express', 'React', 'Node.js', 'EditorJS', 'Cloudinary', 'Firebase Auth', 'JWT'],
    status: 'shipped',
    links: {},
    images: [],
  },
  {
    id: 'sevaconnect',
    title: 'SevaConnect',
    category: 'other',
    featured: false,
    oneLiner: 'NGO volunteer-matching platform deployed on Vercel.',
    description: 'NGO volunteer-matching platform hosted on Vercel.',
    stack: ['Web', 'Vercel'],
    status: 'shipped',
    links: {
      github: 'https://github.com/Arnav0107/NGO-WEBSITE',
      live: 'https://buildathon-ngo.vercel.app/',
    },
    images: [],
  },
  {
    id: 'iiitn-alumni-portal',
    title: 'IIITN Alumni Portal',
    category: 'other',
    featured: false,
    oneLiner: 'Alumni portal built with my team for IIIT Nagpur\'s T&P cell.',
    description:
      'Team-built portal for IIIT Nagpur\'s T&P cell featuring a verification flow, alumni directory, Lock Chat, AMA, and office hours.',
    stack: ['Full-Stack'],
    status: 'in-progress',
    links: {},
    images: [],
  },
  {
    id: 'mini-redis',
    title: 'mini-redis (Rust)',
    aliases: ['mini-redis'],
    category: 'other',
    featured: false,
    oneLiner: 'Async Rust tokio TCP server implementing a RESP parser and PING/ECHO.',
    description:
      'Redis clone built in async Rust with a tokio TCP server, RESP parser, and working PING/ECHO commands.',
    stack: ['Rust', 'tokio', 'RESP'],
    status: 'in-progress',
    links: {
      github: 'https://github.com/Arnav0107/mini-redis',
    },
    images: [],
  },
  {
    id: 'python-practice-projects',
    title: 'Python Practice Projects',
    category: 'other',
    featured: false,
    oneLiner: 'CLI todo app, ETH price fetcher, and Crypto Portfolio Tracker.',
    description:
      'Set of Python practice tools: a CLI todo app, an ETH price fetcher, and a Crypto Portfolio Tracker.',
    stack: ['Python'],
    status: 'shipped',
    links: {},
    images: [],
  },
  {
    id: 'room-portfolio-3d',
    title: 'This Portfolio (3D Room)',
    category: 'other',
    featured: false,
    oneLiner: '3D isometric room portfolio built with React Three Fiber and playable pool.',
    description:
      '3D isometric room built with React Three Fiber featuring a playable pool table and interactive desk workspace.',
    stack: ['React', 'TypeScript', 'Three.js', 'React Three Fiber'],
    status: 'shipped',
    links: {},
    images: [],
  },
  {
    id: 'mal-201-study-guide',
    title: 'MAL 201 Probability Theory Study Guide',
    category: 'other',
    featured: false,
    oneLiner: 'HTML textbook-style study guide for MAL 201 Probability Theory.',
    description: 'HTML textbook-style study guide covering MAL 201 Probability Theory.',
    stack: ['HTML'],
    status: 'shipped',
    links: {},
    images: [],
  },
];
