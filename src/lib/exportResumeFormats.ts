import type { AtsRewrite } from "@/types/roast";

function slugifyFileName(fullName: string): string {
  return (
    (fullName || "ATS_Resume")
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "ATS_Resume"
  );
}

export function escapeLatex(input: string): string {
  return (input || "")
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/([&%$#_{}])/g, "\\$1")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}")
    .replace(/—/g, "---")
    .replace(/–/g, "--")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

export function generateResumeLatex(resume: AtsRewrite): string {
  const lines: string[] = [
    "% Compile with pdflatex (Overleaf ready)",
    "\\documentclass[letterpaper,10.5pt]{article}",
    "\\usepackage[top=0.45in, bottom=0.45in, left=0.55in, right=0.55in]{geometry}",
    "\\usepackage{titlesec}",
    "\\usepackage{enumitem}",
    "\\usepackage[hidelinks]{hyperref}",
    "\\usepackage{tabularx}",
    "\\usepackage[T1]{fontenc}",
    "\\usepackage{lmodern}",
    "",
    "\\pagestyle{empty}",
    "\\raggedright",
    "\\setlength{\\tabcolsep}{0pt}",
    "",
    "% Section formatting",
    "\\titleformat{\\section}{\\vspace{-4pt}\\scshape\\raggedright\\large\\bfseries}{}{0em}{}[\\color{black}\\titlerule\\vspace{-4pt}]",
    "",
    "% Helper commands",
    "\\newcommand{\\resumeItem}[1]{\\item\\small{#1 \\vspace{-2pt}}}",
    "\\newcommand{\\resumeHeading}[4]{",
    "  \\vspace{-1pt}\\item",
    "  \\begin{tabular*}{\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}",
    "    \\textbf{#1} & \\textit{\\small #2} \\\\",
    "    \\textit{\\small #3} & \\textit{\\small #4} \\\\",
    "  \\end{tabular*}\\vspace{-5pt}",
    "}",
    "\\newcommand{\\resumeSimpleHeading}[2]{",
    "  \\vspace{-1pt}\\item",
    "  \\begin{tabular*}{\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}",
    "    \\textbf{#1} & \\textit{\\small #2} \\\\",
    "  \\end{tabular*}\\vspace{-5pt}",
    "}",
    "",
    "\\begin{document}",
    "",
    "%---------- HEADER ----------",
    "\\begin{center}",
    `  {\\Huge \\textbf{\\uppercase{${escapeLatex(resume.full_name)}}}} \\\\ \\vspace{3pt}`,
    `  \\small ${escapeLatex(resume.contact_line)}`,
    "\\end{center}",
    "\\vspace{-8pt}",
  ];

  if (resume.summary) {
    lines.push(
      "",
      "%---------- SUMMARY ----------",
      "\\section{Summary}",
      `\\small{${escapeLatex(resume.summary)}}`,
      "\\vspace{-4pt}"
    );
  }

  if (resume.education?.length > 0) {
    lines.push(
      "",
      "%---------- EDUCATION ----------",
      "\\section{Education}",
      "\\begin{itemize}[leftmargin=0in, label={}]"
    );
    for (const edu of resume.education) {
      lines.push(
        `  \\resumeHeading{${escapeLatex(edu.institution)}}{${escapeLatex(edu.duration)}}{${escapeLatex(edu.degree)}}{${escapeLatex(edu.score)}}`
      );
    }
    lines.push("\\end{itemize}", "\\vspace{-6pt}");
  }

  if (resume.experience?.length > 0) {
    lines.push(
      "",
      "%---------- EXPERIENCE ----------",
      "\\section{Experience}",
      "\\begin{itemize}[leftmargin=0in, label={}]"
    );
    for (const exp of resume.experience) {
      const rightMeta = exp.location
        ? `${exp.duration} | ${exp.location}`
        : exp.duration;
      lines.push(
        `  \\resumeSimpleHeading{${escapeLatex(exp.role)} --- ${escapeLatex(exp.company)}}{${escapeLatex(rightMeta)}}`
      );
      if (exp.bullets?.length > 0) {
        lines.push("  \\begin{itemize}[leftmargin=0.18in]");
        for (const bullet of exp.bullets) {
          lines.push(`    \\resumeItem{${escapeLatex(bullet)}}`);
        }
        lines.push("  \\end{itemize}");
      }
    }
    lines.push("\\end{itemize}", "\\vspace{-6pt}");
  }

  if (resume.projects?.length > 0) {
    lines.push(
      "",
      "%---------- PROJECTS ----------",
      "\\section{Projects}",
      "\\begin{itemize}[leftmargin=0in, label={}]"
    );
    for (const proj of resume.projects) {
      lines.push(
        `  \\resumeSimpleHeading{${escapeLatex(proj.name)}}{${escapeLatex(proj.tech_stack)}}`
      );
      if (proj.bullets?.length > 0) {
        lines.push("  \\begin{itemize}[leftmargin=0.18in]");
        for (const bullet of proj.bullets) {
          lines.push(`    \\resumeItem{${escapeLatex(bullet)}}`);
        }
        lines.push("  \\end{itemize}");
      }
    }
    lines.push("\\end{itemize}", "\\vspace{-6pt}");
  }

  if (resume.skills?.length > 0) {
    lines.push(
      "",
      "%---------- TECHNICAL SKILLS ----------",
      "\\section{Technical Skills}",
      "\\begin{itemize}[leftmargin=0in, label={}]",
      "  \\small{\\item{"
    );
    resume.skills.forEach((sk, idx) => {
      const suffix = idx < resume.skills.length - 1 ? " \\\\" : "";
      lines.push(
        `    \\textbf{${escapeLatex(sk.category)}:} ${escapeLatex(sk.items)}${suffix}`
      );
    });
    lines.push("  }}", "\\end{itemize}");
  }

  lines.push("", "\\end{document}", "");
  return lines.join("\n");
}

export function generateResumeMarkdown(resume: AtsRewrite): string {
  const lines: string[] = [
    `# ${resume.full_name}`,
    resume.contact_line,
    "",
  ];

  if (resume.summary) {
    lines.push("## Summary", resume.summary, "");
  }

  if (resume.education?.length > 0) {
    lines.push("## Education");
    for (const edu of resume.education) {
      lines.push(
        `- **${edu.institution}** — ${edu.degree} (${edu.duration}${edu.score ? ` • ${edu.score}` : ""})`
      );
    }
    lines.push("");
  }

  if (resume.experience?.length > 0) {
    lines.push("## Experience");
    for (const exp of resume.experience) {
      const rightMeta = exp.location
        ? `${exp.duration} | ${exp.location}`
        : exp.duration;
      lines.push(`### ${exp.role} — ${exp.company}`);
      lines.push(`*${rightMeta}*`);
      for (const bullet of exp.bullets) {
        lines.push(`- ${bullet}`);
      }
      lines.push("");
    }
  }

  if (resume.projects?.length > 0) {
    lines.push("## Projects");
    for (const proj of resume.projects) {
      lines.push(`### ${proj.name} | *${proj.tech_stack}*`);
      for (const bullet of proj.bullets) {
        lines.push(`- ${bullet}`);
      }
      lines.push("");
    }
  }

  if (resume.skills?.length > 0) {
    lines.push("## Technical Skills");
    for (const sk of resume.skills) {
      lines.push(`- **${sk.category}:** ${sk.items}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

function downloadTextBlob(
  content: string,
  filename: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function downloadResumeLatex(resume: AtsRewrite): void {
  const tex = generateResumeLatex(resume);
  downloadTextBlob(
    tex,
    `${slugifyFileName(resume.full_name)}_ATS_Resume.tex`,
    "application/x-tex;charset=utf-8"
  );
}

export function downloadResumeMarkdown(resume: AtsRewrite): void {
  const md = generateResumeMarkdown(resume);
  downloadTextBlob(
    md,
    `${slugifyFileName(resume.full_name)}_ATS_Resume.md`,
    "text/markdown;charset=utf-8"
  );
}
