export type OpenSourceStatus =
  | 'merged'
  | 'in progress'
  | 'investigating'
  | 'issue filed'
  | 'forked';

export interface OpenSourceItem {
  id: string;
  repo: string;
  program?: string;
  title: string;
  status: OpenSourceStatus;
  summary: string;
  url?: string;
}

export const OPEN_SOURCE_CONTRIBS: OpenSourceItem[] = [
  {
    id: 'ovllm-pr-317',
    repo: 'AOSSIE-Org/OpenVerifiableLLM',
    title: 'PR #317 — review_ckpt.py exit code & tests (issue #313)',
    status: 'merged',
    summary:
      'Fixed review_ckpt.py so it no longer exits 0 when nothing is reviewed, and added test coverage for issue #313.',
    url: 'https://github.com/AOSSIE-Org/OpenVerifiableLLM/pull/317',
  },
  {
    id: 'ovllm-issue-389',
    repo: 'AOSSIE-Org/OpenVerifiableLLM',
    title: 'Issue #389 — verify flags ignored without --data',
    status: 'issue filed',
    summary:
      'Filed issue #389 after reproducing verify flags being ignored when --data is omitted.',
  },
  {
    id: 'ovllm-stamp-py',
    repo: 'AOSSIE-Org/OpenVerifiableLLM',
    title: 'stamp.py exit-code fix',
    status: 'in progress',
    summary:
      'Working on exit-code handling in stamp.py when an entry is missing a timestamp.',
  },
  {
    id: 'ovllm-issue-385',
    repo: 'AOSSIE-Org/OpenVerifiableLLM',
    title: 'Issue #385 — verify_segment malformed fork exclusions',
    status: 'investigating',
    summary:
      'Investigating why verify_segment accepts malformed fork exclusions.',
  },
  {
    id: 'swoc-openorigin-issue-23',
    repo: 'OpenOrigin',
    program: 'SWOC Season 7',
    title: 'Issue #23 — CI failures on main (sdist and ruff)',
    status: 'issue filed',
    summary:
      'Opened issue #23 reporting CI failures on main in the Python provenance tool for AI models and datasets.',
    url: 'https://github.com/arcphantom-opensource/OpenOrigin/issues/23',
  },
  {
    id: 'swoc-openorigin-fixes',
    repo: 'OpenOrigin',
    program: 'SWOC Season 7',
    title: 'OpenOrigin CI failure fixes',
    status: 'in progress',
    summary:
      'Working on fixes for the reported CI failures in OpenOrigin during SWOC Season 7.',
  },
  {
    id: 'swoc-agentwatch',
    repo: 'AgentWatch',
    program: 'SWOC Season 7',
    title: 'AgentWatch fork & local environment setup',
    status: 'forked',
    summary:
      'Forked AgentWatch and set up the local development environment.',
    url: 'https://github.com/Arnav0107/AgentWatch',
  },
  {
    id: 'stabilitynexus-windmill',
    repo: 'StabilityNexus / Windmill-EVM-Contracts',
    title: 'MathUtils and PriceCurve test coverage',
    status: 'in progress',
    summary:
      'Working on smart contract unit test coverage for MathUtils and PriceCurve.',
  },
];
