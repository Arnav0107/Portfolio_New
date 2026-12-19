# Needs Info (Missing Portfolio Content)

Everything listed below was marked "Not provided" or left ambiguous in `content/portfolio-content.md` and the public `Arnav0107` profile/repos. No values were invented; missing UI fields are hidden until provided.

## 1. Profile & Personal Links
- **CGPA:** Not provided
- **Resume URL / PDF:** Not provided (Download button currently hidden in Resume.pdf and Phone card)
- *(LinkedIn `https://www.linkedin.com/in/arnav-bansal-b42080380/`, Email `arnavbansal.edu@gmail.com`, and GitHub avatar `public/profile.jpg` were pulled from the public `Arnav0107` GitHub profile/README.)*

## 2. Project Links, Metrics & Screenshots
- **Screenshots / Images:** Missing for all 29 projects (`images: []`).
- **Metrics per project:** Missing user counts, TVL, latency, or benchmark numbers (only Foundry test counts `30` on Prism and `10` on StreakBadge were supplied).
- **Projects still missing GitHub and/or Live URLs** (see `content/PROPOSED_LINKS.md` for unconfirmed repo matches):
  - `ReBind`: Live / demo URL missing (GitHub linked)
  - `GreenProof`: Confirm canonical GitHub repo (`CHLOROPHYLL` vs `CF26--E-01--HalfStacks`)
  - `Clearinghouse`: GitHub + Live URLs missing
  - `TrashTrail`: Live URL missing; confirm `TRASH_TRAIL` vs `Viksit_Nagpur`
  - `PyClimaExplorer`: GitHub + Live URLs missing
  - `AI Smart Contract Architect`: Live / demo URL missing (GitHub linked)
  - `SIH: Crypto Fraud Attribution System`: Confirm `SIH_2` repo and Live URL
  - `PreFlight`: Live / demo URL missing (GitHub linked)
  - `Campus Blockchain Coin System`, `Foundational Contracts`, `Redrob Copilot for Hiring Managers`, `Voice RAG System`, `Crypto AI Copilot`, `Streaming AI Chatbox`, `CRISPR Monitor`, `Chatify`, `Blogging Platform (MERN)`, `SevaConnect`, `IIITN Alumni Portal`, `Python Practice Projects`, `This Portfolio (3D Room)`, `MAL 201 Probability Theory Study Guide`: GitHub/Live URLs unconfirmed or missing

## 3. Certificates & Achievements
- **Certificate images:** Missing files at `public/certificates/<id>.png` (`national-buildathon-2026`, `ibm-ai-fundamentals`, `google-cloud-arcade`, `google-cloud-launchpad-apac`). Clean generated placeholder cards are shown in the UI until PNGs are added.
- **Certificate dates & verification URLs:** Not provided (including the Unstop QR verification URL for `National Buildathon 2026`; the "Verified on Unstop" badge stays hidden until `verifyUrl` is supplied).
- **Achievement dates:** Not provided across all hackathon and leadership entries.

## 4. Clarifications & Skipped Entries
- **Skipped entry:** `"Hack2Skill MSME project (built with a teammate)"` — skipped from `src/data/projects.ts` because it has no real description (needs confirmation on whether it is CreditBridge or a separate project).
- **DSA language:** Source mentions both `C++` and `C` — currently listed as `C++ (DSA)` in `skills.ts`; confirm if `C` should also be listed.
- **CoinFlow API vs Crypto AI Copilot:** Confirm whether these are two distinct projects or the same FastAPI + SQLAlchemy + JWT codebase.
- **Clearinghouse ("building it with Antigravity"):** Confirm whether "Antigravity" refers to the 4-person hackathon team or the IDE.

## 5. Music App
- `src/data/music.ts` still holds the Stage 8 synthesized audio loops (`track-1..3.wav`) and placeholder titles/artists until real audio files, cover art, titles, and artists are provided.
