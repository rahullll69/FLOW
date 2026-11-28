export interface AimlSubject {
  name: string;
  code: string;
  category: string;
}

export interface AimlSemester {
  id: 'Sem 1' | 'Sem 2' | 'Sem 3' | 'Sem 4' | 'Sem 5' | 'Sem 6' | 'Sem 7' | 'Sem 8';
  label: string;
  term: 'Odd' | 'Even';
  subjects: AimlSubject[];
}

export interface AimlYear {
  id: 'Year 1' | 'Year 2' | 'Year 3' | 'Year 4';
  label: string;
  semesters: AimlSemester[];
}

export const AIML_CURRICULUM: AimlYear[] = [
  {
    id: 'Year 1',
    label: '1st Year',
    semesters: [
      {
        id: 'Sem 1',
        label: 'Semester I (Odd)',
        term: 'Odd',
        subjects: [
          { name: 'Engineering Chemistry', code: 'AHT-002', category: 'BSC' },
          { name: 'Introduction to Engineering Mathematics', code: 'AHT-003', category: 'BSC' },
          { name: 'Basic Electronics Engineering', code: 'ECT-001', category: 'ESC' },
          { name: 'Basic Mechanical Engineering', code: 'MET-001', category: 'ESC' },
        ],
      },
      {
        id: 'Sem 2',
        label: 'Semester II (Even)',
        term: 'Even',
        subjects: [
          { name: 'Engineering Physics', code: 'AHT-001', category: 'BSC' },
          { name: 'Analytical Mathematics', code: 'AHT-005', category: 'BSC' },
          { name: 'Basic Electrical Engineering', code: 'EET-001', category: 'ESC' },
          { name: 'Programming for Problem Solving (C)', code: 'CST-001', category: 'ESC' },
        ],
      },
    ],
  },
  {
    id: 'Year 2',
    label: '2nd Year',
    semesters: [
      {
        id: 'Sem 3',
        label: 'Semester III (Odd)',
        term: 'Odd',
        subjects: [
          { name: 'Data Structures and Algorithms', code: 'CST-003', category: 'DC' },
          { name: 'Database Management Systems', code: 'CST-011', category: 'DC' },
          { name: 'Discrete Structures', code: 'CST-002', category: 'DC' },
          { name: 'Advanced Applied Mathematics', code: 'AHT-006', category: 'BSC' },
          { name: 'Digital Electronics', code: 'ECT-033', category: 'ESC' },
          { name: 'Technical Communication', code: 'AHT-007', category: 'HSC' },
          { name: 'Universal Human Values', code: 'AHT-008', category: 'HSC' },
        ],
      },
      {
        id: 'Sem 4',
        label: 'Semester IV (Even)',
        term: 'Even',
        subjects: [
          { name: 'Artificial Intelligence', code: 'CST-022', category: 'DC' },
          { name: 'Operating Systems', code: 'CST-023', category: 'DC' },
          { name: 'Computer Organization & Architecture', code: 'CST-007', category: 'DC' },
          { name: 'Advanced Applied Mathematics', code: 'AHT-006', category: 'BSC' },
          { name: 'Digital Electronics', code: 'ECT-033', category: 'ESC' },
          { name: 'Technical Communication', code: 'AHT-007', category: 'HSC' },
          { name: 'Universal Human Values', code: 'AHT-008', category: 'HSC' },
        ],
      },
    ],
  },
  {
    id: 'Year 3',
    label: '3rd Year',
    semesters: [
      {
        id: 'Sem 5',
        label: 'Semester V (Odd)',
        term: 'Odd',
        subjects: [
          { name: 'Formal Languages and Automata Theory', code: 'CST-009', category: 'DC' },
          { name: 'Machine Learning', code: 'CST-030', category: 'DC' },
          { name: 'Design & Analysis of Algorithms', code: 'CST-010', category: 'DC' },
          { name: 'Web Technology', code: 'CST-027', category: 'DE-1' },
          { name: 'Computer Graphics', code: 'CST-014', category: 'DE-1' },
          { name: 'Software Engineering', code: 'CST-015', category: 'DE-1' },
          { name: 'Real Time Systems', code: 'CST-018', category: 'DE-1' },
          { name: 'Genetic Algorithms and its Application', code: 'AIT-001', category: 'DE-2' },
          { name: 'Graph Theory', code: 'CST-013', category: 'DE-2' },
          { name: 'Digital Image Processing', code: 'CST-042', category: 'DE-2' },
          { name: 'Fuzzy Logic', code: 'CST-020', category: 'DE-2' },
        ],
      },
      {
        id: 'Sem 6',
        label: 'Semester VI (Even)',
        term: 'Even',
        subjects: [
          { name: 'Computer Networks', code: 'CST-021', category: 'DC' },
          { name: 'Compiler Design', code: 'CST-012', category: 'DC' },
          { name: 'Data Science', code: 'CST-034', category: 'DC' },
          { name: 'Data Mining', code: 'CST-032', category: 'DE-3' },
          { name: 'Human Computer Interaction', code: 'AIT-002', category: 'DE-3' },
          { name: 'Natural Language Processing', code: 'CST-038', category: 'DE-3' },
          { name: 'Internet of Things', code: 'CST-024', category: 'DE-3' },
          { name: 'Total Quality Management', code: 'AHT-011', category: 'OE-1' },
          { name: 'Managing E-Commerce and Digital Communication', code: 'AHT-012', category: 'OE-1' },
          { name: 'Industrial Safety and Hazard Management', code: 'AHT-013', category: 'OE-1' },
        ],
      },
    ],
  },
  {
    id: 'Year 4',
    label: '4th Year',
    semesters: [
      {
        id: 'Sem 7',
        label: 'Semester VII (Odd)',
        term: 'Odd',
        subjects: [
          { name: 'Rural Development, Administration and Planning', code: 'AHT-015', category: 'HSMC-1' },
          { name: 'Project Management & Entrepreneurship', code: 'AHT-016', category: 'HSMC-2' },
          { name: 'Nature Inspired Computing', code: 'AIT-003', category: 'DE-4' },
          { name: 'Cloud Computing Architecture', code: 'CST-037', category: 'DE-4' },
          { name: 'Cryptography & Network Security', code: 'CST-035', category: 'DE-4' },
          { name: 'Distributed Systems', code: 'CST-019', category: 'DE-4' },
          { name: 'Pattern Recognition', code: 'AIT-004', category: 'DE-5' },
          { name: 'Deep Learning', code: 'AIT-005', category: 'DE-5' },
          { name: 'Augmented Reality', code: 'CST-026', category: 'DE-5' },
          { name: 'Application of AI in Industry', code: 'AIT-006', category: 'DE-5' },
          { name: 'Computer Network (OE-2)', code: 'CSO-051', category: 'OE-2' },
        ],
      },
      {
        id: 'Sem 8',
        label: 'Semester VIII (Even)',
        term: 'Even',
        subjects: [
          { name: 'Project Management & Entrepreneurship', code: 'AHT-016', category: 'HSMC-2' },
          { name: 'Rural Development, Administration and Planning', code: 'AHT-015', category: 'HSMC-1' },
          { name: 'Blockchain', code: 'CST-033', category: 'DE-6' },
          { name: 'Big Data Analytics', code: 'CST-043', category: 'DE-6' },
          { name: 'Robotics and its Applications', code: 'AIT-007', category: 'DE-6' },
          { name: 'Information Retrieval', code: 'AIT-008', category: 'DE-6' },
          { name: 'Software Engineering (OE-3)', code: 'CSO-052', category: 'OE-3' },
          { name: 'Object Oriented Programming (OE-4)', code: 'CSO-053', category: 'OE-4' },
        ],
      },
    ],
  },
];

export function getYearForSemester(semester: string): AimlYear['id'] {
  for (const y of AIML_CURRICULUM) {
    if (y.semesters.some((s) => s.id === semester)) return y.id;
  }
  return 'Year 1';
}

export function getSemestersForYear(yearId: string): AimlSemester[] {
  return AIML_CURRICULUM.find((y) => y.id === yearId)?.semesters || [];
}

export function getSubjectsForSemester(semesterId: string): AimlSubject[] {
  for (const y of AIML_CURRICULUM) {
    const sem = y.semesters.find((s) => s.id === semesterId);
    if (sem) return sem.subjects;
  }
  return [];
}

export function getAllAimlSubjects(): AimlSubject[] {
  const seen = new Set<string>();
  const list: AimlSubject[] = [];
  for (const y of AIML_CURRICULUM) {
    for (const s of y.semesters) {
      for (const sub of s.subjects) {
        const key = `${sub.code}:${sub.name}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push(sub);
        }
      }
    }
  }
  return list;
}
