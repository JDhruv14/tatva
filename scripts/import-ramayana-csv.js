// Script to import Ramayana CSV data into Supabase
// Run with: node scripts/import-ramayana-csv.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Kanda name to section number mapping
const kandaMap = {
  'Bala Kanda': 1,
  'Ayodhya Kanda': 2,
  'Aranya Kanda': 3,
  'Kishkindha Kanda': 4,
  'Sundara Kanda': 5,
  'Yuddha Kanda': 6,
  'Uttara Kanda': 7,
};

// Kanda Hindi names
const kandaHindiMap = {
  'Bala Kanda': 'बाल काण्ड',
  'Ayodhya Kanda': 'अयोध्या काण्ड',
  'Aranya Kanda': 'अरण्य काण्ड',
  'Kishkindha Kanda': 'किष्किन्धा काण्ड',
  'Sundara Kanda': 'सुंदर काण्ड',
  'Yuddha Kanda': 'युद्ध काण्ड',
  'Uttara Kanda': 'उत्तर काण्ड',
};

function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const header = lines[0].split(',');
  
  const data = [];
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    
    // Parse CSV line (handling quoted fields)
    const row = [];
    let current = '';
    let inQuotes = false;
    
    for (let j = 0; j < lines[i].length; j++) {
      const char = lines[i][j];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        row.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    row.push(current.trim());
    
    if (row.length >= 5) {
      data.push({
        kanda: row[0],
        sarga: parseInt(row[1]),
        shlok_no: parseInt(row[2]),
        shlok: row[3],
        translation: row[4],
      });
    }
  }
  
  return data;
}

function generateSQL(data) {
  const sql = [];
  
  // Group by Kanda and Sarga
  const grouped = {};
  
  data.forEach(row => {
    const kandaNum = kandaMap[row.kanda];
    if (!kandaNum) {
      console.warn(`Unknown Kanda: ${row.kanda}`);
      return;
    }
    
    const key = `${kandaNum}-${row.sarga}`;
    if (!grouped[key]) {
      grouped[key] = {
        kanda: row.kanda,
        kandaNum,
        sarga: row.sarga,
        shlokas: [],
      };
    }
    grouped[key].shlokas.push(row);
  });
  
  // Generate SQL
  sql.push('-- Import Ramayana data from CSV');
  sql.push('-- This script inserts all Ramayana shlokas');
  sql.push('');
  
  // Insert sections (Kandas) - only once per Kanda
  const insertedKandas = new Set();
  Object.values(grouped).forEach(group => {
    if (!insertedKandas.has(group.kandaNum)) {
      insertedKandas.add(group.kandaNum);
      sql.push(`-- Insert Kanda ${group.kandaNum}: ${group.kanda}`);
      sql.push(`INSERT INTO public.sections (book_id, section_number, name_english, name_hindi, display_order) VALUES`);
      sql.push(`  ((SELECT id FROM public.books WHERE code = 'rm'), ${group.kandaNum}, '${group.kanda}', '${kandaHindiMap[group.kanda]}', ${group.kandaNum})`);
      sql.push(`ON CONFLICT (book_id, section_number) DO UPDATE SET`);
      sql.push(`  name_english = EXCLUDED.name_english,`);
      sql.push(`  name_hindi = EXCLUDED.name_hindi;`);
      sql.push('');
    }
  });
  
  // Insert chapters (Sargas) and shlokas
  Object.values(grouped).forEach(group => {
    const shlokaCount = group.shlokas.length;
    
    sql.push(`-- Insert Sarga ${group.sarga} in ${group.kanda}`);
    sql.push(`INSERT INTO public.chapters (section_id, chapter_number, name_english, name_hindi, total_shlokas, display_order) VALUES`);
    sql.push(`  ((SELECT id FROM public.sections WHERE book_id = (SELECT id FROM public.books WHERE code = 'rm') AND section_number = ${group.kandaNum}),`);
    sql.push(`   ${group.sarga}, 'Sarga ${group.sarga}', 'सर्ग ${group.sarga}', ${shlokaCount}, ${group.sarga})`);
    sql.push(`ON CONFLICT (section_id, chapter_number) DO UPDATE SET`);
    sql.push(`  total_shlokas = EXCLUDED.total_shlokas;`);
    sql.push('');
    
    // Insert shlokas
    group.shlokas.forEach(shloka => {
      const code = `rm-${group.kandaNum}-${group.sarga}-${shloka.shlok_no}`;
      const sanskrit = shloka.shlok.replace(/'/g, "''"); // Escape single quotes
      const translation = shloka.translation.replace(/'/g, "''"); // Escape single quotes
      
      sql.push(`INSERT INTO public.shlokas (chapter_id, shloka_number, code, sanskrit, transliteration, is_highlighted, display_order) VALUES`);
      sql.push(`  ((SELECT id FROM public.chapters WHERE section_id = (SELECT id FROM public.sections WHERE book_id = (SELECT id FROM public.books WHERE code = 'rm') AND section_number = ${group.kandaNum}) AND chapter_number = ${group.sarga}),`);
      sql.push(`   ${shloka.shlok_no}, '${code}', '${sanskrit}', '', false, ${shloka.shlok_no})`);
      sql.push(`ON CONFLICT (code) DO UPDATE SET`);
      sql.push(`  sanskrit = EXCLUDED.sanskrit,`);
      sql.push(`  transliteration = EXCLUDED.transliteration;`);
      sql.push('');
    });
  });
  
  return sql.join('\n');
}

// Main execution
const csvPath = path.join(__dirname, '../public/Ramayan_utf8 (1).csv');
const outputPath = path.join(__dirname, '../supabase/migrations/20251223200000_import_ramayana_data.sql');

console.log('Parsing CSV...');
const data = parseCSV(csvPath);
console.log(`Parsed ${data.length} shlokas`);

console.log('Generating SQL...');
const sql = generateSQL(data);

console.log('Writing SQL file...');
fs.writeFileSync(outputPath, sql, 'utf-8');
console.log(`SQL file written to: ${outputPath}`);
console.log(`Total shlokas to import: ${data.length}`);

