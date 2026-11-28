export interface ServerQuestion {
  id: string;
  subject: string;
  unit: string;
  source: 'PYQ · UTU 2023' | 'PYQ · UTU 2021' | 'AI · Notes Grounded';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  citation: string;
  difficulty: 'medium' | 'hard';
}

export const SERVER_QUESTIONS: ServerQuestion[] = [
  {
    id: 'q1',
    subject: 'Operating Systems',
    unit: 'Unit 3 · Deadlocks',
    source: 'PYQ · UTU 2023',
    question: "In Banker's Algorithm, how is the Need matrix for process i calculated?",
    options: [
      'Need[i] = Max[i] - Allocation[i]',
      'Need[i] = Allocation[i] - Max[i]',
      'Need[i] = Available + Allocation[i]',
      'Need[i] = Max[i] + Available',
    ],
    correctIndex: 0,
    explanation: 'Need[i] represents remaining resource demand: Max[i] minus currently held Allocation[i].',
    citation: 'CS501_Unit3_Notes.pdf, p. 14',
    difficulty: 'medium',
  },
  {
    id: 'q2',
    subject: 'Operating Systems',
    unit: 'Unit 4 · Virtual Memory',
    source: 'PYQ · UTU 2021',
    question: "Which page replacement algorithm can suffer from Belady's Anomaly?",
    options: [
      'Least Recently Used (LRU)',
      'Optimal Page Replacement',
      'First-In, First-Out (FIFO)',
      'Least Frequently Used (LFU) stack variant',
    ],
    correctIndex: 2,
    explanation: 'FIFO is not a stack algorithm, so adding more frames can paradoxically increase page faults.',
    citation: 'CS501_Unit4_Memory.pdf, p. 6',
    difficulty: 'medium',
  },
  {
    id: 'q3',
    subject: 'DBMS',
    unit: 'Unit 3 · Normalization',
    source: 'PYQ · UTU 2023',
    question: 'Which normal form strictly requires that for every non-trivial FD X → Y, X must be a superkey?',
    options: ['1NF', '2NF', '3NF', 'BCNF'],
    correctIndex: 3,
    explanation: 'BCNF removes the 3NF prime-attribute exception so every determinant X must be a superkey.',
    citation: 'CS502_Unit3_DBMS.pdf, p. 22',
    difficulty: 'medium',
  },
  {
    id: 'q4',
    subject: 'DBMS',
    unit: 'Unit 4 · Transactions',
    source: 'AI · Notes Grounded',
    question: 'Which schedule property guarantees equivalence to some serial execution order of transactions?',
    options: [
      'Conflict Serializability',
      'Dirty Read Freedom only',
      'Blind Write Elimination',
      'Two-Phase Commit',
    ],
    correctIndex: 0,
    explanation: 'A schedule is conflict-serializable iff its precedence (serialization) graph is acyclic.',
    citation: 'CS502_Unit4_Tx.pdf, p. 11',
    difficulty: 'medium',
  },
  {
    id: 'q5',
    subject: 'Computer Networks',
    unit: 'Unit 4 · Transport Layer',
    source: 'PYQ · UTU 2021',
    question: 'During TCP Slow Start, how does the congestion window (cwnd) grow per RTT before reaching ssthresh?',
    options: [
      'Linearly by 1 MSS per RTT',
      'Exponentially (doubles every RTT)',
      'Stays constant until timeout',
      'Halves on every ACK',
    ],
    correctIndex: 1,
    explanation: 'Slow Start increases cwnd by 1 MSS for each ACK received, effectively doubling cwnd every RTT.',
    citation: 'CS503_Unit4_TCP.pdf, p. 17',
    difficulty: 'medium',
  },
  {
    id: 'q6',
    subject: 'Computer Networks',
    unit: 'Unit 4 · Transport Layer',
    source: 'PYQ · UTU 2023',
    question: 'Upon receiving 3 duplicate ACKs, TCP Fast Recovery sets cwnd to:',
    options: [
      '1 MSS',
      'ssthresh (which is cwnd / 2)',
      '2 × ssthresh',
      '0 MSS',
    ],
    correctIndex: 1,
    explanation: 'Unlike timeout (which resets cwnd to 1 MSS), Fast Recovery sets ssthresh = cwnd/2 and cwnd = ssthresh.',
    citation: 'CS503_Unit4_TCP.pdf, p. 19',
    difficulty: 'hard',
  },
  {
    id: 'q7',
    subject: 'Operating Systems',
    unit: 'Unit 3 · Deadlocks',
    source: 'PYQ · UTU 2023',
    question: 'Which of the following is NOT one of the four Coffman conditions for deadlock?',
    options: [
      'Mutual Exclusion',
      'Hold and Wait',
      'Preemption',
      'Circular Wait',
    ],
    correctIndex: 2,
    explanation: 'The four Coffman conditions are Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait.',
    citation: 'CS501_Unit3_Notes.pdf, p. 4',
    difficulty: 'medium',
  },
  {
    id: 'q8',
    subject: 'DBMS',
    unit: 'Unit 3 · Normalization',
    source: 'AI · Notes Grounded',
    question: 'Which normal form eliminates partial functional dependencies on a composite primary key?',
    options: ['1NF', '2NF', '3NF', '4NF'],
    correctIndex: 1,
    explanation: 'Second Normal Form (2NF) requires 1NF plus no partial dependency of any non-prime attribute on a proper subset of a candidate key.',
    citation: 'CS502_Unit3_DBMS.pdf, p. 16',
    difficulty: 'medium',
  },
];
