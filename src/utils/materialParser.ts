import type { Material } from '../types/edu';

export const OFFICIAL_TEXTBOOK_URL =
  '/assets/aistudio/Pendidikan-Pancasila-BS-KLS-V_copy_7eff6b27.pdf';
export const OFFICIAL_TEXTBOOK_FILENAME = 'Pendidikan-Pancasila-BS-KLS-V.pdf';
export const OFFICIAL_TEXTBOOK_TITLE =
  'Buku Siswa Pendidikan Pancasila Kelas V SD (Kemendikbudristek RI)';
export const OFFICIAL_TEXTBOOK_TOTAL_PAGES = 192;

export interface TextbookBookmark {
  id: string;
  label: string;
  shortLabel: string;
  page: number;
}

export const TEXTBOOK_BOOKMARKS: TextbookBookmark[] = [
  { id: 'cover', label: 'Sampul & Pengantar', shortLabel: 'Sampul', page: 1 },
  { id: 'bab-1', label: 'Bab 1: Pancasila dalam Kehidupanku', shortLabel: 'Bab 1', page: 19 },
  { id: 'bab-2', label: 'Bab 2: Norma dalam Kehidupanku', shortLabel: 'Bab 2', page: 53 },
  { id: 'bab-3', label: 'Bab 3: Keragaman Budaya Indonesiaku', shortLabel: 'Bab 3', page: 91 },
  { id: 'bab-4', label: 'Bab 4: Aku dan Lingkungan Sekitarku', shortLabel: 'Bab 4', page: 139 },
  { id: 'glosarium', label: 'Glosarium Istilah Penting', shortLabel: 'Glosarium', page: 173 },
];

export type MaterialBlock =
  | { type: 'subheading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'numbered'; items: { num: string; text: string }[] }
  | { type: 'quote'; text: string };

export interface MaterialSection {
  title: string;
  blocks: MaterialBlock[];
}

export interface ParsedMaterialContent {
  introBlocks: MaterialBlock[];
  sections: MaterialSection[];
  subTopicCount: number;
}

function parseLinesToBlocks(lines: string[]): MaterialBlock[] {
  const blocks: MaterialBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();

    if (!line) {
      i += 1;
      continue;
    }

    if (line.startsWith('### ')) {
      blocks.push({ type: 'subheading', text: line.slice(4).trim() });
      i += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().slice(2).trim());
        i += 1;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      continue;
    }

    if (/^[-•*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-•*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-•*]\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'bullets', items });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: { num: string; text: string }[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const match = lines[i].trim().match(/^(\d+)\.\s+(.*)$/);
        if (match) {
          items.push({ num: match[1], text: match[2].trim() });
        }
        i += 1;
      }
      blocks.push({ type: 'numbered', items });
      continue;
    }

    const paraLines: string[] = [line];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        next.startsWith('### ') ||
        next.startsWith('> ') ||
        /^[-•*]\s+/.test(next) ||
        /^\d+\.\s+/.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
  }

  return blocks;
}

export function parseMaterialContent(content: string): ParsedMaterialContent {
  const normalized = (content || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return { introBlocks: [], sections: [], subTopicCount: 0 };
  }

  const lines = normalized.split('\n');
  const introLines: string[] = [];
  const rawSections: { title: string; lines: string[] }[] = [];
  let currentSection: { title: string; lines: string[] } | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('## ')) {
      if (currentSection) {
        rawSections.push(currentSection);
      }
      currentSection = { title: trimmed.slice(3).trim(), lines: [] };
    } else if (currentSection) {
      currentSection.lines.push(line);
    } else {
      introLines.push(line);
    }
  }
  if (currentSection) {
    rawSections.push(currentSection);
  }

  const introBlocks = parseLinesToBlocks(introLines);
  const sections = rawSections.map((sec) => ({
    title: sec.title,
    blocks: parseLinesToBlocks(sec.lines),
  }));

  const subheadingCount = sections.reduce(
    (acc, sec) => acc + sec.blocks.filter((b) => b.type === 'subheading').length,
    0
  );

  return {
    introBlocks,
    sections,
    subTopicCount: Math.max(sections.length, subheadingCount),
  };
}

export function resolveMaterialBookPage(material: Pick<Material, 'bookPage' | 'chapter' | 'title'>): number {
  if (typeof material.bookPage === 'number' && material.bookPage >= 1) {
    return material.bookPage;
  }
  const combined = `${material.chapter} ${material.title}`.toLowerCase();
  if (combined.includes('bab 1') || combined.includes('pancasila dalam kehidupanku')) return 19;
  if (combined.includes('bab 2') || combined.includes('norma')) return 53;
  if (combined.includes('bab 3') || combined.includes('keragaman') || combined.includes('budaya')) return 91;
  if (combined.includes('bab 4') || combined.includes('nkri') || combined.includes('lingkungan')) return 139;
  if (combined.includes('glosarium')) return 173;
  return 1;
}
