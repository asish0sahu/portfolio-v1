import { jsPDF } from 'jspdf';
import { PERSONAL_INFO, EXPERIENCES, PROJECTS, SKILLS, EDUCATION } from '../data/portfolioData';
import type { PortfolioData } from '../types';

export function downloadPortfolioPdf(portfolio?: PortfolioData): void {
  const personalInfo = portfolio?.personalInfo ?? PERSONAL_INFO;
  const experiences = portfolio?.experiences ?? EXPERIENCES;
  const projects = portfolio?.projects ?? PROJECTS;
  const skills = portfolio?.skills ?? SKILLS;
  const education = portfolio?.education ?? EDUCATION;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const marginTop = 14;
  const bottomLimit = pageHeight - 16;
  const contentWidth = pageWidth - marginX * 2;

  // Color palette (clean executive white paper + slate + cobalt blue accent)
  const COLORS = {
    bannerBg: [10, 14, 24] as [number, number, number],
    accent: [37, 99, 235] as [number, number, number],
    accentLight: [96, 165, 250] as [number, number, number],
    accentBg: [239, 246, 255] as [number, number, number],
    heading: [15, 23, 42] as [number, number, number],
    body: [51, 65, 85] as [number, number, number],
    muted: [100, 116, 139] as [number, number, number],
    border: [203, 213, 225] as [number, number, number],
    track: [226, 232, 240] as [number, number, number],
    cardBg: [248, 250, 252] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
  };

  let y = marginTop;

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage();
      y = marginTop;
    }
  };

  const addSectionHeading = (title: string) => {
    ensureSpace(14);
    y += 2;
    doc.setFillColor(...COLORS.accent);
    doc.rect(marginX, y - 4, 2.5, 5.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(...COLORS.heading);
    doc.text(title.toUpperCase(), marginX + 5, y);

    y += 2.2;
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.35);
    doc.line(marginX, y, marginX + contentWidth, y);
    y += 5;
  };

  const drawWrappedText = (
    text: string,
    x: number,
    maxWidth: number,
    lineHeight: number,
    fontSize: number,
    style: 'normal' | 'bold' | 'italic' = 'normal',
    color: [number, number, number] = COLORS.body,
    font: 'helvetica' | 'courier' = 'helvetica'
  ) => {
    doc.setFont(font, style);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, x, y);
      y += lineHeight;
    }
  };

  const drawBulletList = (
    items: string[],
    x: number,
    maxWidth: number,
    lineHeight: number,
    fontSize: number
  ) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(fontSize);

    for (const item of items) {
      const lines = doc.splitTextToSize(item, maxWidth - 5) as string[];
      ensureSpace(lineHeight * Math.min(2, lines.length));

      doc.setTextColor(...COLORS.accent);
      doc.setFont('helvetica', 'bold');
      doc.text('•', x, y);

      doc.setTextColor(...COLORS.body);
      doc.setFont('helvetica', 'normal');

      lines.forEach((line, idx) => {
        if (idx > 0) {
          ensureSpace(lineHeight);
        }
        doc.text(line, x + 4.5, y);
        y += lineHeight;
      });
      y += 0.6;
    }
  };

  // =========================================================================
  // 1. PROFILE HEADER BANNER
  // =========================================================================
  const bannerHeight = 49;
  doc.setFillColor(...COLORS.bannerBg);
  doc.rect(0, 0, pageWidth, bannerHeight, 'F');

  // Bottom accent stripe on header
  doc.setFillColor(...COLORS.accent);
  doc.rect(0, bannerHeight - 1.2, pageWidth, 1.2, 'F');

  // Name & Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.setTextColor(...COLORS.white);
  doc.text(personalInfo.name, marginX, 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...COLORS.accentLight);
  doc.text(`${personalInfo.title}  |  MERN Specialist`, marginX, 20.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(203, 213, 225);
  doc.text(personalInfo.tagline, marginX, 25.8);

  // Availability Badge text
  doc.setFont('courier', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(147, 197, 253);
  doc.text('STATUS: AVAILABLE FOR FULL-TIME ROLES  |  ACTIVE: 9:00 AM - 10:00 PM IST', marginX, 31);

  // Contact Details Row inside Header
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.3);
  doc.line(marginX, 33.8, pageWidth - marginX, 33.8);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);

  doc.textWithLink(`Email: ${personalInfo.email}`, marginX, 39, {
    url: `mailto:${personalInfo.email}`,
  });
  doc.text(`Phone: ${personalInfo.phone}`, marginX + 76, 39);
  doc.text(`Location: ${personalInfo.location}`, marginX + 132, 39);

  doc.textWithLink(`GitHub: ${personalInfo.github}`, marginX, 44.2, {
    url: personalInfo.github,
  });
  doc.textWithLink(`LinkedIn: ${personalInfo.linkedin}`, marginX + 86, 44.2, {
    url: personalInfo.linkedin,
  });

  y = bannerHeight + 8;

  // =========================================================================
  // 2. PROFILE & CAREER OBJECTIVE
  // =========================================================================
  addSectionHeading('Profile & Career Objective');
  drawWrappedText(personalInfo.about, marginX, contentWidth, 4.4, 9.2, 'normal', COLORS.body);
  y += 2;

  // Primary Stack Snapshot Box (from Hero code card)
  ensureSpace(16);
  doc.setFillColor(...COLORS.cardBg);
  doc.setDrawColor(...COLORS.border);
  doc.roundedRect(marginX, y, contentWidth, 14, 1.5, 1.5, 'FD');

  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.accent);
  doc.text('PRIMARY ARCHITECTURE SNAPSHOT', marginX + 3, y + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...COLORS.body);
  doc.text(
    'Frontend: React.js, TypeScript, Redux   |   Backend: Node.js, Express.js, REST APIs',
    marginX + 3,
    y + 8.8
  );
  doc.text(
    'Databases: MongoDB, MySQL, PostgreSQL   |   Styling: Tailwind CSS, MaterialUI',
    marginX + 3,
    y + 12.4
  );
  y += 19;

  // =========================================================================
  // 3. EXPERTISE & TECHNICAL SKILLS
  // =========================================================================
  addSectionHeading('Expertise & Technical Skills');

  const skillCategories: Array<{ key: 'stack' | 'tools' | 'fundamentals' | 'exploring'; label: string }> = [
    { key: 'stack', label: 'Core Stack (MERN & Database)' },
    { key: 'tools', label: 'Tools & DevOps' },
    { key: 'fundamentals', label: 'CS Fundamentals' },
    { key: 'exploring', label: 'Exploring Tech' },
  ];

  const colGap = 8;
  const colWidth = (contentWidth - colGap) / 2;

  for (const cat of skillCategories) {
    const items = skills.filter((s) => s.category === cat.key);
    if (items.length === 0) continue;

    ensureSpace(14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...COLORS.accent);
    doc.text(cat.label, marginX, y);
    y += 4.2;

    for (let i = 0; i < items.length; i += 2) {
      ensureSpace(9.5);
      const pair = [items[i], items[i + 1]];

      pair.forEach((skill, colIdx) => {
        if (!skill) return;
        const x = marginX + colIdx * (colWidth + colGap);
        const pct = skill.level * 20;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(...COLORS.heading);
        doc.text(skill.name, x, y);

        doc.setFont('courier', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...COLORS.muted);
        doc.text(`${pct}%`, x + colWidth, y, { align: 'right' });

        // Progress bar track
        const barY = y + 1.5;
        doc.setFillColor(...COLORS.track);
        doc.roundedRect(x, barY, colWidth, 1.8, 0.8, 0.8, 'F');

        // Progress bar fill
        doc.setFillColor(...COLORS.accent);
        doc.roundedRect(x, barY, (colWidth * pct) / 100, 1.8, 0.8, 0.8, 'F');
      });

      y += 8.2;
    }
    y += 2;
  }

  // =========================================================================
  // 4. PROFESSIONAL EXPERIENCE
  // =========================================================================
  addSectionHeading('Professional Experience');

  experiences.forEach((exp, idx) => {
    ensureSpace(22);

    // Role & Period Row
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(...COLORS.heading);
    const roleLabel = exp.isCurrent ? `${exp.role}  [ACTIVE]` : exp.role;
    doc.text(roleLabel, marginX, y);

    doc.setFont('courier', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...COLORS.muted);
    doc.text(`${exp.period}  |  ${exp.location}`, marginX + contentWidth, y, { align: 'right' });
    y += 4.4;

    // Company & Project
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...COLORS.accent);
    doc.text(exp.company, marginX, y);
    y += 4.2;

    if (exp.projectTitle) {
      doc.setFont('courier', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(...COLORS.heading);
      doc.text(`Project: ${exp.projectTitle}`, marginX, y);
      y += 4.2;
    }

    // Responsibilities
    drawBulletList(exp.details, marginX + 1, contentWidth - 1, 4.1, 8.8);

    // Tech stack
    drawWrappedText(
      `Tech Stack: ${exp.techStack.join('  •  ')}`,
      marginX + 1,
      contentWidth - 1,
      3.8,
      7.8,
      'bold',
      COLORS.muted,
      'courier'
    );

    if (idx < experiences.length - 1) {
      y += 2.5;
      ensureSpace(4);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.25);
      doc.line(marginX, y, marginX + contentWidth, y);
      y += 4.5;
    } else {
      y += 3;
    }
  });

  // =========================================================================
  // 5. FEATURED PROJECTS & ARCHITECTURE
  // =========================================================================
  addSectionHeading('Featured Projects & Architecture');

  projects.forEach((project, idx) => {
    ensureSpace(26);

    // Project Title + Company
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(...COLORS.heading);
    doc.text(project.title, marginX, y);

    doc.setFont('courier', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...COLORS.accent);
    doc.text(`${project.company}  |  ${project.category.toUpperCase()}`, marginX + contentWidth, y, {
      align: 'right',
    });
    y += 4.3;

    // Role & Delivery level
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.muted);
    doc.text(`Role: ${project.role}   |   Delivery: Corporate Enterprise Release`, marginX, y);
    y += 4.5;

    // Summary & Full Objective
    drawWrappedText(project.description, marginX, contentWidth, 4.1, 8.8, 'bold', COLORS.heading);
    y += 0.8;
    drawWrappedText(project.fullDescription, marginX, contentWidth, 4.1, 8.7, 'normal', COLORS.body);
    y += 1.2;

    // Impacts
    ensureSpace(8);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.heading);
    doc.text('Engineering Milestones & Impacts:', marginX, y);
    y += 4;
    drawBulletList(project.impact, marginX + 1, contentWidth - 1, 4.1, 8.6);

    // Tech stack
    drawWrappedText(
      `Tech Stack: ${project.techStack.join('  •  ')}`,
      marginX + 1,
      contentWidth - 1,
      3.8,
      7.8,
      'bold',
      COLORS.muted,
      'courier'
    );

    if (idx < projects.length - 1) {
      y += 2.5;
      ensureSpace(4);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.25);
      doc.line(marginX, y, marginX + contentWidth, y);
      y += 4.5;
    } else {
      y += 3;
    }
  });

  // =========================================================================
  // 6. ACADEMIC FOUNDATION & EDUCATION
  // =========================================================================
  addSectionHeading('Academic Foundation & Education');

  education.forEach((edu) => {
    ensureSpace(22);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(...COLORS.heading);
    doc.text(edu.degree, marginX, y);

    doc.setFont('courier', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.accent);
    doc.text(edu.grade, marginX + contentWidth, y, { align: 'right' });
    y += 4.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...COLORS.body);
    doc.text(`${edu.institution} — ${edu.location}`, marginX, y);

    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...COLORS.muted);
    doc.text(edu.period, marginX + contentWidth, y, { align: 'right' });
    y += 4.8;

    drawWrappedText(
      'Focusing on core engineering fundamentals, algorithms, system modeling, computational physics, and technical writing. Successfully bridged analytical problem-solving skills into production full-stack software development pipelines.',
      marginX,
      contentWidth,
      4.1,
      8.7,
      'normal',
      COLORS.body
    );
    y += 3;
  });

  // =========================================================================
  // 7. DIRECT CONTACT & LINKS SUMMARY
  // =========================================================================
  addSectionHeading('Direct Contact & Portfolio Links');

  ensureSpace(24);
  doc.setFillColor(...COLORS.accentBg);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(marginX, y, contentWidth, 21, 1.8, 1.8, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...COLORS.heading);
  doc.text('Get In Touch — Full-time Roles, Freelance & Technical Collaborations', marginX + 4, y + 5.5);

  doc.setFont('courier', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...COLORS.body);
  doc.textWithLink(`Email: ${personalInfo.email}`, marginX + 4, y + 10.8, {
    url: `mailto:${personalInfo.email}`,
  });
  doc.text(`Phone: ${personalInfo.phone}`, marginX + 95, y + 10.8);

  doc.textWithLink(`GitHub: ${personalInfo.github}`, marginX + 4, y + 15.2, {
    url: personalInfo.github,
  });
  doc.textWithLink(`LinkedIn: ${personalInfo.linkedin}`, marginX + 95, y + 15.2, {
    url: personalInfo.linkedin,
  });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.8);
  doc.setTextColor(...COLORS.muted);
  doc.text(
    `Base: ${personalInfo.location} (Hyderabad, Telangana, India)  |  Live Availability: 9:00 AM - 10:00 PM IST`,
    marginX + 4,
    y + 19.2
  );

  // =========================================================================
  // PAGE FOOTERS ON ALL PAGES
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.25);
    doc.line(marginX, pageHeight - 11.5, pageWidth - marginX, pageHeight - 11.5);

    doc.setFont('courier', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLORS.muted);
    doc.text(`${personalInfo.name} — Complete Portfolio & Profile`, marginX, pageHeight - 7);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 7, { align: 'right' });
  }

  doc.save('Asish_Kumar_Sahu_Portfolio.pdf');
}
