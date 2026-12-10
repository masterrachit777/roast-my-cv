export interface RedFlag {
  id: string;
  title: string;
  quoted_line: string;
  roast_comment: string;
  severity: "FATAL" | "CRINGE" | "DELULU";
}

export interface AtsExperienceItem {
  role: string;
  company: string;
  duration: string;
  location: string;
  bullets: string[];
}

export interface AtsProjectItem {
  name: string;
  tech_stack: string;
  bullets: string[];
}

export interface AtsEducationItem {
  degree: string;
  institution: string;
  duration: string;
  score: string;
}

export interface AtsRewrite {
  full_name: string;
  contact_line: string;
  summary: string;
  education: AtsEducationItem[];
  experience: AtsExperienceItem[];
  projects: AtsProjectItem[];
  skills: {
    category: string;
    items: string;
  }[];
}

export interface RoastResult {
  id: string;
  file_name: string;
  score: number;
  verdict_stamp: string;
  persona_badge: string;
  brutal_summary: string;
  red_flags: RedFlag[];
  ats_rewrite: AtsRewrite;
  referral_dm: string;
  is_paid: boolean;
  created_at: string;
}
