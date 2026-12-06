export interface EducationEntry {
  degree: string;
  institute: string;
  boardOrUniversity: string;
  score: string;
  year: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  keywords: string[];
  bullets: string[];
}

export interface ProjectEntry {
  id: string;
  title: string;
  tag?: string;
  tools: string[];
  githubUrl: string;
  keywords: string[];
  bullets: string[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface ResponsibilityEntry {
  role: string;
  organization: string;
  period: string;
}

export const RESUME_PROFILE = {
  name: 'Jagnoor Singh Marok',
  rollNumber: '22103078',
  degreeTitle: 'Bachelor of Technology in Computer Science and Engineering',
  institution: 'Dr. B. R. Ambedkar National Institute of Technology, Jalandhar',
  shortInstitution: 'NIT Jalandhar',
  phone: '+91-9814078213',
  email: 'jagnoormarok@gmail.com',
  githubUrl: 'https://github.com/JagnoorMarok',
  linkedinUrl: 'https://www.linkedin.com/in/jagnoor-singh-marok-534545259',
  pdfPath: '/resume.pdf',
  summary:
    'Computer Science graduate from NIT Jalandhar with internship experience in Artificial Intelligence, Machine Learning, and software development. Experienced in developing Transformer-based neural compression models, research-oriented software systems, and intelligent applications. Passionate about building scalable AI solutions and solving real-world engineering problems.',
};

export const RESUME_EDUCATION: EducationEntry[] = [
  {
    degree: 'B.Tech CSE',
    institute: 'National Institute of Technology, Jalandhar',
    boardOrUniversity: 'NIT Jalandhar',
    score: '7.15 CGPA',
    year: '2022–2026',
  },
  {
    degree: 'Senior Secondary',
    institute: 'Eklavya School, Jalandhar',
    boardOrUniversity: 'CBSE',
    score: '89.33%',
    year: '2022',
  },
  {
    degree: 'Matriculation',
    institute: 'Eklavya School, Jalandhar',
    boardOrUniversity: 'CBSE',
    score: '91.67%',
    year: '2020',
  },
];

export const RESUME_EXPERIENCE: ExperienceEntry[] = [
  {
    id: 'a2it',
    company: 'A2IT',
    role: 'AI/ML Intern',
    location: 'Mohali',
    period: 'June 2025 – August 2025',
    keywords: ['Python', 'TensorFlow', 'Jupyter', 'NumPy', 'Git', 'GitHub'],
    bullets: [
      'Developed a Transformer-based neural compression system for efficient data compression and reconstruction.',
      'Designed and implemented an encoder-decoder architecture capable of compressing data while preserving reconstruction fidelity.',
      'Researched deep learning-based compression techniques and optimized model performance for improved compression efficiency.',
      'Collaborated with the AI team to prototype intelligent neural compression solutions using modern deep learning methodologies.',
    ],
  },
  {
    id: 'iith',
    company: 'Indian Institute of Technology, Hyderabad',
    role: 'Research Intern',
    location: 'Hyderabad',
    period: 'Dec 2023 – Jan 2024',
    keywords: ['Python', 'NumPy', 'OpenCV', 'Linux', 'Windows', 'Git'],
    bullets: [
      'Developed a GUI for studying the impact of various stimuli on biosignals.',
      'Programmed a multi-modal data acquisition system using the Biosignals Plux device with parallel processing, improving execution speed by approximately 50%.',
      'Collaborated in a four-member research team to design an intuitive interface for real-time biosignal acquisition and analysis.',
    ],
  },
];

export const RESUME_PROJECTS: ProjectEntry[] = [
  {
    id: 'recommendation-system',
    title: 'Recommendation System',
    tag: 'Minor Project',
    tools: ['Python', 'TensorFlow', 'Pandas', 'Scikit-learn'],
    githubUrl: 'https://github.com/JagnoorMarok/Recommender-System',
    keywords: ['Python', 'TensorFlow', 'Pandas', 'NumPy', 'Jupyter', 'Git', 'GitHub'],
    bullets: [
      'Developed a Context-Dependent DEA-based recommendation system for personalized learning strategies.',
      'Implemented the research paper "A Recommendation System for Effective Learning Strategies: An Integrated Approach Using Context-Dependent DEA" published in Expert Systems With Applications, Vol. 211 (2023).',
      'Designed a Clustering Hierarchical Progressive Improvement (CHPI) model to identify personalized learning patterns and improve student learning efficiency.',
    ],
  },
  {
    id: 'netflix-clone',
    title: 'Netflix Clone',
    tools: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS'],
    githubUrl: 'https://github.com/JagnoorMarok/Netflix-Clone',
    keywords: ['TypeScript', 'JavaScript', 'Next.js', 'ReactJS', 'TailwindCSS', 'NodeJS', 'Git', 'GitHub'],
    bullets: [
      'Developed a responsive Netflix-inspired movie streaming application using Next.js and React.',
      'Integrated TMDB API for dynamic movie information and implemented Google Authentication using NextAuth.js.',
      'Added bookmarking functionality for favorite movies and actors while creating a modern responsive user interface with Tailwind CSS.',
    ],
  },
  {
    id: 'minesweeper',
    title: 'MineSweeper',
    tools: ['Python', 'Pygame'],
    githubUrl: 'https://github.com/JagnoorMarok/MineSweeper',
    keywords: ['Python', 'Git', 'GitHub'],
    bullets: [
      'Developed a fully functional desktop implementation of the classic Minesweeper game using Python and Pygame.',
      'Designed a modular architecture consisting of Board, GUI, and Leaderboard classes for better maintainability.',
      'Implemented score tracking, leaderboard management, and interactive gameplay mechanics to provide a complete gaming experience.',
    ],
  },
];

export const RESUME_SKILLS: SkillGroup[] = [
  {
    category: 'Programming Languages',
    items: ['C/C++', 'Python', 'JavaScript', 'TypeScript', 'PHP', 'C#', 'R', 'Lua'],
  },
  {
    category: 'Tools & Frameworks',
    items: [
      'Jupyter',
      'Django',
      'NodeJS',
      'ReactJS',
      'Next.js',
      'TailwindCSS',
      'NumPy',
      'Pandas',
      'TensorFlow',
      'OpenCV',
      'SQL',
      'MongoDB',
      'AWS',
      'Git',
      'GitHub',
    ],
  },
  {
    category: 'Operating Systems',
    items: ['Windows', 'Linux', 'Android'],
  },
];

export const RESUME_COURSES = {
  core: [
    'Computer Programming (C)',
    'Engineering Graphics',
    'Data Structures and Algorithms',
    'Digital Logic Design',
    'Object-Oriented Programming (C++)',
    'Computer Organization and Architecture',
    'Operating Systems',
    'Database Management Systems',
    'Algorithms (Design and Analysis)',
    'Theory of Computation',
    'Computer Networks',
    'Software Engineering',
    'Web Technologies',
    'Compiler Design',
    'Artificial Intelligence',
    'Network Security',
  ],
  others: [
    'Engineering Mathematics',
    'Engineering Physics',
    'Engineering Chemistry',
    'Basic Electrical and Electronics Engineering',
    'Environmental Science',
    'Discrete Mathematics',
    'Microprocessors and Microcontrollers',
  ],
};

export const RESUME_RESPONSIBILITIES: ResponsibilityEntry[] = [
  {
    role: 'Member',
    organization: 'OpenGeest Club, NIT Jalandhar',
    period: '2023 – Present',
  },
  {
    role: 'Member',
    organization: 'CSE Alumni Relations Club, NIT Jalandhar',
    period: '2023 – Present',
  },
];

