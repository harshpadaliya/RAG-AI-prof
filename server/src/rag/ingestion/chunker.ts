import { encodingForModel } from 'js-tiktoken';

const encoder = encodingForModel('gpt-4');

interface Chunk {
  content: string;
  tokenCount: number;
  index: number;
  metadata: {
    startChar: number;
    endChar: number;
  };
}

const TARGET_TOKENS = 512;
const MAX_TOKENS = 768;
const OVERLAP_TOKENS = 64;

export function chunkText(text: string): Chunk[] {
  // Clean the text
  const cleaned = text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!cleaned) return [];

  // Split by sections/paragraphs first
  const sections = splitBySections(cleaned);
  const chunks: Chunk[] = [];
  let chunkIndex = 0;

  for (const section of sections) {
    const sectionTokens = countTokens(section.text);

    if (sectionTokens <= MAX_TOKENS) {
      // Section fits in one chunk
      chunks.push({
        content: section.text,
        tokenCount: sectionTokens,
        index: chunkIndex++,
        metadata: { startChar: section.start, endChar: section.end },
      });
    } else {
      // Need to split section further
      const subChunks = splitWithOverlap(section.text, section.start);
      for (const sub of subChunks) {
        chunks.push({ ...sub, index: chunkIndex++ });
      }
    }
  }

  return chunks;
}

function splitBySections(text: string): { text: string; start: number; end: number }[] {
  // Split on double newlines (paragraphs) or heading patterns
  const sectionBreaks = /\n\n+|\n(?=#{1,6}\s)|(?<=\n)(?=[A-Z][A-Z\s]{5,}:?\n)/g;
  const sections: { text: string; start: number; end: number }[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(sectionBreaks)) {
    const sectionText = text.slice(lastIndex, match.index).trim();
    if (sectionText) {
      sections.push({ text: sectionText, start: lastIndex, end: match.index! });
    }
    lastIndex = match.index! + match[0].length;
  }

  const remaining = text.slice(lastIndex).trim();
  if (remaining) {
    sections.push({ text: remaining, start: lastIndex, end: text.length });
  }

  // Merge small sections
  return mergeSections(sections);
}

function mergeSections(
  sections: { text: string; start: number; end: number }[]
): { text: string; start: number; end: number }[] {
  const merged: { text: string; start: number; end: number }[] = [];
  let current: { text: string; start: number; end: number } | null = null;

  for (const section of sections) {
    if (!current) {
      current = { ...section };
      continue;
    }

    const combinedTokens = countTokens(current.text + '\n\n' + section.text);
    if (combinedTokens <= TARGET_TOKENS) {
      current.text += '\n\n' + section.text;
      current.end = section.end;
    } else {
      merged.push(current);
      current = { ...section };
    }
  }

  if (current) merged.push(current);
  return merged;
}

function splitWithOverlap(
  text: string,
  baseOffset: number
): { content: string; tokenCount: number; metadata: { startChar: number; endChar: number } }[] {
  const sentences = text.match(/[^.!?\n]+[.!?\n]+|[^.!?\n]+$/g) || [text];
  const chunks: { content: string; tokenCount: number; metadata: { startChar: number; endChar: number } }[] = [];

  let currentChunk = '';
  let currentTokens = 0;
  let chunkStart = 0;
  let charOffset = 0;

  for (let i = 0; i < sentences.length; i++) {
    const sentence = sentences[i].trim();
    if (!sentence) continue;

    const sentenceTokens = countTokens(sentence);

    if (currentTokens + sentenceTokens > TARGET_TOKENS && currentChunk) {
      chunks.push({
        content: currentChunk.trim(),
        tokenCount: currentTokens,
        metadata: { startChar: baseOffset + chunkStart, endChar: baseOffset + charOffset },
      });

      // Calculate overlap: go back and find overlap sentences
      const overlapTarget = OVERLAP_TOKENS;
      let overlapText = '';
      let overlapTokens = 0;
      for (let j = i - 1; j >= 0 && overlapTokens < overlapTarget; j--) {
        const prev = sentences[j].trim();
        const prevTokens = countTokens(prev);
        if (overlapTokens + prevTokens > overlapTarget) break;
        overlapText = prev + ' ' + overlapText;
        overlapTokens += prevTokens;
      }

      currentChunk = overlapText + sentence;
      currentTokens = countTokens(currentChunk);
      chunkStart = charOffset - overlapText.length;
    } else {
      if (!currentChunk) chunkStart = charOffset;
      currentChunk += (currentChunk ? ' ' : '') + sentence;
      currentTokens += sentenceTokens;
    }

    charOffset += sentence.length + 1;
  }

  if (currentChunk.trim()) {
    chunks.push({
      content: currentChunk.trim(),
      tokenCount: currentTokens,
      metadata: { startChar: baseOffset + chunkStart, endChar: baseOffset + charOffset },
    });
  }

  return chunks;
}

export function countTokens(text: string): number {
  return encoder.encode(text).length;
}
