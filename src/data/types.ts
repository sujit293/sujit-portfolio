export interface Aim { icon: string; title: string; text: string }
export interface Stop { icon: string; title: string; text: string; next?: boolean }

export interface Project {
  id: number;
  cat: "health" | "speech" | "nlp" | "ml";
  tag: string;
  title: string;
  /** One or two sentences: the objective. */
  text: string;
  stack: string[];
  /** Major projects are shown first on the site and in detail on the CV. */
  featured?: boolean;
  /** Full title of a related research paper, when there is one. */
  paper?: string;
  /** Technical work or focus areas, one per line. */
  bullets?: string[];
  /** Set for work done for a company rather than a personal or academic project. Shows a "Company project" label. */
  company?: boolean;
  /** Fuller description, one paragraph per entry. Shown when the project is expanded. */
  description?: string[];
  /** All category labels, when one tag is not enough. */
  categories?: string[];
  /** Technical architecture as label / value pairs. */
  architecture?: { label: string; value: string }[];
  /** What this project is for, in the owner's words. */
  impact?: string;
  /** Which illustration to show when expanded. */
  art?: "voice-collection";
}

export interface Experience {
  org: string;
  location: string;
  role: string;
  type?: string;
  /** "YYYY-MM" */
  start: string;
  /** "YYYY-MM", or null for a current role */
  end: string | null;
  summary?: string;
  bullets?: string[];
}

export interface Education {
  school: string;
  location: string;
  degree: string;
  branch: string;
  /** "YYYY-MM" */
  graduated: string;
  gpa?: string;
}

export interface Publication {
  title: string;
  venue: string;
  domain: string;
  award?: string;
  /** Only fill these in once verified; they are shown when present. */
  authors?: string;
  year?: string;
  doi?: string;
  url?: string;
  note?: string;
}

export interface SkillGroup { group: string; items: string[] }
export interface Certification { name: string; issuer: string; year?: string }

export interface Profile {
  /** Name as shown on the website. */
  name: string;
  /** Name as printed on the CV. */
  fullName: string;
  /** Professional title for the CV header. */
  title: string;
  headline: string;
  location: string;
  hometown: string;
  photo: string;
  email: string;
  github: string;
  linkedin: string;
  /** Portfolio URL, shown on the CV when set. */
  website?: string;
  summary: string;
  focus: string[];
  tools: string[];
  researchInterests: string[];
  experience: Experience[];
  education: Education[];
  publications: Publication[];
  achievements: string[];
  certifications: Certification[];
  skillGroups: SkillGroup[];
  aims: Aim[];
  projects: Project[];
  journey: Stop[];
}
