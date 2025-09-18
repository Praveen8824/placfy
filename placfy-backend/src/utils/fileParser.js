// src/utils/fileparser.js
import csv from 'csvtojson';
import * as XLSX from 'xlsx';
import path from 'path';
import fs from 'fs';
import mammoth from 'mammoth';

export const parseCandidateFile = async (filePath) => {
  try {
    const ext = path.extname(filePath).toLowerCase();
    let candidates = [];

    if (ext === '.csv') {
      // Parse CSV file
      candidates = await csv().fromFile(filePath);
    } else if (ext === '.xlsx' || ext === '.xls') {
      // Parse Excel file
      const workbook = XLSX.readFile(filePath);
      const sheetName = workbook.SheetNames[0]; // use first sheet
      const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
      candidates = sheetData;
    } else if (ext === '.pdf') {
      const buffer = fs.readFileSync(filePath);
      const text = await extractPdfText(buffer);
      candidates = extractCandidatesFromText(text || '');
    } else if (ext === '.docx') {
      const buffer = fs.readFileSync(filePath);
      const result = await mammoth.extractRawText({ buffer });
      candidates = extractCandidatesFromText(result.value || '');
    } else {
      throw new Error('Unsupported file format. Please upload CSV, Excel, PDF, or DOCX.');
    }

    // Normalize candidate fields
    const formattedCandidates = candidates.map((c) => ({
      name: c.name || '',
      email: c.email || '',
      phone: c.phone || '',
      location: c.location || '',
      experience: c.experience ? Number(c.experience) : 0,
      skills: c.skills ? (Array.isArray(c.skills) ? c.skills : String(c.skills).split(',').map((s) => s.trim())) : [],
      appliedPost: c.appliedPost || '',
    }));

    return formattedCandidates;
  } catch (error) {
    console.error('Error parsing file:', error);
    throw error;
  }
};

async function extractPdfText(buffer) {
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.js');
  const loadingTask = pdfjsLib.getDocument({ data: buffer });
  const doc = await loadingTask.promise;
  let fullText = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((it) => it.str);
    fullText += strings.join(' ') + '\n\n';
  }
  return fullText;
}

function extractCandidatesFromText(text) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const results = [];
  for (const block of blocks) {
    const nameMatch = block.match(/Name\s*[:\-]\s*(.+)/i);
    const emailMatch = block.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    const phoneMatch = block.match(/(?:\+\d{1,3}[- ]?)?\d{10,}/);
    const locationMatch = block.match(/Location\s*[:\-]\s*([^\n]+)/i);
    const expMatch = block.match(/(\d+(?:\.\d+)?)\s*(?:years|yrs|year)/i);
    const skillsMatch = block.match(/Skills?\s*[:\-]\s*([^\n]+)/i);
    const roleMatch = block.match(/(Applied Post|Position)\s*[:\-]\s*([^\n]+)/i);

    const candidate = {
      name: nameMatch ? nameMatch[1].trim() : '',
      email: emailMatch ? emailMatch[0].trim() : '',
      phone: phoneMatch ? phoneMatch[0].trim() : '',
      location: locationMatch ? locationMatch[1].trim() : '',
      experience: expMatch ? Number(expMatch[1]) : 0,
      skills: skillsMatch ? skillsMatch[1].split(',').map((s) => s.trim()) : [],
      appliedPost: roleMatch ? roleMatch[2].trim() : '',
    };
    if (candidate.email || candidate.phone || candidate.name) {
      results.push(candidate);
    }
  }
  return results;
}
