# Portfolio content (source of truth)

> Facts only, merged from everything supplied by the owner. Anything not written here is NOT known.
> "Not provided" means the owner has not supplied it yet: leave it empty on the site and list it in NEEDS_INFO.md.
> Do not invent metrics, links, dates, proficiency levels or claims.

---

## 1. Profile

- **Display name:** Arnav Bansal
- **Tagline:** Web3 + AI builder · CSE @ IIIT Nagpur
- **Location:** India
- **Education:** Second-year CSE student, IIIT Nagpur
- **Roles:** Web3 lead of IIIT Nagpur; full-stack builder (MERN, Next.js, FastAPI) working across Web3 and agentic AI
- **Direction:** Moving Web3 work toward Solana
- **Status:** Looking for internships at product and AI-focused companies
- **Also:** Active hackathon participant and open-source contributor; solves problems daily on LeetCode and Codeforces
- **GitHub:** https://github.com/Arnav0107 (username: Arnav0107)
- **X:** https://x.com/ArnavBansal2907
- **LinkedIn:** Not provided
- **Email:** Not provided
- **Resume:** Not provided
- **CGPA:** Not provided
- **Profile photo:** Not provided

### About (short bio, source wording)

Second-year CSE student at IIIT Nagpur and Web3 lead of the college. Full-stack builder (MERN, Next.js, FastAPI) working across Web3 and agentic AI. Moving Web3 work toward Solana. Active hackathon participant and open-source contributor. Based in India. Looking for internships at product and AI-focused companies.

### Headline stats

- 17th overall worldwide: Cleanverse "Trusted Assets" Hackathon (RWA track), with ReBind
- 11th of 400+ teams: Idea Submission, National Buildathon 2026
- 19th: Development Submission, National Buildathon 2026

---

## 2. Skills

**Frontend**
React (Vite), Next.js, Tailwind, React Three Fiber / Three.js, HTML/CSS, MetaMask and wallet integration, dashboards and charts, Vercel deployments

**Backend**
Node.js, Express, FastAPI, JWT/OAuth2, SQLAlchemy, Prisma, MongoDB (Atlas), PostgreSQL (with pgvector), SQLite, Redis, Socket.io / WebSockets

**Web3**
Solidity, Foundry (unit, fuzz, invariant and mainnet-fork tests), Hardhat, ethers.js, OpenZeppelin, Chainlink VRF and Automation, Anvil, ERC-20, ERC-721 (dynamic on-chain NFTs), ERC-1155, ERC-1404, EIP-712, ecrecover signature verification, EVM internals, auctions and vault design. Deployed on Ethereum Sepolia, Polygon (Amoy), Base Sepolia and Monad.

**AI / Agents**
Python, LangChain, LangGraph, CrewAI, RAG pipelines, FAISS, sentence-transformers, Groq (Llama), Gemini API, MCP servers, ASI:One uAgents, Playwright, ML microservices (scikit-learn, SHAP), anomaly detection, RUL estimation

**Languages**
JavaScript, Python, Solidity, C++ (DSA), Rust (learning; has finished the Rust book through the async chapter)

**Tools and DevOps**
Git/GitHub, GitHub Actions CI, WSL2 (Ubuntu), VS Code, Antigravity IDE, Render, Vercel, Prometheus, Telegram and Discord bots, AutoCAD AutoLISP, Python venv, uv, Jupyter

**CS fundamentals (IIIT Nagpur)**
DSA (linked lists, BSTs, graphs, Dijkstra), Digital Electronics, Applied Mathematics

**Learning (explicitly in progress)**
Rust, Solana and Anchor (applying to the Turbin3 Solana builder program), agentic AI via Krish Naik's course (LangChain, LangGraph, MCP). Completed a FastAPI full course.

**Working style**
Team leadership (Clearinghouse), hackathons, building in public

---

## 3. Projects

Field key: Category = web3 | ai-fullstack | other. Featured = show first.

### 3.1 Featured

#### CreditBridge
- **Aliases:** Bahi Score, Saksham
- **Category:** web3 (fintech) · **Featured:** yes · **Status:** hackathon, deployed
- **Event:** IDBI Innovate 2026 via Hack2Skill; built with team Antigravity
- **One-liner:** Blockchain-verified credit scoring for MSMEs.
- **Details:** MSME financial health scoring platform. ML scoring layer, fraud detection, and score anchoring on Polygon Amoy via a Solidity contract (`SakshamAuditRegistry`). Includes a What-If Simulator with SHAP explanations. Designed a "khata" (Indian ledger) UI. Built a 14-slide pitch deck. Debugged gas-cap RPC failures, Prisma schema drift and cold-start timeouts, and fixed non-deterministic score seeding.
- **Stack:** Next.js, Node/Express, FastAPI ML service, Prisma, Solidity, Polygon Amoy, Render, Vercel
- **Links:** Not provided

#### ReBind
- **Category:** web3 · **Featured:** yes · **Status:** hackathon, improvements planned
- **Event:** Cleanverse "Trusted Assets" Hackathon, RWA track · **Rank:** 17th overall worldwide
- **One-liner:** On-chain recovery infrastructure for compliance-restricted real-world assets.
- **Details:** Holders re-bind assets to a new wallet via identity equivalence. Core contracts: BindingRegistry, RebindableRWA (ERC-20 + ERC-1404), RecoveryQueue with EIP-712 claims, RebindExecutor, BridgeAdvanceVault. Planned fixes: vault failover on repayment, and a guardian replacement flow with identity re-verification and a cure window.
- **Stack:** Solidity, Hardhat, Node backend, Base Sepolia
- **Links:** Not provided

#### GreenProof
- **Aliases:** Decentralized Environmental Data Provenance Network
- **Category:** web3 · **Featured:** yes · **Status:** live
- **Event:** CodeForge 2026, Intelligent Systems track (problem E-01)
- **One-liner:** Decentralized environmental data provenance with signature-verified claims.
- **Details:** Signature-based claim verification using ecrecover and organisation signatures. Includes a Tamper Lab feature and a Submit Claim UI.
- **Stack:** Foundry (Solidity contracts on Sepolia), Express.js, MongoDB, React, Tailwind, Render (backend), Vercel (frontend)
- **Live:** https://cf-26-e-01-half-stacks.vercel.app

#### Prism (Exdate)
- **Aliases:** Exdate, dividend stripping
- **Category:** web3 · **Featured:** yes · **Status:** hackathon, deployed to Monad
- **Event:** Monad Metropolis, Track 1 (Onchain Finance & Trading)
- **One-liner:** Splits a tokenized stock into price exposure and dividend exposure.
- **Details:** A vault locks a tokenized stock and issues a Principal Token (price exposure) plus per-epoch Epoch Coupons (dividend exposure), traded on an order book. Includes a Dutch auction module. 30 passing Foundry tests.
- **Stack:** Foundry, Vite web app, Node keeper, Monad
- **Links:** Not provided

#### Clearinghouse
- **Category:** web3 (Solana) · **Featured:** yes · **Status:** in progress
- **One-liner:** Cross-protocol risk-netting and margin-netting layer for DeFi.
- **Details:** Design whitepaper complete: Position Oracle, Netting Engine, Unwind Coordinator, Mutual Default Fund. Build in progress, with Arnav as team lead of a 4-person team.
- **Stack:** Solana
- **Links:** Not provided

#### TrashTrail
- **Aliases:** AuditChain Nagpur
- **Category:** web3 · **Featured:** yes · **Status:** project
- **Event:** Vikasit Nagpur
- **One-liner:** Contractor-fraud audit platform for waste and road works.
- **Details:** Immutable weighbridge ledger, GPS-vs-weighbridge contradiction checks, ML anomaly detection, auditor dashboard and a road-repair SLA tracker.
- **Stack:** React, FastAPI, Solidity
- **Links:** Not provided

#### PyClimaExplorer
- **Category:** ai-fullstack · **Featured:** yes · **Status:** live
- **Event:** Technex '25 (IIT BHU)
- **One-liner:** NetCDF climate data visualization platform with an AI chat.
- **Details:** 3D globe, 2D map and a Groq/LLaMA chat.
- **Stack:** FastAPI, React, Groq/LLaMA, Vercel, Render
- **Links:** Not provided

#### AI Smart Contract Architect
- **Category:** ai-fullstack · **Featured:** yes · **Status:** project
- **One-liner:** Agentic RAG pipeline that designs contract architecture before generating Solidity.
- **Details:** Agents: Planner, then Architecture (grounded in real contract patterns), then Code Generator. Foundry is used for the generated contracts. Corpus of 9 files, including OpenZeppelin patterns and a curated marketplace reference.
- **Stack:** Foundry, LangChain, LangGraph, FAISS, local sentence-transformers embeddings, Groq (llama-3.3-70b)
- **GitHub:** https://github.com/Arnav0107/contract-architect

#### SIH: Crypto Fraud Attribution System
- **Category:** ai-fullstack · **Featured:** yes · **Status:** hackathon
- **Event:** Smart India Hackathon (SIH) 2026
- **One-liner:** Traces victim-reported crypto wallets to the nearest exchange.
- **Details:** Wallet tracing, nearest exchange/VASP identification, risk scoring, flags laundering patterns, fund-flow visualization, law-enforcement reports, SAHYOG/NCRP integration.
- **Links:** Not provided

#### Digital Twin for MALE UAV Engine
- **Category:** ai-fullstack · **Featured:** yes · **Status:** hackathon
- **Event:** SIH 2026 (DRDO problem statement; Rotax 914 piston engine)
- **One-liner:** Digital twin for aero piston engine health monitoring.
- **Details:** Physics simulator with engine profiles and fault injection, engine and atmosphere simulators feeding an ML layer for anomaly detection, fault detection, RUL prediction and maintenance recommendations. Live dashboard with engine and atmosphere heatmaps over WebSockets.
- **Stack:** React dashboard, FastAPI, scikit-learn, Unity
- **Links:** Not provided

#### PreFlight
- **Category:** ai-fullstack · **Featured:** yes · **Status:** working prototype
- **One-liner:** An agent that checks a link in a real browser and returns the top fixes.
- **Details:** ASI:One agent using Playwright. Reports console errors, failed requests and mobile layout overflow. Includes an SSRF guard.
- **Links:** Not provided

#### StreakBadge
- **Category:** web3 · **Featured:** yes · **Status:** deployed
- **One-liner:** Evolving NFT with attendance-based tiers and fully on-chain metadata.
- **Details:** Bronze, Silver and Gold tiers. Base64 JSON and SVG metadata fully on-chain (no IPFS). Event management and gas-efficient batch check-ins. 10 Foundry tests. React/Vite frontend with MetaMask and an organizer check-in desk.
- **Contract (Ethereum Sepolia, verified):** 0x76D3E6D8eB26Df76189cAd1eb065016FAF7EF561

### 3.2 Other projects (not featured)

- **SPLIT (SplitBill):** On-chain expense splitter using an ERC20 token, with ETH settlement and token burning. Built in public with Foundry on WSL. (web3)
- **Campus blockchain coin system:** ERC-20, Anvil and an Express backend. (web3)
- **Foundational contracts:** FundMe, a Chainlink VRF v2 and Automation lottery (Patrick Collins Foundry course), foundry-erc20 using OpenZeppelin, a staking dApp and ERC-20 implementations. (web3, learning)
- **Redrob Copilot for Hiring Managers:** Agentic AI hiring layer built for the Hack2Skill Ideathon. (ai-fullstack)
- **Voice RAG system:** HH Goa 2026 shortlisting task, built on the ai4bharat/MSMARCO-XI dataset. (ai-fullstack)
- **Crypto AI Copilot:** Full-stack FastAPI project with a modular backend, SQLAlchemy, JWT auth and APIRouters, bridging into LangChain. (ai-fullstack)
- **CoinFlow API:** FastAPI with JWT auth, SQLAlchemy and a Vite frontend. (ai-fullstack)
- **Streaming AI chatbox:** Next.js, React and the Groq SDK with streaming responses. (ai-fullstack)
- **CRISPR Monitor:** Node.js server monitoring dashboard with a WebSocket UI, Telegram bot, Discord alerts and Prometheus metrics. (other)
- **Chatify:** MERN and Socket.io real-time chat with a built-in Skribbl.io-style drawing game. (other)
- **Blogging platform (MERN):** EditorJS, Cloudinary, Firebase Auth, JWT and MongoDB Atlas. (other)
- **SevaConnect:** NGO volunteer-matching platform on Vercel. (other)
- **IIITN Alumni Portal:** Team-built for the college's T&P cell. Verification flow, alumni directory, Lock Chat, AMA and office hours. (other)
- **mini-redis (Rust):** tokio TCP server with a RESP parser and PING/ECHO working. In progress. (other)
- **Python practice projects:** CLI todo app, ETH price fetcher, Crypto Portfolio Tracker. (other)
- **This portfolio:** 3D isometric room built with React Three Fiber, with a playable pool table. (other)
- **MAL 201 Probability Theory study guide:** HTML textbook-style guide. (other)

---

## 4. Hackathons and achievements

- **Cleanverse "Trusted Assets" Hackathon, RWA track:** 17th overall worldwide, for ReBind (on-chain recovery infrastructure for compliance-restricted RWAs).
- **National Buildathon 2026** (Code Forge, organised by Forge India via Unstop), Team DevGems from IIIT Nagpur:
  - 11th rank, Idea Submission round, out of 400+ teams
  - 19th rank, Development Submission
- **Selected for and participated in:** Smart India Hackathon 2026, CodeForge 2026, HH Goa 2026, Vikasit Nagpur, IDBI Innovate 2026 (Hack2Skill), Technex '25 (IIT BHU), Hack2Skill Ideathon.
- **In progress:** Organizing a hackathon themed "Information Asymmetry" (hybrid AI + Web3). Applying to the Turbin3 Solana builder program.
- **Dates:** Not provided

---

## 5. Open source

Status wording must stay exact.

- **AOSSIE-Org/OpenVerifiableLLM:**
  - PR #317 **merged**: fixed `review_ckpt.py` so it no longer exits 0 when nothing is reviewed, and added tests (issue #313).
  - Filed issue #389 (verify flags ignored without `--data`).
  - Working on a `stamp.py` exit-code fix (in progress).
  - Investigating issue #385 (`verify_segment` accepting malformed fork exclusions).
- **SWOC Season 7 (OpenOrigin, a Python provenance tool for AI models and datasets):** opened issue #23 (CI failures) and worked on fixes (in progress). Also forked AgentWatch and set up the local environment.
- **StabilityNexus / Windmill-EVM-Contracts:** working on test coverage for MathUtils and PriceCurve (in progress).

---

## 6. Certifications and programs

- **National Buildathon 2026 (Unstop):** verified credential with a QR code. Name on the certificate: Arnav Bansal.
- **IBM AI Fundamentals:** IBM SkillsBuild (Credly certificate).
- **Google Cloud Arcade:** perfect score on lab GSP105.
- **Google Cloud Career Launchpad (APAC):** Cloud Engineering track.
- **Dates, images and verification URLs:** Not provided

---

## 7. Leadership and community

- Web3 lead of IIIT Nagpur
- Organized a Web3 workshop and Tridhara
- Active in CRISPR, the campus systems club
- Explored founding a student space-tech club

---

## 8. Open questions (for NEEDS_INFO.md)

- Live links and GitHub links for most projects (only GreenProof live and contract-architect are known)
- Metrics per project (users, TVL, test counts, etc.) and screenshots
- Certificate images, dates and the Unstop verification URL
- CGPA, resume, LinkedIn, email, profile photo
- DSA language: the sources say both C++ and C. Confirm which is correct.
- Are "CoinFlow API" and "Crypto AI Copilot" the same project?
- "Hack2Skill MSME project (built with a teammate)": no description. Is it CreditBridge? Skip until clarified.
- Clearinghouse: the source says "building it with Antigravity". Is Antigravity the team name or the IDE?
- Songs for the music app (files, cover art, titles, artists)
