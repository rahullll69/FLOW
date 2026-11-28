-- Seed default UTU PYQs & Verified Notes into Supabase
-- Run this after supabase/schema.sql

insert into public.library_items (
  slug, kind, code, subject, unit, title, years, marks, probability, author, pages, verified, excerpt, key_points, citation
) values
(
  'pyq-os-banker',
  'pyq',
  'CS501',
  'Operating Systems',
  'Unit 3 · Deadlocks',
  'Explain Banker''s Algorithm for deadlock avoidance with safety sequence trace.',
  array['2019', '2021', '2023', '2024'],
  '10 Marks · Sec C',
  '91% G1 Forecast',
  null,
  3,
  true,
  'Frequently repeated Section C problem requiring Allocation, Max, Need matrices and step-by-step safety verification.',
  array[
    'Define Available[m], Max[n][m], Allocation[n][m], Need[n][m] = Max - Allocation.',
    'Run Safety Algorithm: Work = Available, Finish[i] = false; iteratively satisfy Need[i] <= Work.',
    'Resource-Request check simulates allocation and rolls back if unsafe.'
  ],
  'UTU_2023_CS501.pdf, Sec C Q4(b)'
),
(
  'pyq-dbms-bcnf',
  'pyq',
  'CS502',
  'DBMS',
  'Unit 3 · Normalization',
  'Compare 3NF and BCNF with an example relation and lossless-join decomposition.',
  array['2020', '2022', '2023'],
  '10 Marks · Sec C',
  '88% G1 Forecast',
  null,
  4,
  true,
  'Tests functional dependency closure, candidate key identification, and why BCNF may sacrifice dependency preservation.',
  array[
    '3NF allows X -> Y if X is superkey OR Y is a prime attribute.',
    'BCNF strictly requires X to be a superkey for every non-trivial FD.',
    'Prove lossless join using intersection attribute superkey check.'
  ],
  'UTU_2022_CS502.pdf, Sec B Q3(a)'
),
(
  'pyq-cn-tcp',
  'pyq',
  'CS503',
  'Computer Networks',
  'Unit 4 · Transport Layer',
  'Illustrate TCP Congestion Control (Slow Start, Congestion Avoidance, Fast Recovery).',
  array['2018', '2021', '2023'],
  '5 Marks · Sec B',
  '84% G1 Forecast',
  null,
  2,
  true,
  'Covers cwnd growth phases, ssthresh updates on timeout vs triple duplicate ACK.',
  array[
    'Slow Start: cwnd doubles every RTT until reaching ssthresh.',
    'Congestion Avoidance: AIMD linear growth (+1 MSS per RTT).',
    'Timeout resets cwnd = 1 MSS; 3 dup ACKs trigger Fast Retransmit.'
  ],
  'UTU_2021_CS503.pdf, Sec B Q2(c)'
),
(
  'note-os-unit3',
  'note',
  'CS501',
  'Operating Systems',
  'Unit 3 · Deadlocks & Sync',
  'CS501 Unit 3 — Deadlocks, Semaphores & Classical Sync Problems',
  null,
  null,
  null,
  'Himani Pathak (CR Approved)',
  18,
  true,
  'Concise exam-oriented notes covering Coffman conditions, RAG cycles, Producer-Consumer, and Dining Philosophers.',
  array[
    'Includes 6 solved UTU numericals on Banker''s safety sequence.',
    'Clean pseudocode for wait()/signal() without busy waiting.',
    'Indexed in pgvector (42 chunks) for grounded AI citations.'
  ],
  'CS501_Unit3_Notes.pdf, p. 1–18'
),
(
  'note-dbms-norm',
  'note',
  'CS502',
  'DBMS',
  'Unit 3 · Normalization',
  'CS502 Unit 3 — Functional Dependencies & 1NF to BCNF Cheat Sheet',
  null,
  null,
  null,
  'Rahul Suthar (CR Approved)',
  14,
  true,
  'Step-by-step Armstrong axioms, canonical cover algorithm, and decomposition checklists.',
  array[
    'Attribute closure X+ shortcut for finding all candidate keys.',
    'Side-by-side 2NF / 3NF / BCNF decision table.',
    'Indexed in pgvector (36 chunks) for grounded AI citations.'
  ],
  'CS502_Unit3_DBMS.pdf, p. 1–14'
)
on conflict (slug) do nothing;
