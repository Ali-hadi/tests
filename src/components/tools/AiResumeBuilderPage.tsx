// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import './AiResumeBuilderPage.css';
import { RESUME_FONT_PRESETS, resumeFontFamily, resumeFontUrl, resumeFontLink } from './resume-fonts';
import { ADDITIONAL_TEMPLATE_PRESETS, findProResumeTemplate, PRO_RESUME_CSS, buildProResumeMarkup, buildProResumePrintHtml, buildResumeThumbnail } from './resume-pro-templates';
import { callGeminiTool } from '@/lib/gemini-client';
import { 
  Sparkles, FileText, LayoutDashboard, Briefcase, CheckCircle, 
  Trash2, Plus, Download, Edit2, RotateCcw, AlertCircle, 
  Search, Shield, Layers, Award, Terminal, Compass, 
  TrendingUp, Users, Settings, User, Mail, Phone, MapPin, 
  Globe, Link2, BookOpen, MessageSquare, ChevronRight, Zap, 
  Sliders, Copy, RefreshCw, ZoomIn, ZoomOut, Check,
  Lock, Eye, BarChart2, Star, Calendar, Folder, FileCheck, CheckCircle2, X, Upload, Printer
} from 'lucide-react';

const INITIAL_RESUME_DATA = {
  personalInfo: {
    fullName: "Alexander Mercer",
    jobTitle: "Senior Staff AI Engineer",
    email: "alexander.mercer@innovate.ai",
    phone: "+1 (555) 019-2834",
    location: "San Francisco, CA",
    website: "https://mercer.ai",
    linkedin: "https://linkedin.com/in/alexandermercer"
  },
  summary: "Results-driven Staff AI Architect with 8+ years of expertise in designing, deploying, and scaling enterprise-level Large Language Model (LLM) pipelines, Retrieval-Augmented Generation (RAG) systems, and multi-modal neural network architectures. Proven track record of spearheading teams that deliver high-performance cloud infrastructure, reducing inference latency by 45% while managing multi-million dollar cloud GPU budgets.",
  experience: [
    {
      id: "exp-1",
      company: "InnovateAI Labs",
      position: "Lead AI & Infrastructure Architect",
      location: "San Francisco, CA",
      duration: "2023 - Present",
      achievements: [
        "Architected an enterprise multi-agent RAG pipeline serving 2.5M daily active users, optimizing system prompt engineering and vector databases to achieve 98% accuracy.",
        "Engineered customized training loops using PyTorch and HuggingFace, reducing model quantization loss by 18% for 70B parameter models.",
        "Slashed continuous deployment infrastructure costs by $140K/month through optimized Kubernetes GPU-slicing and triton inference configurations."
      ]
    },
    {
      id: "exp-2",
      company: "NextGen Software",
      position: "Senior Full Stack Machine Learning Engineer",
      location: "Austin, TX",
      duration: "2020 - 2023",
      achievements: [
        "Designed and maintained highly modular microservices using Next.js, Node.js, and FastAPI, enhancing data throughput speeds by 30%.",
        "Pioneered a neural network feature extraction engine used globally, generating $4.2M in recurring software sales within the first year.",
        "Mentored a cross-functional squad of 12 junior engineers, establishing robust CI/CD, unit testing, and Dockerization pipelines."
      ]
    }
  ],
  education: [
    {
      id: "edu-1",
      institution: "Stanford University",
      degree: "M.S. in Computer Science (Specialization in Artificial Intelligence)",
      location: "Stanford, CA",
      duration: "2018 - 2020"
    },
    {
      id: "edu-2",
      institution: "UC Berkeley",
      degree: "B.S. in Electrical Engineering & Computer Science",
      location: "Berkeley, CA",
      duration: "2014 - 2018"
    }
  ],
  skills: [
    "Large Language Models (LLMs)", "PyTorch & TensorFlow", "TypeScript & Next.js",
    "Kubernetes & Docker", "Vector DBs (Pinecone, pgvector)", "AWS & GCP Infrastructure",
    "CI/CD Pipelines", "System Architecture", "NLP & Deep Learning"
  ],
  projects: [
    {
      id: "proj-1",
      title: "OmniMind Framework",
      role: "Lead Creator",
      link: "github.com/mercer/omnimind",
      description: "An open-source distributed model orchestration framework that routes natural language tokens dynamically across multi-cloud clusters based on budget and latency tolerances."
    },
    {
      id: "proj-2",
      title: "SynapseDoc",
      role: "Sole Creator",
      link: "synapsedoc.ai",
      description: "A highly secure clinical information parser using medical-domain fine-tuned models to structure unstructured medical charts with 99.4% HIPAA compliance."
    }
  ],
  certifications: [
    "AWS Certified Solutions Architect – Professional",
    "NVIDIA deep learning institute certified instructor"
  ],
  languages: [
    "English (Native)", "Spanish (Conversational)", "German (Basic)"
  ]
};

const TEMPLATE_PRESETS = [
  { id: 'ats', name: 'ATS Minimalist', desc: 'Standard single-column, max readability' },
  { id: 'modern', name: 'Modern Gradient', desc: 'Sleek, stylish side accent' },
  { id: 'executive', name: 'Executive Monocle', desc: 'Elegant typography, classical header' },
  { id: 'tech', name: 'Tech Terminal', desc: 'Developer-oriented, high density' },
  { id: 'creative', name: 'Creative Bold', desc: 'Modern layout, strong visual headings' },
  ...ADDITIONAL_TEMPLATE_PRESETS,
];

const COLOR_PALETTES = [
  { id: 'indigo', primary: '#4f46e5', secondary: '#312e81', name: 'Royal Indigo' },
  { id: 'emerald', primary: '#10b981', secondary: '#064e3b', name: 'Forest Emerald' },
  { id: 'slate', primary: '#334155', secondary: '#0f172a', name: 'Corporate Slate' },
  { id: 'rose', primary: '#f43f5e', secondary: '#4c0519', name: 'Sunset Rose' },
  { id: 'violet', primary: '#7c3aed', secondary: '#2e1065', name: 'Futuristic Violet' }
];

const FONT_PRESETS = RESUME_FONT_PRESETS;

// No pre-filled applications: the tracker starts empty and the user adds their own.
const INITIAL_JOBS_CRM = [];

const cleanImportedText = (value = '') => (value == null ? '' : String(value))
  .replace(/\u0000/g, '')
  .replace(/\r/g, '\n')
  .trim();

const splitResumeItems = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return cleanImportedText(value)
    .replace(/\u2022/g, '\n')
    .split(/[\n,;]+/)
    .map((item) => item.replace(/^[-*]\s*/, '').trim())
    .filter(Boolean);
};

const uniqueResumeItems = (items) => {
  const seen = new Set();
  return splitResumeItems(items).filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const escapeHtml = (value = '') => cleanImportedText(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

const extractResumeJson = (value) => {
  const text = cleanImportedText(value)
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');

  try {
    return JSON.parse(text);
  } catch {
    const jsonBlock = text.match(/\{[\s\S]*\}/);
    if (!jsonBlock) return null;

    try {
      return JSON.parse(jsonBlock[0]);
    } catch {
      return null;
    }
  }
};

const getResumeSectionLines = (text, headings) => {
  const headingSet = new Set(headings.map((heading) => heading.toLowerCase()));
  const knownHeadings = new Set([
    'summary', 'profile', 'professional summary', 'objective', 'experience',
    'work experience', 'professional experience', 'employment history', 'skills',
    'technical skills', 'core skills', 'education', 'projects', 'certifications',
    'languages',
  ]);
  const lines = cleanImportedText(text).split('\n').map((line) => line.trim()).filter(Boolean);
  const collected = [];
  let isInsideSection = false;

  for (const line of lines) {
    const normalized = line.replace(/[:\-]+$/, '').trim().toLowerCase();

    if (headingSet.has(normalized)) {
      isInsideSection = true;
      continue;
    }

    if (isInsideSection && knownHeadings.has(normalized)) {
      break;
    }

    if (isInsideSection) {
      collected.push(line);
    }
  }

  return collected;
};

const buildLocalResumeFromText = (rawText) => {
  const text = cleanImportedText(rawText);
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean);
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || '';
  const phone = text.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0]?.trim() || '';
  const website = text.match(/https?:\/\/[^\s]+|(?:www\.)[^\s]+/i)?.[0] || '';
  const profileLines = getResumeSectionLines(text, ['summary', 'profile', 'professional summary', 'objective']);
  const skillLines = getResumeSectionLines(text, ['skills', 'technical skills', 'core skills']);
  const experienceLines = getResumeSectionLines(text, ['experience', 'work experience', 'professional experience', 'employment history']);
  const educationLines = getResumeSectionLines(text, ['education']);
  const projectLines = getResumeSectionLines(text, ['projects']);
  const certificationLines = getResumeSectionLines(text, ['certifications']);
  const languageLines = getResumeSectionLines(text, ['languages']);
  const contactPattern = /@|https?:|www\.|\+?\d[\d\s().-]{7,}\d/i;
  const fullName = lines.find((line) => !contactPattern.test(line) && line.length <= 70) || 'Imported Candidate';
  const titleLine = lines.find((line) => line !== fullName && !contactPattern.test(line) && line.length <= 90) || 'Professional Candidate';
  const summary = profileLines.slice(0, 4).join(' ') || lines.filter((line) => !contactPattern.test(line)).slice(2, 5).join(' ');

  return {
    personalInfo: {
      fullName,
      jobTitle: titleLine,
      email,
      phone,
      location: '',
      website,
      linkedin: text.match(/linkedin\.com\/[^\s]+/i)?.[0] || '',
    },
    summary: summary || 'Imported resume profile. Review and refine this summary with the AI polish tool.',
    experience: [
      {
        id: `exp-${Date.now()}`,
        company: experienceLines[0] || 'Imported Experience',
        position: titleLine,
        location: '',
        duration: '',
        achievements: splitResumeItems(experienceLines.slice(1).join('\n')).slice(0, 5),
      },
    ],
    education: educationLines.length
      ? [
          {
            id: `edu-${Date.now()}`,
            institution: educationLines[0],
            degree: educationLines.slice(1, 3).join(' '),
            location: '',
            duration: '',
          },
        ]
      : [],
    skills: uniqueResumeItems(skillLines.join('\n')).slice(0, 18),
    projects: projectLines.length
      ? [
          {
            id: `proj-${Date.now()}`,
            title: projectLines[0],
            role: 'Contributor',
            link: '',
            description: projectLines.slice(1, 4).join(' '),
          },
        ]
      : [],
    certifications: uniqueResumeItems(certificationLines.join('\n')),
    languages: uniqueResumeItems(languageLines.join('\n')),
  };
};

const normalizeImportedResume = (payload, fallbackText = '') => {
  const localFallback = buildLocalResumeFromText(fallbackText);
  const personalInfo = payload?.personalInfo || payload?.personal_info || {};
  const experience = Array.isArray(payload?.experience) ? payload.experience : [];
  const education = Array.isArray(payload?.education) ? payload.education : [];
  const projects = Array.isArray(payload?.projects) ? payload.projects : [];

  return {
    personalInfo: {
      fullName: personalInfo.fullName || personalInfo.full_name || localFallback.personalInfo.fullName,
      jobTitle: personalInfo.jobTitle || personalInfo.job_title || localFallback.personalInfo.jobTitle,
      email: personalInfo.email || localFallback.personalInfo.email,
      phone: personalInfo.phone || localFallback.personalInfo.phone,
      location: personalInfo.location || localFallback.personalInfo.location,
      website: personalInfo.website || personalInfo.portfolio || localFallback.personalInfo.website,
      linkedin: personalInfo.linkedin || localFallback.personalInfo.linkedin,
    },
    summary: payload?.summary || payload?.professionalSummary || payload?.professional_summary || localFallback.summary,
    experience: experience.length
      ? experience.map((item, index) => ({
          id: item.id || `exp-import-${Date.now()}-${index}`,
          company: item.company || item.organization || 'Imported Company',
          position: item.position || item.role || item.title || 'Imported Role',
          location: item.location || '',
          duration: item.duration || item.dates || '',
          achievements: splitResumeItems(item.achievements || item.bullets || item.description).slice(0, 6),
        }))
      : localFallback.experience,
    education: education.length
      ? education.map((item, index) => ({
          id: item.id || `edu-import-${Date.now()}-${index}`,
          institution: item.institution || item.school || 'Imported Institution',
          degree: item.degree || item.qualification || '',
          location: item.location || '',
          duration: item.duration || item.dates || '',
        }))
      : localFallback.education,
    skills: uniqueResumeItems(payload?.skills || localFallback.skills).slice(0, 24),
    projects: projects.length
      ? projects.map((item, index) => ({
          id: item.id || `proj-import-${Date.now()}-${index}`,
          title: item.title || item.name || 'Imported Project',
          role: item.role || '',
          link: item.link || item.url || '',
          description: item.description || '',
        }))
      : localFallback.projects,
    certifications: uniqueResumeItems(payload?.certifications || localFallback.certifications),
    languages: uniqueResumeItems(payload?.languages || localFallback.languages),
  };
};

export function AiResumeBuilderPage() {
  // Navigation View
  const [activeTab, setActiveTab] = useState('builder');
  const [studioView, setStudioView] = useState('split');
  const [activeSection, setActiveSection] = useState('personal');
  const templateDialogRef = useRef(null);
  const designDialogRef = useRef(null);
  const settingsTriggerRef = useRef(null);
  // One discriminated modal state: the picker and settings never stack.
  const [activeSettingsDialog, setActiveSettingsDialog] = useState(null);
  const templateModalOpen = activeSettingsDialog === 'template';
  const designModalOpen = activeSettingsDialog === 'design';
  const openTemplateModal = (event) => {
    // When browsing from Design Settings, retain the original outer trigger.
    if (!designDialogRef.current?.contains(event.currentTarget)) {
      settingsTriggerRef.current = event.currentTarget;
    }
    setTemplateFilter('');
    setActiveSettingsDialog('template');
  };
  const openDesignModal = (event) => {
    settingsTriggerRef.current = event.currentTarget;
    setActiveSettingsDialog('design');
  };
  const closeTemplateModal = () => setActiveSettingsDialog(current => current === 'template' ? null : current);
  const closeDesignModal = () => setActiveSettingsDialog(current => current === 'design' ? null : current);
  useEffect(() => {
    const templateDialog = templateDialogRef.current;
    const designDialog = designDialogRef.current;
    // Close any outgoing dialog before opening the next one. Native dialog
    // provides a focus trap and inert background; focus returns to the outer control.
    if (activeSettingsDialog !== 'template' && templateDialog?.open) templateDialog.close();
    if (activeSettingsDialog !== 'design' && designDialog?.open) designDialog.close();
    if (activeSettingsDialog === 'template' && templateDialog && !templateDialog.open) {
      templateDialog.showModal();
      document.getElementById('rb-modal-template-filter')?.focus();
    } else if (activeSettingsDialog === 'design' && designDialog && !designDialog.open) {
      designDialog.showModal();
      document.getElementById('rb-design-title')?.focus();
    } else if (activeSettingsDialog === null) {
      settingsTriggerRef.current?.focus();
    }
  }, [activeSettingsDialog]);
    const previewFrameRef = useRef(null);
  const [previewFit, setPreviewFit] = useState(1);

  useEffect(() => {
    if (activeTab !== 'builder' || studioView === 'edit') return;
    const frame = previewFrameRef.current;
    if (!frame) return;
    const update = () => setPreviewFit(Math.min(1, Math.max(0.12, (frame.clientWidth - 32) / 794)));
    update();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update);
      return () => window.removeEventListener('resize', update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [activeTab, studioView]);

  const goToSection = (id) => {
    setActiveSection(id);
    if (studioView === 'preview') setStudioView('split');
    // Let the editor mount and layout before revealing a section.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const section = document.getElementById('rb-section-' + id);
      section?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      section?.focus({ preventScroll: true });
    }));
  };
  
  const [isImportResumeModalOpen, setIsImportResumeModalOpen] = useState(false);
  const [importResumeText, setImportResumeText] = useState('');
  const [importResumeFileName, setImportResumeFileName] = useState('');
  const [isImportingResume, setIsImportingResume] = useState(false);

  // Resume Engine Data State
  const [resumeData, setResumeData] = useState(INITIAL_RESUME_DATA);
  const [savedResumes, setSavedResumes] = useState([
    { id: 'res-default', name: 'SAMPLE — Alexander Mercer - Principal AI Architect', date: '2026-05-28', template: 'ats' },
    { id: 'res-temp', name: 'SAMPLE — Alexander Mercer - General Dev Manager', date: '2026-05-15', template: 'modern' }
  ]);
  const [activeResumeId, setActiveResumeId] = useState('res-default');

  // Interactive styling state
  const [selectedTemplate, setSelectedTemplate] = useState('ats');
  const [customColor, setCustomColor] = useState(COLOR_PALETTES[0]);
  const [paletteMode, setPaletteMode] = useState('custom');
  const [selectedFont, setSelectedFont] = useState(FONT_PRESETS[0]);
  const [fontSearch, setFontSearch] = useState('');
  const visibleFonts = FONT_PRESETS.filter(font => font.id === selectedFont.id || (font.name+' '+font.group).toLowerCase().includes(fontSearch.trim().toLowerCase()));
  const fontGroups = [...new Set(visibleFonts.map(font=>font.group))];
  useEffect(() => {
    const url=resumeFontUrl(selectedFont);
    if(!url) return;
    const link=document.createElement('link');
    link.rel='stylesheet'; link.href=url; link.dataset.resumeFont='true';
    document.head.appendChild(link);
    return () => link.remove();
  }, [selectedFont.id]);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [templateFilter, setTemplateFilter] = useState('');
  const proTemplate = findProResumeTemplate(selectedTemplate);
  const selectedColor = paletteMode === 'template' && proTemplate?.palette ? proTemplate.palette : customColor;
  const setSelectedColor = (color) => { setCustomColor(color); setPaletteMode('custom'); };
  const chooseResumeTemplate = (id) => { setSelectedTemplate(id); setPaletteMode(findProResumeTemplate(id)?.palette ? 'template' : 'custom'); };
  const visibleTemplates = TEMPLATE_PRESETS.filter(t => (t.name + ' ' + t.desc + ' ' + (t.motif || '')).toLowerCase().includes(templateFilter.trim().toLowerCase()));

  // Job Tracker CRM State
  const [jobsCRM, setJobsCRM] = useState(INITIAL_JOBS_CRM);
  const [newJobModal, setNewJobModal] = useState(false);
  const [newJobData, setNewJobData] = useState({ company: '', role: '', status: 'saved', salary: '', notes: '' });

  // ATS Optimization System State
  const [jobDescriptionInput, setJobDescriptionInput] = useState(
    `We are seeking a Lead AI Architect to build out our next-generation deep learning platforms. 
Requirements:
- Deep experience scaling Large Language Models (LLM) and PyTorch.
- Knowledge of Vector Databases (Pinecone, Milvus, pgvector).
- Heavy focus on Kubernetes deployment, AWS, system latency tuning and Docker.
- Experience managing GPU-slicing clusters is highly desired.`
  );
  const [atsAnalysisResult, setAtsAnalysisResult] = useState(null);
  const [isAnalyzingATS, setIsAnalyzingATS] = useState(false);

  // Cover Letter Generator State
  const [coverLetterStyle, setCoverLetterStyle] = useState('executive');
  const [coverLetterResult, setCoverLetterResult] = useState('');
  const [isGeneratingCoverLetter, setIsGeneratingCoverLetter] = useState(false);

  // AI Career Coach Guidance State
  const [careerCoachInput, setCareerCoachInput] = useState('How can I transition from Staff AI Engineer to a VP of Artificial Intelligence within the next 3 years? What core organizational skills do I need to master?');
  const [coachResponse, setCoachResponse] = useState('');
  const [isCoachLoading, setIsCoachLoading] = useState(false);

  // System Notifications (To replace alert-blocks safely)
  const [toasts, setToasts] = useState([]);
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // AI Loading & status overlay
  const [globalAiLoading, setGlobalAiLoading] = useState(false);
  const resumeWordCount = [
    resumeData.summary,
    ...resumeData.experience.flatMap((exp) => [exp.position, exp.company, ...exp.achievements]),
    ...resumeData.skills,
  ].join(' ').split(/\s+/).filter(Boolean).length;
  const hasText = (value) => typeof value === 'string' && value.trim().length > 0;
  // Transparent field presence: optional sections and content quality are not scored.
  const sectionProgress = [
    { id: 'personal', label: 'Your details', checks: ['fullName', 'jobTitle', 'email', 'phone', 'location'].map(key => hasText(resumeData.personalInfo[key])) },
    { id: 'summary', label: 'Short bio', checks: [hasText(resumeData.summary)] },
    { id: 'experience', label: 'Experience', checks: [
      resumeData.experience.some(exp => hasText(exp.position) && hasText(exp.company)),
      resumeData.experience.some(exp => hasText(exp.duration)),
      resumeData.experience.some(exp => exp.achievements.some(hasText)),
    ] },
    { id: 'education', label: 'Education', checks: [resumeData.education.some(edu => hasText(edu.institution) && hasText(edu.degree))] },
    { id: 'skills', label: 'Skills', checks: [resumeData.skills.some(hasText)] },
    { id: 'projects', label: 'Projects', optional: true, checks: [resumeData.projects.some(project => hasText(project.title))] },
    { id: 'certifications', label: 'Certifications', optional: true, checks: [resumeData.certifications.some(hasText)] },
    { id: 'languages', label: 'Languages', optional: true, checks: [resumeData.languages.some(hasText)] },
  ];
  const requiredChecks = sectionProgress.filter(section => !section.optional).flatMap(section => section.checks);
  const completedChecks = requiredChecks.filter(Boolean).length;
  const resumeCompletionScore = Math.round(100 * completedChecks / requiredChecks.length);
  const currentSectionIndex = sectionProgress.findIndex(section => section.id === activeSection);
  const activeTemplateName = TEMPLATE_PRESETS.find((template) => template.id === selectedTemplate)?.name || 'ATS Minimalist';
  const activeFontName = FONT_PRESETS.find((font) => font.id === selectedFont.id)?.name || selectedFont.name;

  // Trigger Local Resume Analysis on Load
  useEffect(() => {
    runATSAnalysis(true);
  }, [resumeData]);

  // All AI writing help runs through POST /api/gemini (Google Gemini).
  // There is no canned fallback: on error the honest message is shown
  // and the caller must not apply an empty result.
  const generateWithGemini = async (prompt, toolId = "resume-builder") => {
    setGlobalAiLoading(true);
    try {
      const { result } = await callGeminiTool(toolId, prompt);
      if (!result || !result.trim()) {
        throw new Error("The AI service returned an empty result.");
      }
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "The AI service is temporarily unavailable.";
      showToast(message, "error");
      throw err;
    } finally {
      setGlobalAiLoading(false);
    }
  };

  // Demo keyword checklist: checks whether 10 common tech keywords appear in the
  // resume text. This is NOT an ATS score — no ATS system is connected, and the
  // pasted job description is not analyzed yet.
  const runATSAnalysis = async (isAuto = false) => {
    if (!isAuto) setIsAnalyzingATS(true);

    const resumeText = JSON.stringify(resumeData).toLowerCase();
    const keywordsToTest = [
      { name: 'pytorch' },
      { name: 'kubernetes' },
      { name: 'vector databases', alternate: 'pinecone' },
      { name: 'llm', alternate: 'large language models' },
      { name: 'aws', alternate: 'gcp' },
      { name: 'docker' },
      { name: 'ci/cd' },
      { name: 'api' },
      { name: 'typescript' },
      { name: 'latency' }
    ];

    const missingKeywords = [];
    const matchedKeywords = [];

    keywordsToTest.forEach(item => {
      const mainFound = resumeText.includes(item.name);
      const altFound = item.alternate ? resumeText.includes(item.alternate) : false;
      if (mainFound || altFound) {
        matchedKeywords.push(item.name);
      } else {
        missingKeywords.push(item.name);
      }
    });

    // Readability and length heuristics
    const summaryLength = resumeData.summary.split(/\s+/).length;
    let readabilityStatus = "Optimal";
    if (summaryLength > 150) {
      readabilityStatus = "Too Wordy";
    } else if (summaryLength < 30) {
      readabilityStatus = "Too Brief";
    }

    const strengths = [
      "Robust professional summary showing senior technological leadership.",
      "Great representation of action-oriented achievements.",
      "Outstanding contact detail layouts and structural clarity."
    ];

    const improvements = [];
    if (missingKeywords.length > 0) {
      improvements.push(`Incorporate these key missing technical skills: ${missingKeywords.slice(0, 3).join(', ')}.`);
    }
    if (readabilityStatus !== "Optimal") {
      improvements.push(`Format your Professional Summary section to be exactly 50-100 words. (Currently: ${summaryLength} words)`);
    }
    if (resumeData.experience.length < 2) {
      improvements.push("Add at least 3 distinct roles in experience timeline to demonstrate historical seniority.");
    }

    setAtsAnalysisResult({
      matched: matchedKeywords,
      missing: missingKeywords,
      readability: readabilityStatus,
      strengths,
      improvements
    });
    setIsAnalyzingATS(false);
    if (!isAuto) showToast("Keyword checklist updated.", "success");
  };

  const handleUpdatePersonalInfo = (field, value) => {
    setResumeData(prev => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value
      }
    }));
  };

  const handleUpdateSummary = (val) => {
    setResumeData(prev => ({ ...prev, summary: val }));
  };

  // Add Dynamic List Elements
  const handleAddExperience = () => {
    const newExp = {
      id: `exp-${Date.now()}`,
      company: "New Organization Corporation",
      position: "Full Stack Engineer",
      location: "Remote / Hybrid",
      duration: "2025 - Present",
      achievements: [
        "Delivered dynamic user-facing features on-time with zero system downtime.",
        "Refactored relational database queries, saving multiple processing cycles."
      ]
    };
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, newExp]
    }));
    showToast("New Work Experience block created.", "info");
  };

  const handleRemoveExperience = (id) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter(exp => exp.id !== id)
    }));
    showToast("Experience block removed.", "info");
  };

  const handleExperienceChange = (index, field, value) => {
    const updated = [...resumeData.experience];
    updated[index][field] = value;
    setResumeData(prev => ({ ...prev, experience: updated }));
  };

  const handleAchievementChange = (expIndex, achIndex, value) => {
    const updated = [...resumeData.experience];
    updated[expIndex].achievements[achIndex] = value;
    setResumeData(prev => ({ ...prev, experience: updated }));
  };

  const handleAddAchievement = (expIndex) => {
    const updated = [...resumeData.experience];
    updated[expIndex].achievements.push("Designed modular system integrations to scale operational reliability.");
    setResumeData(prev => ({ ...prev, experience: updated }));
  };

  const handleRemoveAchievement = (expIndex, achIndex) => {
    const updated = [...resumeData.experience];
    updated[expIndex].achievements.splice(achIndex, 1);
    setResumeData(prev => ({ ...prev, experience: updated }));
  };

  // Education Helpers
  const handleAddEducation = () => {
    const newEdu = {
      id: `edu-${Date.now()}`,
      institution: "State University",
      degree: "B.S. in Computer Engineering",
      location: "San Diego, CA",
      duration: "2015 - 2019"
    };
    setResumeData(prev => ({
      ...prev,
      education: [...prev.education, newEdu]
    }));
  };

  const handleRemoveEducation = (id) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter(edu => edu.id !== id)
    }));
  };

  const handleEducationChange = (index, field, value) => {
    const updated = [...resumeData.education];
    updated[index][field] = value;
    setResumeData(prev => ({ ...prev, education: updated }));
  };

  // Skills Helpers
  const handleAddSkill = (skillText) => {
    if (!skillText || resumeData.skills.includes(skillText)) return;
    setResumeData(prev => ({
      ...prev,
      skills: [...prev.skills, skillText]
    }));
  };

  const handleRemoveSkill = (skillText) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s !== skillText)
    }));
  };

  // Live AI Optimization Prompts
  const handleAiImproveSummary = async () => {
    const prompt = `Write an optimized, professional, ATS-friendly professional summary for an experienced ${resumeData.personalInfo.jobTitle}. Focus on clear vocabulary and quantitative achievements. Here is the draft: "${resumeData.summary}". Format your output as a single paragraph of exactly 70 to 95 words.`;
    try {
      const response = await generateWithGemini(prompt, "resume-builder");
      // The endpoint returns a full resume draft; the summary is its first paragraph.
      const firstParagraph = response.split(/\n\s*\n/)[0]?.trim() || response.trim();
      handleUpdateSummary(firstParagraph);
      showToast("AI polished summary successfully!", "success");
    } catch {
      // Error toast already shown by generateWithGemini; keep the old summary.
    }
  };

  const handleAiImproveAchievements = async (expIndex) => {
    const currentAch = resumeData.experience[expIndex].achievements.join("\n");
    const prompt = `Convert these work experience bullets into high-performance, action-oriented resume accomplishments containing key business metrics:
    "${currentAch}"
    Format the response as exactly 3 separate bullet lines without any bullet symbols or serial numbers.`;

    try {
      const response = await generateWithGemini(prompt, "resume-builder");
      const bullets = response
        .split("\n")
        .map((b) => b.replace(/^\s*(?:[-•*]|\d+[.)])\s*/, "").trim())
        .filter((b) => b.length > 0 && !/^(summary|skills|professional summary)/i.test(b));

      if (bullets.length > 0) {
        const updated = [...resumeData.experience];
        updated[expIndex].achievements = bullets.slice(0, 4);
        setResumeData(prev => ({ ...prev, experience: updated }));
        showToast("Work accomplishments optimized!", "success");
      } else {
        showToast("AI response had no usable bullet lines.", "error");
      }
    } catch {
      // Error toast already shown by generateWithGemini.
    }
  };

  const handleGenerateCoverLetter = async () => {
    setIsGeneratingCoverLetter(true);
    const prompt = `Style preference: '${coverLetterStyle}'
    Name: ${resumeData.personalInfo.fullName}
    Job Title: ${resumeData.personalInfo.jobTitle}
    Experience Details: ${JSON.stringify(resumeData.experience)}
    Target Job Spec: ${jobDescriptionInput}`;

    try {
      const response = await generateWithGemini(prompt, "cover-letter");
      setCoverLetterResult(response);
      showToast("Cover letter created dynamically!", "success");
    } catch {
      // Error toast already shown by generateWithGemini; keep the old result.
    } finally {
      setIsGeneratingCoverLetter(false);
    }
  };

  const handleAskCareerCoach = async () => {
    setIsCoachLoading(true);
    const prompt = `User profile details: Current Role: ${resumeData.personalInfo.jobTitle}, Skills: ${resumeData.skills.join(', ')}. 
    Question: ${careerCoachInput}`;

    try {
      const response = await generateWithGemini(prompt, "career-coach");
      setCoachResponse(response);
    } catch {
      // Error toast already shown by generateWithGemini; keep the old response.
    } finally {
      setIsCoachLoading(false);
    }
  };

  const applyImportedResume = (importedResume, importMode = 'AI import', importedDesign = null) => {
    const restoredTemplate = TEMPLATE_PRESETS.find(template => template.id === importedDesign?.template)?.id || selectedTemplate;
    const restoredColor = COLOR_PALETTES.find(color => color.id === importedDesign?.color);
    const restoredFont = FONT_PRESETS.find(font => font.id === importedDesign?.font);
    setSelectedTemplate(restoredTemplate);
    if (restoredColor) setCustomColor(restoredColor);
    if (importedDesign?.template) setPaletteMode(importedDesign?.paletteMode === 'template' && findProResumeTemplate(restoredTemplate)?.palette ? 'template' : 'custom');
    if (restoredFont) setSelectedFont(restoredFont);
    const importedId = `res-import-${Date.now()}`;
    const name = `${importedResume.personalInfo.fullName || 'Imported Candidate'} - Imported Resume`;

    setResumeData(importedResume);
    setActiveResumeId(importedId);
    setSavedResumes((prev) => [
      {
        id: importedId,
        name,
        date: new Date().toISOString().slice(0, 10),
        template: restoredTemplate,
      },
      ...prev,
    ]);
    setActiveTab('builder');
    setStudioView('split');
    setActiveSection('personal');
    setIsImportResumeModalOpen(false);
    setImportResumeText('');
    setImportResumeFileName('');
    showToast(`Resume imported through ${importMode}. Review fields before export.`, "success");
  };

  const handleImportResumeFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const fileReader = new FileReader();
      fileReader.readAsText(file, "UTF-8");
      fileReader.onload = event => {
        setImportResumeText(event.target.result || '');
        setImportResumeFileName(file.name);
        showToast("Resume file loaded. Click Import Resume to map it into the builder.", "info");
      };
      fileReader.onerror = () => showToast("Failed to read selected resume file.", "error");
      e.target.value = '';
    } catch (err) {
      showToast("Failed to parse local file system stream.", "error");
    }
  };

  const handleApplyResumeImport = async () => {
    const sourceText = cleanImportedText(importResumeText);

    if (!sourceText) {
      showToast("Paste resume text or upload a JSON/text resume first.", "error");
      return;
    }

    setIsImportingResume(true);

    try {
      const directJson = extractResumeJson(sourceText);

      if (directJson?.personalInfo || directJson?.personal_info || directJson?.summary) {
        applyImportedResume(normalizeImportedResume(directJson, sourceText), "JSON import", directJson.design);
        return;
      }

      // The /api/gemini resume-import tool already asks for strict JSON
      // matching the schema; pass only the resume text as input.
      const aiResponse = await generateWithGemini(sourceText.slice(0, 14000), "resume-import");
      const parsed = extractResumeJson(aiResponse);

      if (!parsed) {
        throw new Error("AI response could not be parsed as resume JSON.");
      }

      applyImportedResume(normalizeImportedResume(parsed, sourceText), "AI parser");
    } catch (err) {
      console.warn("Resume import parser failed. Using local parser.", err);
      applyImportedResume(buildLocalResumeFromText(sourceText), "local parser");
    } finally {
      setIsImportingResume(false);
    }
  };

  const handleExportResumeJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ ...resumeData, design: { template: selectedTemplate, color: customColor.id, paletteMode, font: selectedFont.id } }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${resumeData.personalInfo.fullName.replace(/\s+/g, '_')}_resume.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Resume template backup complete.", "success");
  };

  const buildPrintableResumeHtml = (mode = 'print') => {
    if (proTemplate) return buildProResumePrintHtml(resumeData, proTemplate, selectedColor, selectedFont, mode);
    const candidateName = escapeHtml(resumeData.personalInfo.fullName || 'Resume');
    const accent = selectedColor.primary;
    const darkAccent = selectedColor.secondary;
    const contact = [
      resumeData.personalInfo.email,
      resumeData.personalInfo.phone,
      resumeData.personalInfo.location,
      resumeData.personalInfo.website,
      resumeData.personalInfo.linkedin,
    ].filter(Boolean);
    const sectionTitleStyle = selectedTemplate === 'modern'
      ? `border-left: 4px solid ${accent}; padding-left: 10px; color: ${accent};`
      : `border-bottom: 1px solid #d7dde7; color: ${accent};`;
    const headerMarkup = selectedTemplate === 'ats'
      ? `
        <header class="ats-header">
          <h1 style="color:${accent}">${candidateName}</h1>
          <p class="role">${escapeHtml(resumeData.personalInfo.jobTitle)}</p>
          <div class="contact">${contact.map(escapeHtml).join('<span>|</span>')}</div>
        </header>
      `
      : `
        <header class="modern-header" style="background:${darkAccent}">
          <div>
            <h1>${candidateName}</h1>
            <p>${escapeHtml(resumeData.personalInfo.jobTitle)}</p>
          </div>
          <div class="modern-contact">${contact.map((item) => `<span>${escapeHtml(item)}</span>`).join('')}</div>
        </header>
      `;
    const experienceMarkup = resumeData.experience.map((exp) => `
      <article class="entry">
        <div class="entry-head">
          <strong>${escapeHtml(exp.position)}</strong>
          <span>${escapeHtml(exp.duration)}</span>
        </div>
        <p class="company">${escapeHtml(exp.company)}${exp.location ? ` - ${escapeHtml(exp.location)}` : ''}</p>
        <ul>
          ${splitResumeItems(exp.achievements).map((achievement) => `<li>${escapeHtml(achievement)}</li>`).join('')}
        </ul>
      </article>
    `).join('');
    const educationMarkup = resumeData.education.map((edu) => `
      <article class="mini-entry">
        <strong>${escapeHtml(edu.degree)}</strong>
        <span>${escapeHtml(edu.institution)}${edu.duration ? ` - ${escapeHtml(edu.duration)}` : ''}</span>
      </article>
    `).join('');
    const projectsMarkup = resumeData.projects.map((project) => `
      <article class="mini-entry">
        <strong>${escapeHtml(project.title)}</strong>
        <span>${[project.role, project.link].filter(Boolean).map(escapeHtml).join(" · ")}</span><span>${escapeHtml(project.description)}</span>
      </article>
    `).join('');

    return `<!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>${mode === 'pdf' ? 'Save as PDF' : 'Print Resume'} - ${candidateName}</title>
          ${resumeFontLink(selectedFont)}
          <style>
            @page { size: A4; margin: 14mm; }
            * { box-sizing: border-box; }
            body {
              margin: 0;
              background: #eef2f7;
              color: #1f2937;
              font-family: ${resumeFontFamily(selectedFont)};
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .sheet {
              width: 210mm;
              min-height: 297mm;
              margin: 24px auto;
              background: #fff;
              padding: 28px 34px;
              box-shadow: 0 24px 70px rgba(15, 23, 42, 0.18);
            }
            .ats-header { text-align: center; border-bottom: 1px solid #d7dde7; padding-bottom: 16px; margin-bottom: 18px; }
            .ats-header h1 { margin: 0; font-size: 28px; letter-spacing: 0.04em; text-transform: uppercase; }
            .role { margin: 4px 0 8px; font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.14em; }
            .contact { display: flex; flex-wrap: wrap; gap: 7px; justify-content: center; font-size: 10px; color: #64748b; }
            .modern-header { color: white; border-radius: 14px; padding: 18px; display: flex; justify-content: space-between; gap: 18px; margin-bottom: 20px; }
            .modern-header h1 { margin: 0; font-size: 26px; }
            .sheet[data-legacy-template=executive] .modern-header {border-radius:2px;border-bottom:5px solid ${accent};}
            .sheet[data-legacy-template=executive] .modern-header h1 {letter-spacing:.035em;}
            .sheet[data-legacy-template=tech] .modern-header {border-radius:2px;border-bottom:2px dashed ${accent};padding:12px;}
            .sheet[data-legacy-template=tech] .modern-header h1 {font-size:23px;letter-spacing:.025em;}
            .sheet[data-legacy-template=creative] .modern-header {border-radius:24px 4px 24px 4px;border-left:8px solid ${accent};}
            .sheet[data-legacy-template=creative] h2 {background:#eef2f3;border-left:3px solid ${accent};padding:5px 7px;}
            .modern-header p { margin: 4px 0 0; color: #c7d2fe; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
            .modern-contact { display: flex; flex-direction: column; gap: 3px; text-align: right; font-size: 10px; color: #dbeafe; }
            section { margin-top: 16px; }
            h2 { ${sectionTitleStyle} margin: 0 0 8px; padding-bottom: 5px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.12em; }
            p { margin: 0; font-size: 11px; line-height: 1.65; color: #475569; overflow-wrap:anywhere; unicode-bidi:plaintext; }
            .entry { margin-top: 10px; }
            .entry-head { display: flex; justify-content: space-between; gap: 12px; font-size: 12px; color: #1f2937; }
            .entry-head span { font-size: 10px; color: #64748b; overflow-wrap:anywhere; }
            .company { color: #64748b; font-style: italic; font-size: 10px; margin-top: 2px; }
            ul { margin: 5px 0 0; padding-left: 18px; }
            li { font-size: 10.5px; line-height: 1.45; margin-bottom: 2px; color: #475569; }
            .chips { display: flex; flex-wrap: wrap; gap: 6px; }
            .chip { border: 1px solid #dbe3ef; background: #f8fafc; border-left: 3px solid ${accent}; border-radius: 7px; padding: 4px 7px; font-size: 9.5px; color: #334155; }
            .grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 22px; }
            .mini-entry { margin-top: 7px; display: flex; flex-direction: column; gap: 2px; }
            .mini-entry strong { font-size: 10.5px; color: #1f2937; }
            .mini-entry span { font-size: 10px; color: #64748b; line-height: 1.35; }
            .sheet :is(h1,h2,h3,p,li,strong,span) { unicode-bidi:plaintext; overflow-wrap:anywhere; }
            .sheet[data-resume-font=nastaliq],.sheet[data-resume-font=urdu-system] { line-height:2; }
            .sheet[data-resume-font=nastaliq] :is(h1,h2,h3,p,li),.sheet[data-resume-font=urdu-system] :is(h1,h2,h3,p,li) { line-height:1.9;letter-spacing:0; }
            @media print {
              body { background: #fff; }
              .sheet { margin: 0; width: auto; min-height: auto; box-shadow: none; padding: 0; }
            }
          </style>
        </head>
        <body>
          <main class="sheet" dir="auto" data-resume-font="${escapeHtml(selectedFont.id)}" data-legacy-template="${escapeHtml(selectedTemplate)}">
            ${headerMarkup}
            <section>
              <h2>Professional Summary</h2>
              <p>${escapeHtml(resumeData.summary)}</p>
            </section>
            <section>
              <h2>Experience</h2>
              ${experienceMarkup}
            </section>
            <section>
              <h2>Core Skills</h2>
              <div class="chips">${resumeData.skills.map((skill) => `<span class="chip">${escapeHtml(skill)}</span>`).join('')}</div>
            </section>
            <section class="grid">
              <div>
                <h2>Education</h2>
                ${educationMarkup}
              </div>
              <div>
                <h2>Projects</h2>
                ${projectsMarkup}
              </div>
            </section>
            ${resumeData.certifications.length ? `
              <section>
                <h2>Certifications</h2>
                <p>${resumeData.certifications.map(escapeHtml).join(', ')}</p>
              </section>
            ` : ''}
            ${resumeData.languages.length ? `
              <section>
                <h2>Languages</h2>
                <p>${resumeData.languages.map(escapeHtml).join(', ')}</p>
              </section>
            ` : ''}
          </main>
        </body>
      </html>`;
  };

  const openResumePrintWindow = (mode = 'print') => {
    const printWindow = window.open('', '_blank', 'width=920,height=1100');

    if (!printWindow) {
      showToast("Pop-up blocked. Please allow pop-ups to print or export.", "error");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(buildPrintableResumeHtml(mode));
    printWindow.document.close();
    printWindow.focus();
    setTimeout(async () => {
      // Give the selected webfont a bounded chance to load before opening the print dialog.
      const fontLink = printWindow.document.querySelector('link[data-resume-font]');
      if (fontLink && !fontLink.sheet) {
        await Promise.race([new Promise(resolve => { fontLink.addEventListener('load', resolve, { once: true }); fontLink.addEventListener('error', resolve, { once: true }); }), new Promise(resolve => setTimeout(resolve, 1800))]);
      }
      if (printWindow.document.fonts) await Promise.race([printWindow.document.fonts.ready, new Promise(resolve => setTimeout(resolve, 1500))]);
      if (!printWindow.closed) printWindow.print();
    }, 250);
    showToast(mode === 'pdf' ? "PDF export dialog opened. Choose Save as PDF." : "Resume print dialog opened.", "info");
  };

  const handlePrintResume = () => {
    openResumePrintWindow('print');
  };

  const handleExportPdf = () => {
    openResumePrintWindow('pdf');
  };

  return (
    <div className="rb-shell font-sans antialiased">
      
      <dialog ref={templateDialogRef} id="rb-template-chooser" className="rb-template-dialog" aria-labelledby="rb-modal-title" onCancel={e => { e.preventDefault(); closeTemplateModal(); }} onClose={closeTemplateModal} onClick={e => { if (e.target === e.currentTarget) closeTemplateModal(); }}>
        <div className="rb-modal-inner">
          <header className="rb-modal-header">
            <div><span className="rb-eyebrow"><Sparkles size={14}/> Your resume, your style</span><h2 id="rb-modal-title">Find your perfect template</h2><p>Select a pattern to apply it to your current resume instantly. Original designs include coordinated palettes and backgrounds; your content stays intact.</p></div>
            <button type="button" className="rb-modal-close" aria-label="Close template chooser" onClick={closeTemplateModal}><X size={20}/></button>
          </header>
          <div className="rb-modal-body">
            {templateModalOpen && <style>{PRO_RESUME_CSS}</style>}
            <div className="rb-template-heading">
                            <label htmlFor="rb-modal-template-filter" className="text-[11px] font-black tracking-wider text-slate-600">Choose from {TEMPLATE_PRESETS.length} templates</label>
                            <span className="text-[10px] text-slate-600">{visibleTemplates.length} shown</span>
                          </div>
                          <input id="rb-modal-template-filter" type="search" placeholder="Find a template…" value={templateFilter} onChange={e => setTemplateFilter(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-900 focus:outline-none focus:border-teal-500" />
                          {visibleTemplates.length === 0 && <p className="text-xs text-slate-600">No templates match. Try another search.</p>}
                          <div className="rb-template-gallery rb-modal-template-grid" aria-label="Resume template gallery">
                            {visibleTemplates.map((template) => (
                              <button
                                key={template.id}
                                type="button"
                                aria-pressed={selectedTemplate === template.id}
                                onClick={() => { chooseResumeTemplate(template.id); closeTemplateModal(); }}
                                className={`rounded-xl border p-2 text-left transition ${
                                  selectedTemplate === template.id
                                    ? 'border-teal-500 bg-teal-200/10 text-slate-900'
                                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                                }`}
                              >
                                {templateModalOpen && <span className="rb-rich-thumbnail" aria-hidden="true"><span className="rb-thumbnail-page" dangerouslySetInnerHTML={{__html:buildResumeThumbnail(template,customColor)}} /></span>}
                                {template.palette && <span className="rb-template-swatches" aria-hidden="true"><i style={{background:template.palette.primary}}/><i style={{background:template.palette.secondary}}/><i style={{background:template.paper}}/></span>}
                                <span className="rb-template-title">{template.name}</span>
                                <span className="rb-template-caption">{template.desc}</span>{selectedTemplate === template.id && <span className="rb-template-selected"><Check size={13}/> Selected</span>}
                              </button>
                            ))}
                          </div>
                        
          </div>
          <footer className="rb-modal-footer"><span><CheckCircle2 size={16}/> {activeTemplateName} is active</span><button type="button" className="rb-light-button" onClick={closeTemplateModal}>Close</button></footer>
        </div>
      </dialog>
      <dialog ref={designDialogRef} id="rb-design-dialog" className="rb-template-dialog rb-design-dialog" aria-labelledby="rb-design-title" aria-describedby="rb-design-description" onCancel={event => { event.preventDefault(); closeDesignModal(); }} onClose={closeDesignModal} onClick={event => { if (event.target === event.currentTarget) closeDesignModal(); }}>
        <div className="rb-modal-inner">
          <header className="rb-modal-header">
            <div><span className="rb-eyebrow"><Settings size={14}/> Resume personalisation</span><h2 id="rb-design-title" tabIndex={-1}>Design Settings</h2><p id="rb-design-description">Fine-tune your template, accent, typography and zoom. Changes apply instantly and keep your resume content intact.</p></div>
            <button type="button" className="rb-modal-close" aria-label="Close design settings" onClick={closeDesignModal}><X size={20}/></button>
          </header>
          <div className="rb-modal-body">
                  {/* Style Controller Deck */}
                  <div id="rb-design-controls" tabIndex={-1} className="rb-design-deck">
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                            <Sliders className="w-4 h-4 text-teal-700" />
                            <span>Live design controls</span>
                          </span>
                          <p className="mt-1 text-[11px] text-slate-600">{activeFontName} / {selectedColor.name} / {zoomLevel}%</p>
                        </div>
                        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                          <button
                            onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))}
                            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900"
                            aria-label="Zoom out" title="Zoom out"
                          >
                            <ZoomOut className="w-3.5 h-3.5" />
                          </button>
                          <span className="min-w-12 text-center font-mono text-[10px] text-slate-600" aria-live="polite">{zoomLevel}%</span>
                          <button
                            onClick={() => setZoomLevel(Math.min(150, zoomLevel + 10))}
                            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-white hover:text-slate-900"
                            aria-label="Zoom in" title="Zoom in"
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
                        <div className="rb-selected-pattern">
                          <div><label className="text-[10px] font-black uppercase tracking-wider text-slate-600">Selected template</label><strong className="block text-sm text-slate-900">{activeTemplateName}</strong><p className="text-xs text-slate-600">All {TEMPLATE_PRESETS.length} patterns work with your current resume details.</p></div>
                          <button type="button" className="rb-light-button" onClick={openTemplateModal} aria-haspopup="dialog" aria-expanded={templateModalOpen} aria-controls="rb-template-chooser"><Layers size={16}/> Browse templates</button>
                        </div>

                        <div className="rb-design-options">
                          <div className="rb-design-option-card space-y-2">
                            <label className="text-[11px] font-black uppercase tracking-wider text-slate-600">Accent Palette</label>
                            <p className="text-xs text-slate-600">{selectedColor.name} · {paletteMode === 'template' ? 'Template default' : 'Custom palette'}</p>
                            {proTemplate?.palette && <div className="rb-palette-modes"><button type="button" aria-pressed={paletteMode==='template'} onClick={()=>setPaletteMode('template')} className="rb-light-button">Template colors</button><button type="button" aria-pressed={paletteMode==='custom'} onClick={()=>setPaletteMode('custom')} className="rb-light-button">My colors</button></div>}
                            <div className="flex flex-wrap gap-2">
                              {COLOR_PALETTES.map((color) => (
                                <button
                                  key={color.id}
                                  aria-label={color.name}
                                  aria-pressed={paletteMode==='custom' && customColor.id === color.id}
                                  onClick={() => setSelectedColor(color)}
                                  className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                                    paletteMode==='custom' && customColor.id === color.id ? 'border-teal-800 bg-teal-50' : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                                  }`}
                                  title={color.name}
                                >
                                  <span className="h-5 w-5 rounded-full" style={{ backgroundColor: color.primary }} />
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="rb-design-option-card space-y-2">
                            <label htmlFor="rb-font-search" className="text-[10px] font-black uppercase tracking-wider text-slate-600">Typography · {FONT_PRESETS.length} fonts</label>
                            <input id="rb-font-search" type="search" placeholder="Search language or font…" value={fontSearch} onChange={e=>setFontSearch(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm"/>
                            <select aria-label="Typography" value={selectedFont.id} onChange={e=>{ const found=FONT_PRESETS.find(f=>f.id===e.target.value); if(found) setSelectedFont(found); }} className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 focus:outline-none focus:border-teal-500">
                              {fontGroups.map(group=><optgroup label={group} key={group}>{visibleFonts.filter(font=>font.group===group).map(font=><option key={font.id} value={font.id}>{font.name}</option>)}</optgroup>)}
                            </select>
                            <p className="rb-font-example" dir="auto" style={{fontFamily:resumeFontFamily(selectedFont)}}>Aa · اردو · العربية · हिन्दी · Español</p>
                            <p className="text-[10px] text-slate-600">Selected fonts use web or installed fonts with language-aware fallback. System font appearance can vary by device.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

          </div>
          <footer className="rb-modal-footer"><span><CheckCircle2 size={16}/> Changes applied to your preview</span><button type="button" className="rb-design-done" onClick={closeDesignModal}>Done <Check size={15}/></button></footer>
        </div>
      </dialog>

      {/* Dynamic Floating Notification Toasts */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div 
            key={t.id} 
            className={`p-4 rounded-xl shadow-2xl border flex items-center gap-3 animate-slide-up pointer-events-auto backdrop-blur-md bg-white/90 ${
              t.type === 'success' ? 'border-emerald-500/50 text-emerald-700' :
              t.type === 'error' ? 'border-rose-500/50 text-rose-700' : 'border-teal-500/50 text-teal-700'
            }`}
          >
            <Sparkles className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{t.message}</p>
          </div>
        ))}
      </div>

      {/* Global AI Processing Overlay Panel */}
      {globalAiLoading && (
        <div className="fixed inset-0 z-50 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center">
          <div className="bg-white/90 border border-teal-500/20 p-8 rounded-3xl max-w-md text-center shadow-2xl flex flex-col items-center">
            <div className="relative mb-6">
              <div className="w-16 h-16 rounded-full border-4 border-teal-500/30 border-t-indigo-500 animate-spin"></div>
              <Sparkles className="w-6 h-6 text-teal-700 absolute inset-0 m-auto animate-pulse" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Open Resume Engine</h3>
            <p className="text-slate-600 text-sm">Gemini is working on your resume...</p>
          </div>
        </div>
      )}

      {/* Resume Import Modal */}
      {isImportResumeModalOpen && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsImportResumeModalOpen(false)}
              className="absolute top-4 right-4 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-teal-200/10 border border-teal-500/20 text-teal-700">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">Import Existing Resume</h3>
                <p className="text-xs text-slate-600">Upload JSON/text or paste resume content for AI mapping.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4">
              <div className="space-y-3">
                <label className="min-h-36 rounded-2xl border border-dashed border-slate-300 bg-white hover:border-teal-500/50 transition cursor-pointer flex flex-col items-center justify-center gap-3 p-4 text-center">
                  <FileText className="w-7 h-7 text-teal-700" />
                  <span className="text-xs font-bold text-slate-900">Choose File</span>
                  <span className="text-[10px] text-slate-600">JSON, TXT, or MD</span>
                  <input
                    type="file"
                    accept=".json,.txt,.md"
                    onChange={handleImportResumeFile}
                    className="hidden"
                  />
                </label>
                {importResumeFileName && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <span className="text-[10px] uppercase font-bold text-slate-600 block mb-1">Loaded File</span>
                    <p className="text-xs text-teal-800 break-all">{importResumeFileName}</p>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-600 uppercase">Resume Text / JSON</label>
                <textarea
                  rows={12}
                  value={importResumeText}
                  onChange={(e) => setImportResumeText(e.target.value)}
                  placeholder="Paste your resume text here..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-600 focus:outline-none focus:border-teal-500 leading-relaxed resize-y"
                />
                <div className="flex items-center justify-between text-[11px] text-slate-600">
                  <span>{importResumeText.trim().split(/\s+/).filter(Boolean).length} words detected</span>
                  <button
                    onClick={() => {
                      setImportResumeText('');
                      setImportResumeFileName('');
                    }}
                    className="hover:text-slate-700 transition"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:justify-end gap-3">
              <button
                onClick={() => setIsImportResumeModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyResumeImport}
                disabled={isImportingResume || !importResumeText.trim()}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-800 text-white hover:bg-teal-700 disabled:bg-teal-800/40 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {isImportingResume ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{isImportingResume ? 'Importing...' : 'Import Resume'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="rb-topbar">
        <div className="rb-brand">
          <div className="rb-mark"><FileText size={20} aria-hidden="true" /></div>
          <div>
            <strong>AI Touch <span>Resume Studio</span></strong>
            <small>Open Source AI Toolkit</small>
          </div>
        </div>
        <div className="rb-topbar-status">
          <span className="rb-status"><span aria-hidden="true" /> Gemini AI</span>
          <span className="rb-status"><CheckCircle2 size={14} /> Open Source</span>
          <button type="button" onClick={handleExportPdf} className="rb-download"><Download size={16} /> <span>Save as PDF</span></button>
        </div>
      </header>
      <div className="rb-navigation">
        <nav aria-label="Resume workspace" className="rb-tabs">
          {[
            ['dashboard', 'Control Dashboard', LayoutDashboard],
            ['builder', 'Resume Architect', FileText],
            ['matcher', 'Keyword Checklist', CheckCircle],
            ['coverletter', 'AI Cover Letters', MessageSquare],
            ['crm', 'Job Tracker CRM', Briefcase],
            ['coach', 'AI Career Coach', Compass],
          ].map(([id, label, Icon]) => (
            <button key={id} type="button" onClick={() => setActiveTab(id)}
              aria-current={activeTab === id ? 'page' : undefined}
              className={activeTab === id ? 'rb-tab is-active' : 'rb-tab'}>
              <Icon size={16} aria-hidden="true" /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="rb-profile-summary">
          <span className="rb-avatar" aria-hidden="true">{resumeData.personalInfo.fullName.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase() || 'CV'}</span>
          <div><strong>{resumeData.personalInfo.fullName || 'Your resume'}</strong><small>{activeResumeId.startsWith('res-import-') ? 'Imported resume · session workspace' : 'Sample resume · replace the sample details'}</small></div>
          <span className="rb-profile-stat"><strong>{resumeCompletionScore}%</strong> field completion</span>
        </div>
      </div>
      <div className="rb-content">
        {/* Dynamic Inner Component Panel (Switched based on State ActiveTab) */}
        <div className="rb-main min-w-0">
          
          {/* ==================== SCREEN 1: CONTROL DASHBOARD ==================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Open Source Welcome Hero Card */}
              <div className="relative bg-gradient-to-r from-white via-emerald-50/40 to-white border border-teal-500/10 p-6 rounded-3xl overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-80 h-80 bg-teal-200/10 rounded-full filter blur-3xl -z-10"></div>
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full">Open Source Core Active</span>
                    <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 mb-1">Welcome back, {resumeData.personalInfo.fullName.split(' ')[0]}!</h1>
                    <p className="text-slate-600 text-sm">Your active resume is ready to edit, review, print, and export with transparent local-first tooling.</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('builder')}
                    className="bg-teal-800 hover:bg-teal-700 text-white font-bold text-sm px-5 py-3 rounded-xl flex items-center gap-2 transition transform hover:-translate-y-0.5 active:translate-y-0 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Open Resume Editor</span>
                  </button>
                </div>
              </div>

              {/* Grid Metrics Display */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white/50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 uppercase">Live Templates</span>
                    <p className="text-2xl font-black text-slate-900 mt-1">{TEMPLATE_PRESETS.length} OSS</p>
                    <p className="text-xs text-teal-700 hover:underline cursor-pointer mt-1" onClick={() => setActiveTab('builder')}>Customize Styles</p>
                  </div>
                  <div className="p-3 bg-teal-200/10 rounded-xl text-teal-700">
                    <FileText className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white/50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 uppercase">Keyword Checklist</span>
                    <p className="text-2xl font-black text-emerald-700 mt-1">{atsAnalysisResult ? `${atsAnalysisResult.matched.length}/10` : "—"}</p>
                    <p className="text-xs text-slate-600 mt-1">keywords found in resume (demo)</p>
                  </div>
                  <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-700">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                </div>

                <div className="bg-white/50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-600 uppercase">Tracked Career Applications</span>
                    <p className="text-2xl font-black text-slate-900 mt-1">{jobsCRM.length} Active</p>
                    <p className="text-xs text-teal-700 hover:underline cursor-pointer mt-1" onClick={() => setActiveTab('crm')}>Manage Kanban CRM</p>
                  </div>
                  <div className="p-3 bg-teal-200/10 rounded-xl text-teal-700">
                    <Briefcase className="w-6 h-6" />
                  </div>
                </div>
              </div>

              {/* System Performance Graph and Recommendations */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Active Resumes Mini-List */}
                <div className="lg:col-span-7 bg-white/30 border border-slate-200 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-teal-700" />
                      <span>Created Resumes</span>
                    </h3>
                    <span className="text-xs text-slate-600 font-semibold uppercase">{savedResumes.length} profiles</span>
                  </div>

                  <div className="space-y-3">
                    {savedResumes.map((res) => (
                      <div key={res.id} className="bg-white/80 border border-slate-200/60 p-4 rounded-xl flex items-center justify-between hover:border-teal-500/30 transition">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-200">
                            <FileText className="w-5 h-5 text-teal-700" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 leading-snug">{res.name}</h4>
                            <p className="text-[10px] text-slate-600 mt-0.5">Last modified: {res.date} • Style: {res.template.toUpperCase()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <button 
                            onClick={() => {
                              setActiveTab('builder');
                              showToast(`Loaded ${res.name}`, "info");
                            }}
                            className="p-1.5 rounded bg-slate-50 border border-slate-200 hover:text-slate-900 transition text-slate-600 text-xs"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Rec Engine Recommendations Box */}
                <div className="lg:col-span-5 bg-gradient-to-b from-emerald-50/20 to-white/60 border border-teal-500/15 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                      <Sparkles className="w-4 h-4 text-teal-700" />
                      <span>Community Optimization Tips</span>
                    </h3>
                    <div className="space-y-3">
                      <div className="flex gap-2.5 items-start text-xs text-slate-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0"></span>
                        <p>Keyword checklist: add any missing skills from the checklist to your resume.</p>
                      </div>
                      <div className="flex gap-2.5 items-start text-xs text-slate-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0"></span>
                        <p>Write standard metrics for your Stanford University entry. Recruiters appreciate GPA, honors or high-impact research tags.</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-200/60">
                    <button 
                      onClick={() => setActiveTab('matcher')} 
                      className="w-full text-center py-2 bg-slate-50 border border-slate-200 hover:bg-white transition rounded-xl text-xs font-bold text-teal-700 block"
                    >
                      Check keywords
                    </button>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ==================== SCREEN 2: RESUME BUILDER ARCHITECT ==================== */}
          {activeTab === 'builder' && (
            <div className="space-y-6">
              
              {/* Reference-inspired document workspace and active controls */}
              <section className="rb-studio-intro">
                <div>
                  <span className="rb-eyebrow"><Sparkles size={13} aria-hidden="true" /> AI Resume Studio</span>
                  <h1>AI Resume Builder</h1>
                  <p>Build a resume that feels like you. Write, refine and preview in one workspace. Optional writing help uses Gemini.</p>
                </div>
                <div className="rb-intro-actions">
                  <button type="button" className="rb-light-button" onClick={() => setIsImportResumeModalOpen(true)}><Upload size={15}/> Import Resume</button>
                  <button type="button" className="rb-light-button" onClick={handleExportResumeJson}><Download size={15}/> Backup Config</button>
                  <button type="button" className="rb-light-button" onClick={handlePrintResume}><Printer size={15}/> Print Resume</button>
                  <button type="button" className="rb-light-button" onClick={openTemplateModal} aria-haspopup="dialog" aria-expanded={templateModalOpen}><Sliders size={15}/> Change template</button>
                </div>
              </section>
                  <section className="rb-overview rb-overview-topline" aria-label="Resume overview">
                    <div className="rb-overview-top">
                      <div className="rb-ring" style={{ '--rb-progress': resumeCompletionScore + '%' }} role="img" aria-label={'Field completion ' + resumeCompletionScore + ' percent'}>
                        <span>{resumeCompletionScore}%</span>
                      </div>
                      <div><span className="rb-eyebrow">Overview</span><h2>Field completion</h2><p>{completedChecks} of {requiredChecks.length} basic checks filled. This measures field presence, not ATS compatibility or resume quality.</p></div>
                    </div>
                    <div className="rb-completion-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={resumeCompletionScore} aria-label="Basic field completion"><span style={{width:resumeCompletionScore+'%'}} /></div>
                    <details className="rb-progress-details"><summary>Resume overview · details &amp; section progress</summary>
                    <div className="rb-metrics">
                      <div><strong>{resumeWordCount}</strong><span>Summary, experience & skill words</span></div>
                      <div><strong>{resumeData.experience.length}</strong><span>Experience entries</span></div>
                      <div><strong>{resumeData.education.length}</strong><span>Education entries</span></div>
                      <div><strong>{resumeData.skills.length}</strong><span>Skills listed</span></div>
                    </div>
                    <div className="rb-progress-list">
                      {sectionProgress.map(section => <button type="button" key={section.id} onClick={() => goToSection(section.id)}>
                        <span>{section.label}</span><span className="rb-progress-track" aria-hidden="true"><span style={{width: section.checks.filter(Boolean).length / section.checks.length * 100 + '%'}} /></span><small>{section.optional ? (section.checks.every(Boolean) ? "Added" : "Optional") : section.checks.filter(Boolean).length + "/" + section.checks.length}</small>
                      </button>)}
                    </div>
                                      </details>
</section>
              <div className="rb-view-toolbar">
                <nav aria-label="Resume editor sections" className="rb-steps">
                  {sectionProgress.map((section, index) => (
                    <button key={section.id} type="button" className={activeSection === section.id ? 'rb-step is-active' : 'rb-step'} aria-current={activeSection === section.id ? 'step' : undefined} aria-controls={"rb-section-" + section.id} onClick={() => goToSection(section.id)}>
                      <span className="rb-step-number">{section.checks.every(Boolean) ? <Check size={12} aria-label="Complete" /> : index + 1}</span>{section.label}
                    </button>
                  ))}
                </nav>
                <div className="rb-view-actions">
                <div className="rb-view-controls" role="group" aria-label="Workspace view">
                  {[['split','Editor + preview', LayoutDashboard],['edit','Editor',Edit2],['preview','Preview',Eye]].map(([id,label,Icon]) => (
                    <button key={id} type="button" onClick={() => setStudioView(id)} aria-pressed={studioView === id} className={studioView === id ? 'is-active' : ''}><Icon size={14}/>{label}</button>
                  ))}
                </div>
                <button type="button" className="rb-design-trigger" aria-haspopup="dialog" aria-expanded={designModalOpen} aria-controls="rb-design-dialog" onClick={openDesignModal}><Settings size={17} aria-hidden="true"/><span>Design Settings</span><ChevronRight size={15} aria-hidden="true"/></button>
                </div>
              </div>
              <div className="rb-workspace" data-view={studioView}>
                {/* Editing sections and a live-document preview share the same state. */}
                <div className="rb-editor space-y-5" hidden={studioView === 'preview'}>
                  <div className="rb-wizard-heading"><span className="rb-eyebrow">Step {currentSectionIndex + 1} of {sectionProgress.length}</span><strong>{sectionProgress[currentSectionIndex].label}</strong>{sectionProgress[currentSectionIndex].optional && <small>Optional</small>}</div>
                  {/* Tab 1: Personal Information Form block */}
                  <div id="rb-section-personal" tabIndex={-1} hidden={activeSection !== 'personal'} className="bg-white/40 border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
                      <User className="w-4 h-4 text-teal-700" />
                      <h3 className="text-sm font-bold text-slate-900">1. Personal Information</h3>
                    </div>
                    <div className="rb-form-grid grid grid-cols-1 gap-4">
                      <div className="space-y-1">
                        <label htmlFor="rb-fullName" className="text-[10px] font-bold text-slate-600 uppercase">Full Name</label>
                        <input dir="auto" id="rb-fullName" 
                          type="text" 
                          value={resumeData.personalInfo.fullName}
                          onChange={(e) => handleUpdatePersonalInfo('fullName', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="rb-jobTitle" className="text-[10px] font-bold text-slate-600 uppercase">Target Job Title</label>
                        <input dir="auto" id="rb-jobTitle" 
                          type="text" 
                          value={resumeData.personalInfo.jobTitle}
                          onChange={(e) => handleUpdatePersonalInfo('jobTitle', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="rb-email" className="text-[10px] font-bold text-slate-600 uppercase">Email Address</label>
                        <input dir="auto" id="rb-email" 
                          type="email" 
                          value={resumeData.personalInfo.email}
                          onChange={(e) => handleUpdatePersonalInfo('email', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="rb-phone" className="text-[10px] font-bold text-slate-600 uppercase">Phone Number</label>
                        <input dir="auto" id="rb-phone" 
                          type="text" 
                          value={resumeData.personalInfo.phone}
                          onChange={(e) => handleUpdatePersonalInfo('phone', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="rb-location" className="text-[10px] font-bold text-slate-600 uppercase">Location (City, State)</label>
                        <input dir="auto" id="rb-location" 
                          type="text" 
                          value={resumeData.personalInfo.location}
                          onChange={(e) => handleUpdatePersonalInfo('location', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="rb-website" className="text-[10px] font-bold text-slate-600 uppercase">Personal Website</label>
                        <input dir="auto" id="rb-website" 
                          type="text" 
                          value={resumeData.personalInfo.website}
                          onChange={(e) => handleUpdatePersonalInfo('website', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label htmlFor="rb-linkedin" className="text-[10px] font-bold text-slate-600 uppercase">LinkedIn URL (optional)</label>
                        <input dir="auto" id="rb-linkedin" type="url" value={resumeData.personalInfo.linkedin}
                          onChange={(e) => handleUpdatePersonalInfo('linkedin', e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm text-slate-900 focus:outline-none focus:border-teal-500" />
                      </div>
                    </div>
                  </div>

                  {/* Tab 2: Professional Summary Input with integrated AI optimization */}
                  <div id="rb-section-summary" tabIndex={-1} hidden={activeSection !== 'summary'} className="bg-white/40 border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="rb-section-heading flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-teal-700" />
                        <h3 className="text-sm font-bold text-slate-900">2. Professional Profile Summary</h3>
                      </div>
                      <button 
                        onClick={handleAiImproveSummary}
                        className="text-xs bg-teal-200/10 hover:bg-teal-200/20 text-teal-800 font-bold px-2.5 py-1 rounded flex items-center gap-1 transition"
                      >
                        <Sparkles className="w-3 h-3 text-teal-700" />
                        <span>AI Polish Summary</span>
                      </button>
                    </div>
                    <div className="space-y-1">
                      <textarea dir="auto" 
                        rows={5}
                        value={resumeData.summary}
                        onChange={(e) => handleUpdateSummary(e.target.value)}
                        placeholder="Draft your overarching experience timeline here. Let our AI upgrade action keywords dynamically."
                        aria-label="Professional summary" className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-slate-900 focus:outline-none focus:border-teal-500"
                      />
                      <div className="flex justify-between text-[11px] text-slate-600 pt-1">
                        <span>Characters: {resumeData.summary.length}</span>
                        <span>Estimated Word Count: {resumeData.summary.split(/\s+/).filter(Boolean).length}</span>
                      </div>
                    </div>
                  </div>

                  {/* Tab 3: Work Experience dynamic block constructor */}
                  <div id="rb-section-experience" tabIndex={-1} hidden={activeSection !== 'experience'} className="bg-white/40 border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="rb-section-heading flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-teal-700" />
                        <h3 className="text-sm font-bold text-slate-900">3. Professional Work History</h3>
                      </div>
                      <button 
                        onClick={handleAddExperience}
                        className="px-2.5 py-1 text-xs font-bold bg-teal-800 hover:bg-teal-700 text-white rounded transition flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Job Block</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {resumeData.experience.map((exp, expIdx) => (
                        <div key={exp.id} className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-3 relative">
                          <button 
                            aria-label="Remove experience entry"
                            onClick={() => handleRemoveExperience(exp.id)}
                            className="rb-remove text-slate-600 hover:text-rose-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          
                          <div className="rb-form-grid grid grid-cols-1 gap-3">
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-600 uppercase">Company Name</label>
                              <input dir="auto" 
                                type="text" 
                                value={exp.company}
                                onChange={(e) => handleExperienceChange(expIdx, 'company', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-900 focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-600 uppercase">Position Role</label>
                              <input dir="auto" 
                                type="text" 
                                value={exp.position}
                                onChange={(e) => handleExperienceChange(expIdx, 'position', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-900 focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-600 uppercase">Dates / Duration</label>
                              <input dir="auto" 
                                type="text" 
                                value={exp.duration}
                                onChange={(e) => handleExperienceChange(expIdx, 'duration', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-900 focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-bold text-slate-600 uppercase">Location</label>
                              <input dir="auto" 
                                type="text" 
                                value={exp.location}
                                onChange={(e) => handleExperienceChange(expIdx, 'location', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-900 focus:outline-none"
                              />
                            </div>
                          </div>

                          {/* Achievements list tracker */}
                          <div className="space-y-2 pt-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-slate-600 uppercase">Key Role Achievements & Metrics</span>
                              <button 
                                onClick={() => handleAiImproveAchievements(expIdx)}
                                className="text-[10px] text-teal-700 hover:underline font-bold flex items-center gap-1"
                              >
                                <Sparkles className="w-3 h-3" />
                                <span>Boost Metrics with AI</span>
                              </button>
                            </div>

                            {exp.achievements.map((ach, achIdx) => (
                              <div key={achIdx} className="flex gap-2 items-center">
                                <input dir="auto" 
                                  type="text" 
                                  value={ach}
                                  onChange={(e) => handleAchievementChange(expIdx, achIdx, e.target.value)}
                                  className="w-full bg-white border border-slate-200/60 rounded p-2 text-xs text-slate-900 focus:outline-none"
                                />
                                <button 
                                  aria-label="Remove bullet point"
                                  onClick={() => handleRemoveAchievement(expIdx, achIdx)}
                                  className="text-slate-600 hover:text-rose-700 shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}

                            <button 
                              onClick={() => handleAddAchievement(expIdx)}
                              className="text-[10px] text-teal-700 hover:text-teal-800 font-bold flex items-center gap-1 pt-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Bullet Point</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tab 4: Education History Block */}
                  <div id="rb-section-education" tabIndex={-1} hidden={activeSection !== 'education'} className="bg-white/40 border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="rb-section-heading flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-teal-700" />
                        <h3 className="text-sm font-bold text-slate-900">4. Education</h3>
                      </div>
                      <button 
                        onClick={handleAddEducation}
                        className="px-2.5 py-1 text-xs font-bold bg-teal-800 hover:bg-teal-700 text-white rounded transition flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add Education</span>
                      </button>
                    </div>

                    <div className="space-y-4">
                      {resumeData.education.map((edu, eduIdx) => (
                        <div key={edu.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl relative space-y-3">
                          <button 
                            aria-label="Remove education entry"
                            onClick={() => handleRemoveEducation(edu.id)}
                            className="rb-remove text-slate-600 hover:text-rose-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <div className="rb-form-grid grid grid-cols-1 gap-3">
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 uppercase">Institution</label>
                              <input dir="auto" 
                                type="text" 
                                value={edu.institution}
                                onChange={(e) => handleEducationChange(eduIdx, 'institution', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-900 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 uppercase">Degree</label>
                              <input dir="auto" 
                                type="text" 
                                value={edu.degree}
                                onChange={(e) => handleEducationChange(eduIdx, 'degree', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-900 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 uppercase">Dates</label>
                              <input dir="auto" 
                                type="text" 
                                value={edu.duration}
                                onChange={(e) => handleEducationChange(eduIdx, 'duration', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-900 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 uppercase">Location</label>
                              <input dir="auto" 
                                type="text" 
                                value={edu.location}
                                onChange={(e) => handleEducationChange(eduIdx, 'location', e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded p-2 text-xs text-slate-900 focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tab 5: Skills Tag Matrix constructor */}
                  <div id="rb-section-skills" tabIndex={-1} hidden={activeSection !== 'skills'} className="bg-white/40 border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="rb-section-heading flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-teal-700" />
                        <h3 className="text-sm font-bold text-slate-900">5. Skill Matrix</h3>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {resumeData.skills.map((skill) => (
                        <span 
                          key={skill} 
                          className="px-3 py-1 rounded-lg bg-teal-200/10 border border-teal-500/20 text-xs font-bold text-teal-800 flex items-center gap-1.5"
                        >
                          <span>{skill}</span>
                          <button aria-label={'Remove skill ' + skill} onClick={() => handleRemoveSkill(skill)} className="hover:text-slate-900">&times;</button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input dir="auto" 
                        type="text" 
                        placeholder="Add professional skill keyword..." 
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleAddSkill(e.currentTarget.value);
                            e.currentTarget.value = '';
                          }
                        }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-900 focus:outline-none"
                      />
                      <button 
                        onClick={(e) => {
                          const input = e.currentTarget.previousSibling;
                          if (input) {
                            handleAddSkill(input.value);
                            input.value = '';
                          }
                        }}
                        className="px-4 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold border border-slate-200"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Optional sections are editable and persist across steps. */}
                  <div id="rb-section-projects" tabIndex={-1} hidden={activeSection !== 'projects'} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="rb-section-heading flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div className="flex items-center gap-2"><Folder className="w-4 h-4 text-teal-700"/><h3 className="text-sm font-bold">6. Projects</h3></div>
                      <button type="button" className="rb-light-button" onClick={() => setResumeData(prev => ({...prev,projects:[...prev.projects,{id:'proj-'+Date.now(),title:'',role:'',link:'',description:''}]}))}><Plus size={14}/> Add project</button>
                    </div>
                    {resumeData.projects.length === 0 && <p className="text-sm text-slate-600">Add a project that demonstrates your skills, or skip this optional step.</p>}
                    {resumeData.projects.map((project,index) => (
                      <article key={project.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                        <div className="flex items-center justify-between"><strong className="text-xs">Project {index+1}</strong><button type="button" className="rb-remove text-slate-600 hover:text-rose-700" aria-label={'Remove project '+(index+1)} onClick={() => setResumeData(prev => ({...prev,projects:prev.projects.filter(item=>item.id!==project.id)}))}><Trash2 size={16}/></button></div>
                        {['title','role','link','description'].map(field => (
                          <label key={field} className="block space-y-1">
                            <span className="text-xs font-bold capitalize text-slate-600">{field === 'link' ? 'Project URL' : field}</span>
                            {field === 'description' ? <textarea dir="auto" rows={4} value={project[field]} onChange={e=>setResumeData(prev=>({...prev,projects:prev.projects.map(item=>item.id===project.id?{...item,[field]:e.target.value}:item)}))} className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm"/> : <input dir="auto" type="text" value={project[field]} onChange={e=>setResumeData(prev=>({...prev,projects:prev.projects.map(item=>item.id===project.id?{...item,[field]:e.target.value}:item)}))} className="w-full bg-white border border-slate-200 rounded-lg p-2 text-sm" />}
                          </label>
                        ))}
                      </article>
                    ))}
                  </div>
                  {[
                    ['certifications','7. Certifications',Award,'Add certification','E.g. AWS Certified Developer'],
                    ['languages','8. Languages',Globe,'Add language','E.g. English — Fluent'],
                  ].map(([field,title,Icon,action,placeholder]) => (
                    <div key={field} id={'rb-section-'+field} tabIndex={-1} hidden={activeSection!==field} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                      <div className="rb-section-heading flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                        <div className="flex items-center gap-2"><Icon className="w-4 h-4 text-teal-700"/><h3 className="text-sm font-bold">{title}</h3></div>
                        <button type="button" className="rb-light-button" onClick={()=>setResumeData(prev=>({...prev,[field]:[...prev[field],'']}))}><Plus size={14}/>{action}</button>
                      </div>
                      {resumeData[field].length===0 && <p className="text-sm text-slate-600">This section is optional. Add an entry or move to the next step.</p>}
                      {resumeData[field].map((value,index) => (
                        <div className="flex gap-2" key={index}>
                          <input dir="auto" aria-label={title.slice(3)+' '+(index+1)} type="text" placeholder={placeholder} value={value} className="min-w-0 flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2 text-sm" onChange={e=>setResumeData(prev=>({...prev,[field]:prev[field].map((item,i)=>i===index?e.target.value:item)}))} />
                          <button type="button" className="rb-light-button shrink-0" aria-label={'Remove '+field+' entry '+(index+1)} onClick={()=>setResumeData(prev=>({...prev,[field]:prev[field].filter((_,i)=>i!==index)}))}><Trash2 size={16}/></button>
                        </div>
                      ))}
                    </div>
                  ))}
                  <div className="rb-editor-footer">
                    <button type="button" className="rb-light-button" disabled={currentSectionIndex === 0} onClick={() => goToSection(sectionProgress[currentSectionIndex - 1].id)}>← Previous</button>
                    <span aria-live="polite">Step {currentSectionIndex + 1} of {sectionProgress.length}</span>
                    <button type="button" className="rb-light-button" onClick={() => currentSectionIndex === sectionProgress.length - 1 ? setStudioView('preview') : goToSection(sectionProgress[currentSectionIndex + 1].id)}>
                      {currentSectionIndex === sectionProgress.length - 1 ? 'Preview' : 'Next'} →
                    </button>
                  </div>
                </div>

                {/* ==================== RIGHT PANEL: REAL-TIME PREMIUM THEME PREVIEW ==================== */}
                <div className="rb-preview-stack space-y-4" hidden={studioView === 'edit'}>
                  
                  <div className="rounded-3xl border border-slate-200 bg-white/70 p-3 shadow-xl shadow-slate-200/30">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <span className="flex items-center gap-1.5 text-xs font-black text-slate-900">
                          <Eye className="w-4 h-4 text-teal-700" />
                          <span>Live Resume Preview</span>
                        </span>
                        <p className="mt-1 text-[11px] text-slate-600">A4 print-ready canvas / {activeTemplateName}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 items-center">
                        <button type="button" onClick={openTemplateModal} aria-haspopup="dialog" aria-expanded={templateModalOpen} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-teal-500/40 hover:text-slate-900"><Sliders size={14}/> Change template</button>
                        <button
                          onClick={handlePrintResume}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-teal-500/40 hover:text-slate-900"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print Resume</span>
                        </button>
                        <button
                          onClick={handleExportPdf}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-3 py-2 text-xs font-black text-white shadow-lg shadow-emerald-900/20 transition hover:bg-teal-700"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Save as PDF</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Clean Render Canvas container */}
                  <div className="rb-paper-frame" ref={previewFrameRef} aria-label="Live resume document preview">
                    <div 
                      id="resume-canvas-render" dir="auto" data-resume-font={selectedFont.id}
                      className={"rb-document bg-white text-slate-900 min-h-[297mm] relative border border-slate-300/40 " + (proTemplate ? "rb-pro-document" : "p-8")}
                      style={{ 
                        zoom: previewFit * zoomLevel / 100,
                        fontFamily: resumeFontFamily(selectedFont),
                      }}
                    >
                      {proTemplate && (
                        <>
                          <style>{PRO_RESUME_CSS}</style>
                          <div dangerouslySetInnerHTML={{ __html: buildProResumeMarkup(resumeData, proTemplate, selectedColor, selectedFont) }} />
                        </>
                      )}
                      {/* ACCENT COLORED TOP BANNER OR SIDEBAR ACCORDING TO ACTIVE SELECTED TEMPLATE STYLE */}
                      {selectedTemplate === 'modern' && (
                        <div className="absolute top-0 left-0 w-3 h-full" style={{ backgroundColor: selectedColor.primary }}></div>
                      )}

                      {/* THEME DESIGN 1: ATS MINIMALIST */}
                      {selectedTemplate === 'ats' && (
                        <div className="space-y-6">
                          <div className="text-center border-b pb-4">
                            <h2 className="text-2xl font-bold tracking-tight uppercase" style={{ color: selectedColor.primary }}>
                              {resumeData.personalInfo.fullName}
                            </h2>
                            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-0.5">{resumeData.personalInfo.jobTitle}</p>
                            <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10px] text-slate-500 mt-2">
                              <span>{resumeData.personalInfo.email}</span>
                              <span>•</span>
                              <span>{resumeData.personalInfo.phone}</span>
                              <span>•</span>
                              <span>{resumeData.personalInfo.location}</span>
                              <span>•</span>
                              <span className="underline">{resumeData.personalInfo.website}</span>
                              {resumeData.personalInfo.linkedin && <span>{resumeData.personalInfo.linkedin}</span>}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <h3 className="text-xs font-bold uppercase tracking-wider pb-1 border-b" style={{ color: selectedColor.primary }}>Professional Summary</h3>
                            <p className="text-xs text-slate-600 leading-relaxed text-justify">{resumeData.summary}</p>
                          </div>

                          <div className="space-y-3">
                            <h3 className="text-xs font-bold uppercase tracking-wider pb-1 border-b" style={{ color: selectedColor.primary }}>Experience Highlights</h3>
                            {resumeData.experience.map((exp) => (
                              <div key={exp.id} className="space-y-1">
                                <div className="flex justify-between items-baseline">
                                  <span className="text-xs font-bold text-slate-800">{exp.position} — <span className="font-semibold text-slate-500">{exp.company}</span></span>
                                  <span className="text-[10px] text-slate-400 font-mono">{exp.duration}</span>
                                </div>
                                <p className="text-[10px] italic text-slate-400">{exp.location}</p>
                                <ul className="list-disc pl-4 text-slate-600 text-[11px] leading-relaxed space-y-0.5">
                                  {exp.achievements.map((ach, idx) => (
                                    <li key={idx}>{ach}</li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <h3 className="text-xs font-bold uppercase tracking-wider pb-1 border-b" style={{ color: selectedColor.primary }}>Technical Core Skills</h3>
                              <div className="flex flex-wrap gap-1.5">
                                {resumeData.skills.map(s => (
                                  <span key={s} className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">{s}</span>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <h3 className="text-xs font-bold uppercase tracking-wider pb-1 border-b" style={{ color: selectedColor.primary }}>Education</h3>
                              {resumeData.education.map((edu) => (
                                <div key={edu.id} className="text-[10px] leading-tight space-y-0.5">
                                  <p className="font-bold text-slate-700">{edu.degree}</p>
                                  <p className="text-slate-500">{edu.institution} • {edu.duration}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* THEME DESIGN 2: MODERN ACCENT STYLE */}
                      {selectedTemplate === 'modern' && (
                        <div className="space-y-5 pl-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h2 className="text-2xl font-black text-slate-900 tracking-tight">{resumeData.personalInfo.fullName}</h2>
                              <p className="text-sm font-bold tracking-widest uppercase" style={{ color: selectedColor.primary }}>{resumeData.personalInfo.jobTitle}</p>
                            </div>
                            <div className="text-right text-[10px] text-slate-500 space-y-0.5">
                              <p>{resumeData.personalInfo.email}</p>
                              <p>{resumeData.personalInfo.phone}</p>
                              <p>{resumeData.personalInfo.location}</p>
                              <p className="font-mono text-indigo-600">{resumeData.personalInfo.website}</p>
                              {resumeData.personalInfo.linkedin && <p>{resumeData.personalInfo.linkedin}</p>}
                            </div>
                          </div>

                          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-xs text-slate-600 leading-relaxed text-justify">{resumeData.summary}</p>
                          </div>

                          <div className="space-y-4">
                            <h3 className="text-xs font-bold uppercase tracking-widest border-l-4 pl-2" style={{ borderColor: selectedColor.primary, color: selectedColor.primary }}>Experience Timeline</h3>
                            {resumeData.experience.map((exp) => (
                              <div key={exp.id} className="space-y-1 relative">
                                <div className="flex justify-between items-baseline">
                                  <h4 className="text-xs font-bold text-slate-800">{exp.position} <span className="text-slate-400 font-normal">at</span> {exp.company}</h4>
                                  <span className="text-[10px] font-semibold text-slate-400">{exp.duration}</span>
                                </div>
                                <ul className="list-disc pl-4 text-slate-600 text-[11px] leading-relaxed space-y-0.5">
                                  {exp.achievements.map((ach, idx) => (
                                    <li key={idx}>{ach}</li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>

                          <div className="grid grid-cols-12 gap-4 border-t pt-4">
                            <div className="col-span-8 space-y-2">
                              <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: selectedColor.primary }}>Core Capabilities</h3>
                              <div className="flex flex-wrap gap-1">
                                {resumeData.skills.map(s => (
                                  <span key={s} className="text-[9px] bg-slate-100 text-slate-700 px-2 py-1 rounded" style={{ borderLeft: `2px solid ${selectedColor.primary}` }}>{s}</span>
                                ))}
                              </div>
                            </div>
                            <div className="col-span-4 space-y-2">
                              <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: selectedColor.primary }}>Education</h3>
                              {resumeData.education.map(edu => (
                                <div key={edu.id} className="text-[10px]">
                                  <p className="font-bold text-slate-700">{edu.institution}</p>
                                  <p className="text-slate-500">{edu.degree}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* FALLBACK TEMPLATES: EXECUTIVE / TECH COMPACT RENDERING (Toggled smoothly via Javascript state) */}
                      {(!proTemplate && selectedTemplate !== 'ats' && selectedTemplate !== 'modern') && (
                        <div className={"space-y-5 rb-legacy-"+selectedTemplate} style={{'--rb-legacy-accent':selectedColor.primary}}>
                          <div className="rb-legacy-header p-4 bg-slate-900 text-white rounded-xl flex justify-between items-center" style={{ backgroundColor: selectedColor.secondary }}>
                            <div>
                              <h2 className="text-xl font-bold tracking-tight">{resumeData.personalInfo.fullName}</h2>
                              <p className="text-xs text-indigo-300 font-semibold">{resumeData.personalInfo.jobTitle}</p>
                            </div>
                            <div className="text-right text-[9px] text-indigo-200">
                              <p>{resumeData.personalInfo.email}</p>
                              <p>{resumeData.personalInfo.phone}</p>
                              <p>{resumeData.personalInfo.location}</p>
                              {resumeData.personalInfo.website && <p>{resumeData.personalInfo.website}</p>}
                              {resumeData.personalInfo.linkedin && <p>{resumeData.personalInfo.linkedin}</p>}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <h4 className="text-xs font-bold uppercase border-b pb-1" style={{ color: selectedColor.primary }}>Core Professional Trajectory</h4>
                            <p className="text-xs text-slate-600 leading-relaxed">{resumeData.summary}</p>
                          </div>

                          <div className="space-y-3">
                            <h4 className="text-xs font-bold uppercase border-b pb-1" style={{ color: selectedColor.primary }}>Experience Milestones</h4>
                            {resumeData.experience.map((exp) => (
                              <div key={exp.id} className="space-y-1">
                                <p className="text-xs font-bold text-slate-800">{exp.position} — <span className="font-medium text-slate-500">{exp.company}</span></p>
                                <ul className="list-disc pl-4 text-slate-600 text-[10px] space-y-0.5">
                                  {exp.achievements.slice(0, 2).map((ach, i) => <li key={i}>{ach}</li>)}
                                </ul>
                              </div>
                            ))}
                          </div>

                          <div className="space-y-2 pt-2">
                            <h4 className="text-xs font-bold uppercase border-b pb-1" style={{ color: selectedColor.primary }}>Capabilities & Certifications</h4>
                            <p className="text-[10px] text-slate-600"><strong>Languages:</strong> {resumeData.languages.join(', ')}</p>
                            <p className="text-[10px] text-slate-600"><strong>Technical Focus:</strong> {resumeData.skills.join(', ')}</p>
                          </div>
                        </div>
                      )}

                      {!proTemplate && (
                        <div className="mt-5 space-y-4">
                          {!['ats','modern'].includes(selectedTemplate) && resumeData.education.length>0 && (
                            <section className="space-y-2"><h3 className="text-xs font-bold uppercase border-b pb-1" style={{color:selectedColor.primary}}>Education</h3>
                              {resumeData.education.map(edu=><div key={edu.id} className="text-[10px]"><strong>{edu.degree}</strong><p>{edu.institution} · {edu.duration}</p></div>)}</section>
                          )}
                          {resumeData.projects.some(project=>project.title.trim()) && <section className="space-y-2"><h3 className="text-xs font-bold uppercase border-b pb-1" style={{color:selectedColor.primary}}>Projects</h3>{resumeData.projects.filter(project=>project.title.trim()).map(project=><div key={project.id} className="text-[10px] space-y-1"><strong>{project.title}</strong><p>{[project.role,project.link].filter(Boolean).join(' · ')}</p><p>{project.description}</p></div>)}</section>}
                          {resumeData.certifications.some(value=>value.trim()) && <section><h3 className="text-xs font-bold uppercase border-b pb-1" style={{color:selectedColor.primary}}>Certifications</h3><p className="text-[10px]">{resumeData.certifications.filter(value=>value.trim()).join(' · ')}</p></section>}
                          {['ats','modern'].includes(selectedTemplate) && resumeData.languages.some(value=>value.trim()) && <section><h3 className="text-xs font-bold uppercase border-b pb-1" style={{color:selectedColor.primary}}>Languages</h3><p className="text-[10px]">{resumeData.languages.filter(value=>value.trim()).join(' · ')}</p></section>}
                        </div>
                      )}
                    </div>
                  </div>



                </div>

              </div>

            </div>
          )}

          {/* ==================== SCREEN 3: ATS SCORECARD & MATCH ENGINE ==================== */}
          {activeTab === 'matcher' && (
            <div className="space-y-6">
              
              <div className="bg-white/40 border border-slate-200 p-6 rounded-3xl">
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 mb-1">
                  <CheckCircle className="w-5 h-5 text-teal-700" />
                  <span>Keyword Checklist (Demo)</span>
                </h2>
                <p className="text-xs text-slate-600">Paste your target job description below for reference. The demo checklist checks 10 common tech keywords against your resume — it does not analyze the job description and is not an ATS score.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Inputs Pane left */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="bg-white/60 border border-slate-200 p-5 rounded-2xl space-y-3">
                    <span className="text-xs font-bold text-slate-700 block">Target Job Description</span>
                    <textarea 
                      rows={10}
                      value={jobDescriptionInput}
                      onChange={(e) => setJobDescriptionInput(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-teal-500 font-mono leading-relaxed"
                    />
                    <div className="flex justify-end pt-1">
                      <button 
                        onClick={() => runATSAnalysis(false)}
                        disabled={isAnalyzingATS}
                        className="px-5 py-2.5 bg-teal-800 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition flex items-center gap-2"
                      >
                        {isAnalyzingATS ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                        <span>Run keyword check</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Score Output Right */}
                <div className="lg:col-span-6 space-y-4">
                  
                  {atsAnalysisResult ? (
                    <div className="bg-white/40 border border-slate-200 p-5 rounded-2xl space-y-6">
                      
                      {/* Keyword checklist summary (no score) */}
                      <div className="flex items-center gap-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">Keyword checklist — {atsAnalysisResult.matched.length} of 10 found</h4>
                          <p className="text-xs text-slate-600 mt-1">Demo checklist only. It checks 10 common tech keywords against your resume text; it is not an ATS score and the pasted job description is not analyzed yet.</p>
                        </div>
                      </div>

                      {/* Matching and Missing keywords */}
                      <div className="space-y-4">
                        <div>
                          <span className="text-[10px] font-bold text-slate-600 uppercase block mb-1.5">Matched Keywords ({atsAnalysisResult.matched.length})</span>
                          <div className="flex flex-wrap gap-1.5">
                            {atsAnalysisResult.matched.map(m => (
                              <span key={m} className="px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-700 flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                <span>{m.toUpperCase()}</span>
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-slate-600 uppercase block mb-1.5">Missing Crucial Skills ({atsAnalysisResult.missing.length})</span>
                          <div className="flex flex-wrap gap-1.5">
                            {atsAnalysisResult.missing.map(m => (
                              <span key={m} className="px-2.5 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-[10px] font-bold text-rose-700 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" />
                                <span>{m.toUpperCase()}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Bulleted Action suggestions */}
                      <div className="space-y-3 pt-4 border-t border-slate-200">
                        <span className="text-xs font-bold text-slate-900 block">Actionable Improvements</span>
                        <div className="space-y-2">
                          {atsAnalysisResult.improvements.map((imp, idx) => (
                            <div key={idx} className="flex gap-2.5 items-start text-xs text-slate-600">
                              <span className="w-1.5 h-1.5 rounded-full bg-teal-200 mt-1.5 shrink-0"></span>
                              <p>{imp}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="bg-white/30 border border-slate-200 p-8 rounded-2xl text-center text-slate-600">
                      <Sparkles className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                      <p className="text-sm">Run the check to see matched and missing keywords.</p>
                    </div>
                  )}

                </div>

              </div>

            </div>
          )}

          {/* ==================== SCREEN 4: COVER LETTER GENERATOR ==================== */}
          {activeTab === 'coverletter' && (
            <div className="space-y-6">
              
              <div className="bg-white/40 border border-slate-200 p-6 rounded-3xl">
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 mb-1">
                  <MessageSquare className="w-5 h-5 text-teal-700" />
                  <span>AI Cover Letter Architect</span>
                </h2>
                <p className="text-xs text-slate-600">Generate tailor-fitted, high-conversion formal business narratives aligning to corporate standards.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Configuration settings on left */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-white/60 border border-slate-200 p-5 rounded-2xl space-y-4">
                    <span className="text-xs font-bold text-slate-900 block">Tone & Style Selection</span>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {['executive', 'formal', 'technical', 'creative'].map(style => (
                        <button 
                          key={style}
                          onClick={() => setCoverLetterStyle(style)}
                          className={`p-3 rounded-xl border text-xs font-bold capitalize transition text-center ${
                            coverLetterStyle === style ? 'border-teal-500 bg-teal-200/10 text-teal-800' : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {style} Style
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-600 uppercase">Hiring Company Context</label>
                      <input 
                        type="text" 
                        placeholder="Company name (e.g. Anthropic AI)" 
                        className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none"
                      />
                    </div>

                    <button 
                      onClick={handleGenerateCoverLetter}
                      disabled={isGeneratingCoverLetter}
                      className="w-full text-center py-3 bg-teal-800 hover:bg-teal-700 disabled:bg-teal-800/50 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
                    >
                      {isGeneratingCoverLetter ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      <span>Generate Corporate Cover Letter</span>
                    </button>
                  </div>
                </div>

                {/* Cover letter text results pane */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="bg-white/40 border border-slate-200 p-5 rounded-2xl space-y-4 min-h-[400px]">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                      <span className="text-xs font-bold text-slate-900">Generated Letter Output</span>
                      {coverLetterResult && (
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(coverLetterResult);
                            showToast("Copied cover letter to clipboard!", "success");
                          }}
                          className="px-2.5 py-1 text-[10px] bg-slate-50 border border-slate-200 hover:text-slate-900 rounded transition flex items-center gap-1 text-slate-600"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Letter</span>
                        </button>
                      )}
                    </div>

                    {coverLetterResult ? (
                      <div className="text-xs text-slate-700 leading-relaxed font-mono whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-200">
                        {coverLetterResult}
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center text-slate-600 py-16">
                        <MessageSquare className="w-10 h-10 text-slate-700 mb-3" />
                        <p className="text-sm">Click generate above to turn resume details into a clear introductory statement.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ==================== SCREEN 5: JOB TRACKER CRM ==================== */}
          {activeTab === 'crm' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white/40 border border-slate-200 p-6 rounded-3xl">
                <div>
                  <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-teal-700" />
                    <span>Job Applications Tracker CRM</span>
                  </h2>
                  <p className="text-xs text-slate-600">Keep absolute tracks of interviews, notes, and pending offers in this interactive pipeline dashboard.</p>
                </div>
                <button 
                  onClick={() => setNewJobModal(true)}
                  className="bg-teal-800 hover:bg-teal-700 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Application Card</span>
                </button>
              </div>

              {/* Add Job Modal popup block */}
              {newJobModal && (
                <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                  <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 relative">
                    <button onClick={() => setNewJobModal(false)} className="absolute top-4 right-4 text-slate-600 hover:text-slate-900">&times;</button>
                    <h3 className="text-sm font-bold text-slate-900 mb-4">Add Target Job Entry</h3>
                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <label className="text-slate-600 uppercase text-[9px] font-bold">Company</label>
                        <input type="text" placeholder="e.g. Anthropic" className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-900" onChange={(e) => setNewJobData({...newJobData, company: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-slate-600 uppercase text-[9px] font-bold">Role Title</label>
                        <input type="text" placeholder="e.g. Senior AI Strategist" className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-900" onChange={(e) => setNewJobData({...newJobData, role: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-slate-600 uppercase text-[9px] font-bold">Target Salary Compensation</label>
                        <input type="text" placeholder="e.g. $220,000" className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-900" onChange={(e) => setNewJobData({...newJobData, salary: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-slate-600 uppercase text-[9px] font-bold">Pipeline Status</label>
                        <select className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-900" onChange={(e) => setNewJobData({...newJobData, status: e.target.value})}>
                          <option value="saved">Saved / Tracking</option>
                          <option value="applied">Applied</option>
                          <option value="interview">Interviewing</option>
                          <option value="offer">Offer / Negotiating</option>
                        </select>
                      </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-2 text-xs font-bold">
                      <button onClick={() => setNewJobModal(false)} className="px-3.5 py-1.5 bg-slate-50 border border-slate-300 text-slate-600 rounded">Cancel</button>
                      <button 
                        onClick={() => {
                          const newCard = { id: `job-${Date.now()}`, ...newJobData };
                          setJobsCRM([...jobsCRM, newCard]);
                          setNewJobModal(false);
                          showToast("New career application tracked!", "success");
                        }}
                        className="px-4 py-1.5 bg-teal-800 hover:bg-teal-700 text-white rounded"
                      >
                        Save Entry
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Kanban Tracker Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                {/* COLUMN 1: SAVED */}
                <div className="bg-white/30 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-700">Saved Opportunities</span>
                    <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold">{jobsCRM.filter(j => j.status === 'saved').length}</span>
                  </div>
                  <div className="space-y-2 flex-1">
                    {jobsCRM.filter(j => j.status === 'saved').map(job => (
                      <div key={job.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 relative group hover:border-slate-200">
                        <button onClick={() => setJobsCRM(jobsCRM.filter(j => j.id !== job.id))} className="absolute top-2 right-2 text-slate-600 hover:text-rose-700 opacity-0 group-hover:opacity-100 transition"><Trash2 className="w-3.5 h-3.5" /></button>
                        <h4 className="text-xs font-bold text-slate-900">{job.role}</h4>
                        <p className="text-[10px] text-teal-700 font-semibold">{job.company}</p>
                        <div className="flex justify-between items-center text-[9px] text-slate-600 pt-1 border-t border-slate-200">
                          <span>{job.salary}</span>
                          <button onClick={() => {
                            const updated = jobsCRM.map(j => j.id === job.id ? {...j, status: 'applied'} : j);
                            setJobsCRM(updated);
                            showToast("Shifted job state to Applied", "info");
                          }} className="text-teal-700 hover:underline">Apply &rarr;</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 2: APPLIED */}
                <div className="bg-white/30 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-700">Applied</span>
                    <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold">{jobsCRM.filter(j => j.status === 'applied').length}</span>
                  </div>
                  <div className="space-y-2 flex-1">
                    {jobsCRM.filter(j => j.status === 'applied').map(job => (
                      <div key={job.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 relative group hover:border-slate-200">
                        <button onClick={() => setJobsCRM(jobsCRM.filter(j => j.id !== job.id))} className="absolute top-2 right-2 text-slate-600 hover:text-rose-700 opacity-0 group-hover:opacity-100"><Trash2 className="w-3.5 h-3.5" /></button>
                        <h4 className="text-xs font-bold text-slate-900">{job.role}</h4>
                        <p className="text-[10px] text-teal-700 font-semibold">{job.company}</p>
                        <div className="flex justify-between items-center text-[9px] text-slate-600 pt-1 border-t border-slate-200">
                          <span>{job.salary}</span>
                          <button onClick={() => {
                            const updated = jobsCRM.map(j => j.id === job.id ? {...j, status: 'interview'} : j);
                            setJobsCRM(updated);
                          }} className="text-teal-700 hover:underline">Interview &rarr;</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 3: INTERVIEWING */}
                <div className="bg-white/30 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-700">Interviewing</span>
                    <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold">{jobsCRM.filter(j => j.status === 'interview').length}</span>
                  </div>
                  <div className="space-y-2 flex-1">
                    {jobsCRM.filter(j => j.status === 'interview').map(job => (
                      <div key={job.id} className="p-3 bg-slate-50 border border-teal-500/30 rounded-xl space-y-2 relative group">
                        <button onClick={() => setJobsCRM(jobsCRM.filter(j => j.id !== job.id))} className="absolute top-2 right-2 text-slate-600 hover:text-rose-700 opacity-0 group-hover:opacity-100"><Trash2 className="w-3.5 h-3.5" /></button>
                        <h4 className="text-xs font-bold text-slate-900">{job.role}</h4>
                        <p className="text-[10px] text-teal-700 font-semibold">{job.company}</p>
                        <p className="text-[9px] text-teal-800 leading-snug font-mono bg-emerald-50/40 p-1.5 rounded">{job.notes}</p>
                        <div className="flex justify-between items-center text-[9px] text-slate-600 pt-1 border-t border-slate-200">
                          <span>{job.salary}</span>
                          <button onClick={() => {
                            const updated = jobsCRM.map(j => j.id === job.id ? {...j, status: 'offer'} : j);
                            setJobsCRM(updated);
                            showToast("Congratulations on reaching Offer state!", "success");
                          }} className="text-emerald-700 hover:underline">Offer &rarr;</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* COLUMN 4: OFFERS */}
                <div className="bg-white/30 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-700">Offers & Contracts</span>
                    <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold">{jobsCRM.filter(j => j.status === 'offer').length}</span>
                  </div>
                  <div className="space-y-2 flex-1">
                    {jobsCRM.filter(j => j.status === 'offer').map(job => (
                      <div key={job.id} className="p-3 bg-emerald-50/20 border border-emerald-500/30 rounded-xl space-y-2 relative">
                        <div className="absolute top-2 right-2 bg-emerald-500/10 text-emerald-700 text-[8px] font-bold px-1.5 py-0.5 rounded">Active</div>
                        <h4 className="text-xs font-bold text-slate-900">{job.role}</h4>
                        <p className="text-[10px] text-emerald-700 font-bold">{job.company}</p>
                        <div className="text-[9px] text-slate-600 font-semibold">{job.salary} Base + Equity</div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ==================== SCREEN 6: AI CAREER COACH ==================== */}
          {activeTab === 'coach' && (
            <div className="space-y-6">
              
              <div className="bg-white/40 border border-slate-200 p-6 rounded-3xl">
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 mb-1">
                  <Compass className="w-5 h-5 text-teal-700" />
                  <span>AI Career Strategist Coach</span>
                </h2>
                <p className="text-xs text-slate-600">Identify technical skill bottlenecks, align professional compensation metrics, and map exact multi-year routes to executive offices.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Inputs Pane Left */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-white/60 border border-slate-200 p-5 rounded-2xl space-y-3">
                    <span className="text-xs font-bold text-slate-900 block">Ask your Executive Advisor</span>
                    <textarea 
                      rows={6}
                      value={careerCoachInput}
                      onChange={(e) => setCareerCoachInput(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-lg p-3 text-xs text-slate-900 focus:outline-none focus:border-teal-500 font-medium leading-relaxed"
                    />
                    <button 
                      onClick={handleAskCareerCoach}
                      disabled={isCoachLoading}
                      className="w-full text-center py-2.5 bg-teal-800 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
                    >
                      {isCoachLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      <span>Formulate Career Strategy</span>
                    </button>
                  </div>
                </div>

                {/* Render strategy right */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="bg-white/40 border border-slate-200 p-5 rounded-2xl min-h-[350px]">
                    <span className="text-xs font-bold text-slate-900 block mb-4 border-b border-slate-200 pb-2">Technical Transition Strategy Plan</span>
                    
                    {coachResponse ? (
                      <div className="text-xs text-slate-700 leading-relaxed font-sans whitespace-pre-wrap bg-slate-50 p-4 rounded-xl border border-slate-200">
                        {coachResponse}
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center text-slate-600 py-12">
                        <Compass className="w-10 h-10 text-slate-700 mb-3 animate-spin-slow" />
                        <p className="text-sm">Initiate the career strategy advisor engine to construct structural leadership plans.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ==================== SCREEN 7: ANALYTICS ADMIN ==================== */}
          {activeTab === 'admin' && (
            <div className="space-y-6">
              
              <div className="bg-white/40 border border-slate-200 p-6 rounded-3xl">
                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2 mb-1">
                  <Layers className="w-5 h-5 text-teal-700" />
                  <span>Open Source Diagnostics</span>
                </h2>
                <p className="text-xs text-slate-600">Verify local parser state, optional provider usage, and export readiness.</p>
              </div>

              {/* Grid with structural specs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white/60 border border-slate-200 rounded-2xl">
                  <span className="text-[10px] text-slate-600 font-bold uppercase">License Mode</span>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">Open Source</h3>
                  <p className="text-[10px] text-slate-600 mt-1">Core builder, templates, and local parser are free to inspect and extend.</p>
                </div>
                <div className="p-4 bg-white/60 border border-slate-200 rounded-2xl">
                  <span className="text-[10px] text-slate-600 font-bold uppercase">Provider Mode</span>
                  <h3 className="text-2xl font-black text-slate-900 mt-1">Gemini</h3>
                  <p className="text-[10px] text-slate-600 mt-1">AI writing help runs on Google Gemini through the site backend.</p>
                </div>
                <div className="p-4 bg-white/60 border border-slate-200 rounded-2xl">
                  <span className="text-[10px] text-slate-600 font-bold uppercase">Template Access</span>
                  <h3 className="text-2xl font-black text-teal-700 mt-1 uppercase">Unlocked</h3>
                  <p className="text-[10px] text-slate-600 mt-1">All bundled templates are available without accounts or paywalls.</p>
                </div>
              </div>

            </div>
          )}

        </div>

      </div>


    </div>
  );
}
