import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Printer,
  Eye,
  EyeOff,
  ExternalLink,
  Mail,
  Phone,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { IconBrandGithub, IconBrandLinkedin } from '@tabler/icons-react';
import SEO from '../components/SEO';
import {
  RESUME_PROFILE,
  RESUME_EDUCATION,
  RESUME_EXPERIENCE,
  RESUME_PROJECTS,
  RESUME_SKILLS,
  RESUME_COURSES,
  RESUME_RESPONSIBILITIES,
} from '../data/resumeData';

type CourseTab = 'all' | 'core' | 'others';

const SECTION_LINKS = [
  { id: 'summary', label: 'Summary' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills & Courses' },
  { id: 'positions', label: 'Responsibilities' },
];

export default function Resume() {
  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [courseTab, setCourseTab] = useState<CourseTab>('all');

  const toggleSkill = (skill: string) => {
    setActiveSkill((prev) => (prev === skill ? null : skill));
  };

  const matchesSkill = (keywords: string[], tools: string[] = [], textBlocks: string[] = []) => {
    if (!activeSkill) return true;
    const needle = activeSkill.toLowerCase();
    const haystack = [...keywords, ...tools, ...textBlocks].join(' ').toLowerCase();
    if (needle === 'c/c++') {
      return haystack.includes('c++') || /\bc\b/.test(haystack) || keywords.includes('C/C++');
    }
    if (needle === 'reactjs') {
      return haystack.includes('react');
    }
    if (needle === 'tailwindcss') {
      return haystack.includes('tailwind');
    }
    return haystack.includes(needle);
  };

  const displayedCourses =
    courseTab === 'core'
      ? RESUME_COURSES.core.map((name) => ({ name, group: 'Core' as const }))
      : courseTab === 'others'
        ? RESUME_COURSES.others.map((name) => ({ name, group: 'Foundation' as const }))
        : [
            ...RESUME_COURSES.core.map((name) => ({ name, group: 'Core' as const })),
            ...RESUME_COURSES.others.map((name) => ({ name, group: 'Foundation' as const })),
          ];

  return (
    <>
      <SEO
        title="Resume — Curriculum Vitae"
        description="Official Curriculum Vitae of Jagnoor Singh Marok: B.Tech CSE at NIT Jalandhar, AI/ML & Research Internships, and Engineering Projects."
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        className="container mx-auto px-4 md:px-8 pb-16 relative"
      >
        {/* Masthead */}
        <header className="pt-8 pb-6 border-b-[3px] border-double border-[var(--ink)]">
          <div className="text-center text-[10px] font-mono tracking-[0.25em] uppercase text-[var(--muted)] mb-2">
            Special Supplement &bull; Official Academic &amp; Engineering Dossier
          </div>
          <h1 className="font-serif font-black text-4xl sm:text-5xl md:text-7xl lg:text-8xl tracking-[-0.03em] text-center uppercase leading-[0.95]">
            Curriculum Vitae
          </h1>
          <div className="mt-4 border-y border-[var(--ghost)] py-2.5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10px] md:text-xs font-mono uppercase tracking-[0.15em] text-[var(--ink)]">
            <span>{RESUME_PROFILE.name}</span>
            <span className="text-[var(--ghost)] hidden sm:inline">|</span>
            <span>Roll No. {RESUME_PROFILE.rollNumber}</span>
            <span className="text-[var(--ghost)] hidden sm:inline">|</span>
            <span className="text-[var(--accent)] font-bold">{RESUME_PROFILE.shortInstitution} &bull; B.Tech CSE</span>
          </div>

          {/* Direct Contact & Action Strip */}
          <div className="mt-5 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] font-mono text-[var(--muted)]">
              <a
                href={`tel:${RESUME_PROFILE.phone}`}
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
              >
                <Phone size={12} />
                <span>{RESUME_PROFILE.phone}</span>
              </a>
              <a
                href={`mailto:${RESUME_PROFILE.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
              >
                <Mail size={12} />
                <span>{RESUME_PROFILE.email}</span>
              </a>
              <a
                href={RESUME_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
              >
                <IconBrandGithub size={13} />
                <span>GitHub</span>
              </a>
              <a
                href={RESUME_PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
              >
                <IconBrandLinkedin size={13} />
                <span>LinkedIn</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 no-print">
              <a
                href={RESUME_PROFILE.pdfPath}
                download="Jagnoor_Singh_Marok_Resume.pdf"
                className="btn-action primary inline-flex items-center gap-2"
              >
                <Download size={13} />
                <span>Download PDF</span>
              </a>
              <button
                type="button"
                onClick={() => setShowPdfPreview((prev) => !prev)}
                className="btn-action inline-flex items-center gap-2"
              >
                {showPdfPreview ? <EyeOff size={13} /> : <Eye size={13} />}
                <span>{showPdfPreview ? 'Hide PDF' : 'Preview PDF'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-action inline-flex items-center gap-2"
              >
                <Printer size={13} />
                <span>Print</span>
              </button>
              <Link to="/contact" className="btn-action accent inline-flex items-center gap-2">
                <span>Contact</span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>
        </header>

        {/* Collapsible Original PDF Preview */}
        <AnimatePresence>
          {showPdfPreview && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-b-2 border-[var(--rule)] bg-[var(--paper2)] no-print"
            >
              <div className="p-4 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-2 border-b border-[var(--ghost)]">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-bold">
                      Facsimile Edition
                    </span>
                    <h2 className="font-serif font-bold text-lg text-[var(--ink)]">
                      Original Typeset Document (resume.pdf)
                    </h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <a
                      href={RESUME_PROFILE.pdfPath}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4 inline-flex items-center gap-1"
                    >
                      <span>Open Full Tab</span>
                      <ExternalLink size={11} />
                    </a>
                    <button
                      type="button"
                      onClick={() => setShowPdfPreview(false)}
                      aria-label="Close PDF preview"
                      className="p-1.5 border border-[var(--rule)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)] transition-colors cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>
                <div className="w-full h-[72vh] min-h-[480px] border border-[var(--rule)] bg-[var(--paper)]">
                  <iframe
                    src={`${RESUME_PROFILE.pdfPath}#view=FitH`}
                    title="Jagnoor Singh Marok Resume PDF"
                    className="w-full h-full"
                  />
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Edition Index / Section Jump Bar */}
        <div className="border-b border-[var(--rule)] py-2.5 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--muted)] mr-2">
              Index:
            </span>
            {SECTION_LINKS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="font-mono text-[10px] uppercase tracking-[0.12em] px-2.5 py-1 border border-transparent hover:border-[var(--rule)] hover:bg-[var(--paper2)] text-[var(--ink)] transition-colors"
              >
                {sec.label}
              </a>
            ))}
          </div>

          {activeSkill && (
            <div className="flex items-center gap-2 bg-[var(--paper2)] border border-[var(--accent)] px-3 py-1">
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent)] font-bold">
                Spotlight: {activeSkill}
              </span>
              <button
                type="button"
                onClick={() => setActiveSkill(null)}
                className="text-[var(--accent)] hover:text-[var(--ink)] cursor-pointer"
                aria-label="Clear skill spotlight"
              >
                <X size={12} />
              </button>
            </div>
          )}
        </div>

        {/* Section 0: Lead Summary & Candidate Particulars */}
        <section
          id="summary"
          className="scroll-mt-28 grid grid-cols-1 lg:grid-cols-[2fr_1fr] border-b-2 border-[var(--rule)]"
        >
          <div className="py-8 lg:pr-8 lg:border-r border-[var(--rule)]">
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--accent)] font-bold mb-2">
              Editorial Lead &bull; Profile Summary
            </div>
            <h2 className="font-serif font-black text-3xl md:text-4xl leading-[1.08] tracking-[-0.02em] mb-5">
              AI/ML Engineer &amp; Software Systems Builder
            </h2>
            <p className="font-fell text-[1.1rem] leading-[1.78] text-justify text-[var(--ink)]">
              <span className="font-serif font-black text-6xl leading-[0.8] float-left mr-2.5 mt-1 text-[var(--accent)]">
                C
              </span>
              {RESUME_PROFILE.summary.slice(1)}
            </p>
          </div>

          <aside className="py-8 lg:pl-8 border-t lg:border-t-0 border-[var(--rule)]">
            <div className="border-2 border-[var(--rule)] bg-[var(--paper2)] p-5">
              <h3 className="font-serif font-bold text-lg uppercase tracking-wider border-b border-[var(--ghost)] pb-2 mb-4">
                Candidate Particulars
              </h3>
              <dl className="space-y-3 text-xs font-mono">
                <div className="flex justify-between gap-4 border-b border-dotted border-[var(--ghost)] pb-2">
                  <dt className="uppercase text-[var(--muted)] tracking-wider">Degree</dt>
                  <dd className="text-right font-bold text-[var(--ink)]">B.Tech CSE</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-dotted border-[var(--ghost)] pb-2">
                  <dt className="uppercase text-[var(--muted)] tracking-wider">Institution</dt>
                  <dd className="text-right text-[var(--ink)]">NIT Jalandhar</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-dotted border-[var(--ghost)] pb-2">
                  <dt className="uppercase text-[var(--muted)] tracking-wider">Roll No.</dt>
                  <dd className="text-right text-[var(--ink)]">{RESUME_PROFILE.rollNumber}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-dotted border-[var(--ghost)] pb-2">
                  <dt className="uppercase text-[var(--muted)] tracking-wider">Cohort</dt>
                  <dd className="text-right text-[var(--ink)]">2022–2026</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="uppercase text-[var(--muted)] tracking-wider">CGPA</dt>
                  <dd className="text-right font-bold text-[var(--accent)]">7.15</dd>
                </div>
              </dl>
            </div>
          </aside>
        </section>

        {/* Section I: Experience */}
        <section id="experience" className="scroll-mt-28 py-10 border-b-2 border-[var(--rule)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8 pb-3 border-b border-[var(--ghost)]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-bold">
                Section I &bull; Field Dispatches
              </div>
              <h2 className="font-serif font-black text-3xl md:text-4xl tracking-tight uppercase">
                Experience
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--muted)]">
              Internships &amp; Applied Research
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {RESUME_EXPERIENCE.map((exp, idx) => {
              const isMatch = matchesSkill(exp.keywords, [], [exp.role, exp.company, ...exp.bullets]);
              return (
                <article
                  key={exp.id}
                  className={`border-2 p-6 transition-all duration-200 ${
                    activeSkill
                      ? isMatch
                        ? 'border-[var(--accent)] bg-[var(--paper2)] shadow-sm'
                        : 'border-[var(--ghost)] opacity-45'
                      : 'border-[var(--rule)] bg-[var(--paper2)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-[var(--ghost)]">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-bold">
                      Dispatch 0{idx + 1} &bull; {exp.location}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.15em] px-2 py-0.5 border border-[var(--rule)] text-[var(--ink)] bg-[var(--paper)]">
                      {exp.period}
                    </span>
                  </div>

                  <h3 className="font-serif font-black text-2xl leading-tight text-[var(--ink)]">
                    {exp.company}
                  </h3>
                  <div className="font-fell italic text-lg text-[var(--muted)] mb-4">
                    {exp.role}
                  </div>

                  <ul className="space-y-2.5 font-fell text-[1rem] leading-[1.65] text-[var(--ink)]">
                    {exp.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5">
                        <span className="text-[var(--accent)] font-mono text-xs mt-1 select-none">
                          &diams;
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section II: Projects */}
        <section id="projects" className="scroll-mt-28 py-10 border-b-2 border-[var(--rule)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8 pb-3 border-b border-[var(--ghost)]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-bold">
                Section II &bull; Technical Monographs
              </div>
              <h2 className="font-serif font-black text-3xl md:text-4xl tracking-tight uppercase">
                Projects
              </h2>
            </div>
            <Link
              to="/press"
              className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--ink)] hover:text-[var(--accent)] underline underline-offset-4 no-print"
            >
              View Press Room Archive &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {RESUME_PROJECTS.map((project, idx) => {
              const isMatch = matchesSkill(
                project.keywords,
                project.tools,
                [project.title, ...project.bullets]
              );
              return (
                <article
                  key={project.id}
                  className={`flex flex-col border-2 p-6 transition-all duration-200 ${
                    activeSkill
                      ? isMatch
                        ? 'border-[var(--accent)] bg-[var(--paper2)] shadow-sm'
                        : 'border-[var(--ghost)] opacity-45'
                      : 'border-[var(--rule)] bg-[var(--paper)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[var(--ghost)]">
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
                      Monograph 0{idx + 1}
                      {project.tag ? ` · ${project.tag}` : ''}
                    </span>
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--accent)] hover:text-[var(--ink)] font-bold underline decoration-dotted underline-offset-4"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight size={12} />
                    </a>
                  </div>

                  <h3 className="font-serif font-black text-2xl leading-tight mb-3 text-[var(--ink)]">
                    {project.title}
                  </h3>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.tools.map((tool) => (
                      <span
                        key={tool}
                        className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 border border-[var(--ghost)] bg-[var(--paper2)] text-[var(--ink)]"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>

                  <ul className="space-y-2.5 font-fell text-[0.98rem] leading-[1.6] text-[var(--ink)] mt-auto">
                    {project.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2">
                        <span className="text-[var(--accent)] font-mono text-xs mt-1 select-none">
                          &mdash;
                        </span>
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* Section III: Education */}
        <section id="education" className="scroll-mt-28 py-10 border-b-2 border-[var(--rule)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8 pb-3 border-b border-[var(--ghost)]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-bold">
                Section III &bull; Scholastic Ledger
              </div>
              <h2 className="font-serif font-black text-3xl md:text-4xl tracking-tight uppercase">
                Education
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--muted)]">
              Academic Credentials
            </span>
          </div>

          {/* Desktop Ledger Table */}
          <div className="hidden md:block border-2 border-[var(--rule)] overflow-x-auto bg-[var(--paper2)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b-2 border-[var(--rule)] bg-[var(--ink)] text-[var(--paper)] font-mono text-[10px] uppercase tracking-[0.18em]">
                  <th className="py-3 px-4">Degree</th>
                  <th className="py-3 px-4">Institute</th>
                  <th className="py-3 px-4">Board / University</th>
                  <th className="py-3 px-4">CGPA / Percentage</th>
                  <th className="py-3 px-4 text-right">Year</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--ghost)]">
                {RESUME_EDUCATION.map((edu) => (
                  <tr key={edu.degree} className="hover:bg-[var(--paper3)] transition-colors">
                    <td className="py-4 px-4 font-serif font-bold text-lg text-[var(--ink)]">
                      {edu.degree}
                    </td>
                    <td className="py-4 px-4 font-fell text-base text-[var(--ink)]">
                      {edu.institute}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
                      {edu.boardOrUniversity}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs font-bold text-[var(--accent)]">
                      {edu.score}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-right text-[var(--ink)]">
                      {edu.year}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {RESUME_EDUCATION.map((edu) => (
              <div
                key={edu.degree}
                className="border-2 border-[var(--rule)] bg-[var(--paper2)] p-4"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h3 className="font-serif font-bold text-lg text-[var(--ink)]">{edu.degree}</h3>
                  <span className="font-mono text-[10px] px-2 py-0.5 border border-[var(--rule)] bg-[var(--paper)]">
                    {edu.year}
                  </span>
                </div>
                <p className="font-fell text-base text-[var(--ink)] mb-2">{edu.institute}</p>
                <div className="flex items-center justify-between text-xs font-mono pt-2 border-t border-dotted border-[var(--ghost)]">
                  <span className="text-[var(--muted)]">{edu.boardOrUniversity}</span>
                  <span className="font-bold text-[var(--accent)]">{edu.score}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section IV: Technical Skills & Key Courses Taken */}
        <section
          id="skills"
          className="scroll-mt-28 py-10 border-b-2 border-[var(--rule)] grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          {/* Left: Technical Skills */}
          <div className="lg:col-span-5">
            <div className="mb-6 pb-3 border-b border-[var(--ghost)]">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-bold">
                Section IV &bull; Technical Arsenal
              </div>
              <h2 className="font-serif font-black text-3xl tracking-tight uppercase">
                Technical Skills
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--muted)] mt-1 no-print">
                Click any skill to spotlight matching experience &amp; projects
              </p>
            </div>

            <div className="space-y-6">
              {RESUME_SKILLS.map((group) => (
                <div key={group.category} className="border border-[var(--rule)] p-4 bg-[var(--paper2)]">
                  <h3 className="font-serif font-bold text-base uppercase tracking-wider border-b border-[var(--ghost)] pb-1.5 mb-3">
                    {group.category}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((skill) => {
                      const isSelected = activeSkill === skill;
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => toggleSkill(skill)}
                          className={`font-mono text-[11px] px-2.5 py-1 border transition-all duration-150 cursor-pointer ${
                            isSelected
                              ? 'bg-[var(--accent)] text-[var(--paper)] border-[var(--accent)] font-bold'
                              : 'bg-[var(--paper)] text-[var(--ink)] border-[var(--ghost)] hover:border-[var(--ink)]'
                          }`}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Key Courses Taken */}
          <div className="lg:col-span-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 pb-3 border-b border-[var(--ghost)]">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-bold">
                  Curriculum Index
                </div>
                <h2 className="font-serif font-black text-3xl tracking-tight uppercase">
                  Key Courses Taken
                </h2>
              </div>

              <div className="flex items-center border border-[var(--rule)] self-start sm:self-auto no-print">
                {(
                  [
                    { id: 'all', label: `All (${RESUME_COURSES.core.length + RESUME_COURSES.others.length})` },
                    { id: 'core', label: `Core (${RESUME_COURSES.core.length})` },
                    { id: 'others', label: `Others (${RESUME_COURSES.others.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCourseTab(tab.id)}
                    className={`font-mono text-[10px] uppercase tracking-wider px-3 py-1.5 cursor-pointer transition-colors border-r last:border-r-0 border-[var(--ghost)] ${
                      courseTab === tab.id
                        ? 'bg-[var(--ink)] text-[var(--paper)]'
                        : 'bg-transparent text-[var(--ink)] hover:bg-[var(--paper2)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {displayedCourses.map((course) => (
                <div
                  key={course.name}
                  className="flex items-center justify-between gap-3 border border-[var(--ghost)] bg-[var(--paper2)] px-3.5 py-2.5"
                >
                  <span className="font-fell text-[0.98rem] text-[var(--ink)] leading-snug">
                    {course.name}
                  </span>
                  <span
                    className={`font-mono text-[9px] uppercase tracking-widest px-1.5 py-0.5 border flex-shrink-0 ${
                      course.group === 'Core'
                        ? 'border-[var(--accent)] text-[var(--accent)]'
                        : 'border-[var(--ghost)] text-[var(--muted)]'
                    }`}
                  >
                    {course.group}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section V: Positions of Responsibility */}
        <section id="positions" className="scroll-mt-28 pt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8 pb-3 border-b border-[var(--ghost)]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent)] font-bold">
                Section V &bull; Campus &amp; Society Appointments
              </div>
              <h2 className="font-serif font-black text-3xl md:text-4xl tracking-tight uppercase">
                Positions of Responsibility
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[var(--muted)]">
              NIT Jalandhar
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {RESUME_RESPONSIBILITIES.map((item) => (
              <div
                key={item.organization}
                className="border-2 border-[var(--rule)] bg-[var(--paper2)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--accent)] font-bold mb-1">
                    {item.role}
                  </div>
                  <h3 className="font-serif font-bold text-xl text-[var(--ink)]">
                    {item.organization}
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] px-3 py-1 border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] self-start sm:self-center whitespace-nowrap">
                  {item.period}
                </span>
              </div>
            ))}
          </div>
        </section>

        <div className="rule-ornament">— ✦ ✦ ✦ —</div>
      </motion.div>
    </>
  );
}

