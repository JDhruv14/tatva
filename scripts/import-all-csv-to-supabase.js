// Script to import all CSV files from public folder directly to Supabase
// Run with: node scripts/import-all-csv-to-supabase.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from .env file
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8');
    content.split('\n').forEach(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const [key, ...values] = trimmed.split('=');
        if (key && values.length > 0) {
          const value = values.join('=').trim().replace(/^["']|["']$/g, '');
          process.env[key.trim()] = value;
        }
      }
    });
  }
}

loadEnv();

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Error: Missing Supabase credentials!');
  console.error('Please set in .env file:');
  console.error('  VITE_SUPABASE_URL=your_supabase_url');
  console.error('  SUPABASE_SERVICE_ROLE_KEY=your_service_role_key');
  process.exit(1);
}

// Create Supabase client
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Yoga Vasishtha book name mapping (English to Devanagari)
const yogaVasishthaBookMap = {
  'Vairagya Prakarana': {
    english: 'Vairagya Prakarana',
    hindi: 'वैराग्य प्रकरण',
    sectionNumber: 1
  },
  'Mumukshu Prakarana': {
    english: 'Mumukshu Prakarana',
    hindi: 'मुमुक्षु प्रकरण',
    sectionNumber: 2
  },
  'Utpatti Prakarana': {
    english: 'Utpatti Prakarana',
    hindi: 'उत्पत्ति प्रकरण',
    sectionNumber: 3
  },
  'Sthiti Prakarana': {
    english: 'Sthiti Prakarana',
    hindi: 'स्थिति प्रकरण',
    sectionNumber: 4
  },
  'Upashama Prakarana': {
    english: 'Upashama Prakarana',
    hindi: 'उपशम प्रकरण',
    sectionNumber: 5
  },
  'Nirvana Prakarana': {
    english: 'Nirvana Prakarana',
    hindi: 'निर्वाण प्रकरण',
    sectionNumber: 6
  },
  'Upadesha Prakarana': {
    english: 'Upadesha Prakarana',
    hindi: 'उपदेश प्रकरण',
    sectionNumber: 7
  }
};

// Ramayana Kanda mapping (English to Devanagari)
const ramayanaKandaMap = {
  'bala kanda': { num: 1, english: 'Bala Kanda', hindi: 'बाल काण्ड' },
  'ayodhya kanda': { num: 2, english: 'Ayodhya Kanda', hindi: 'अयोध्या काण्ड' },
  'aranya kanda': { num: 3, english: 'Aranya Kanda', hindi: 'अरण्य काण्ड' },
  'kishkindha kanda': { num: 4, english: 'Kishkindha Kanda', hindi: 'किष्किन्धा काण्ड' },
  'sundara kanda': { num: 5, english: 'Sundara Kanda', hindi: 'सुंदर काण्ड' },
  'yuddha kanda': { num: 6, english: 'Yuddha Kanda', hindi: 'युद्ध काण्ड' },
  'uttara kanda': { num: 7, english: 'Uttara Kanda', hindi: 'उत्तर काण्ड' },
};

// Book configurations for CSV files
const bookConfigs = {
  'merged_ramayana_kanda.csv': {
    bookCode: 'rm',
    bookNameEnglish: 'Ramayana',
    bookNameHindi: 'रामायण',
    hasTranslation: true,
    hasKandaSections: true, // Ramayana uses Kanda/Sarga structure
    kandaMap: ramayanaKandaMap,
  }
};

function parseCSV(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length === 0) return { data: [], header: [] };
  
  const header = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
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
    
    if (row.length >= 2) {
      const record = {};
      header.forEach((h, idx) => {
        record[h] = (row[idx] || '').trim();
      });
      data.push(record);
    }
  }
  
  return { data, header };
}

async function ensureBook(config) {
  const { data: existingBook } = await supabase
    .from('books')
    .select('id, has_translation_english')
    .eq('code', config.bookCode)
    .single();
  
  if (existingBook) {
    // Update has_translation_english if it has changed
    if (existingBook.has_translation_english !== (config.hasTranslation || false)) {
      await supabase
        .from('books')
        .update({ has_translation_english: config.hasTranslation || false })
        .eq('id', existingBook.id);
      console.log(`  ✓ Updated book ${config.bookNameEnglish} (has_translation_english: ${config.hasTranslation || false})`);
    } else {
      console.log(`  ✓ Book ${config.bookNameEnglish} already exists`);
    }
    return existingBook.id;
  }
  
  const { data: book, error } = await supabase
    .from('books')
    .insert({
      code: config.bookCode,
      name_english: config.bookNameEnglish,
      name_hindi: config.bookNameHindi,
      has_translation_english: config.hasTranslation || false,
      display_order: 100
    })
    .select('id')
    .single();
  
  if (error) {
    console.error(`  ❌ Error creating book: ${error.message}`);
    throw error;
  }
  
  console.log(`  ✓ Created book: ${config.bookNameEnglish}`);
  return book.id;
}

async function ensureSection(bookId, sectionNumber, nameEnglish, nameHindi) {
  const { data: existingSection } = await supabase
    .from('sections')
    .select('id')
    .eq('book_id', bookId)
    .eq('section_number', sectionNumber)
    .single();
  
  if (existingSection) {
    return existingSection.id;
  }
  
  const { data: section, error } = await supabase
    .from('sections')
    .insert({
      book_id: bookId,
      section_number: sectionNumber,
      name_english: nameEnglish,
      name_hindi: nameHindi,
      display_order: sectionNumber
    })
    .select('id')
    .single();
  
  if (error) {
    console.error(`  ❌ Error creating section: ${error.message}`);
    throw error;
  }
  
  return section.id;
}

async function ensureChapter(sectionId, chapterNumber, nameEnglish, nameHindi, totalShlokas) {
  const { data: existingChapter } = await supabase
    .from('chapters')
    .select('id')
    .eq('section_id', sectionId)
    .eq('chapter_number', chapterNumber)
    .single();
  
  if (existingChapter) {
    // Update total shlokas
    await supabase
      .from('chapters')
      .update({ total_shlokas: totalShlokas })
      .eq('id', existingChapter.id);
    
    return existingChapter.id;
  }
  
  const { data: chapter, error } = await supabase
    .from('chapters')
    .insert({
      section_id: sectionId,
      chapter_number: chapterNumber,
      name_english: nameEnglish,
      name_hindi: nameHindi,
      total_shlokas: totalShlokas,
      display_order: chapterNumber
    })
    .select('id')
    .single();
  
  if (error) {
    console.error(`  ❌ Error creating chapter: ${error.message}`);
    throw error;
  }
  
  return chapter.id;
}

// Optimized batch insert with larger batches and parallel processing
// Increased batch size to 3000 and concurrency to 8 for maximum throughput
async function insertShlokasBatch(shlokaDataArray, batchSize = 3000) {
  if (shlokaDataArray.length === 0) return 0;
  
  const batches = [];
  for (let i = 0; i < shlokaDataArray.length; i += batchSize) {
    batches.push(shlokaDataArray.slice(i, i + batchSize));
  }

  // Process batches in parallel (increased concurrency for faster uploads)
  const concurrency = 8;
  let totalInserted = 0;

  for (let i = 0; i < batches.length; i += concurrency) {
    const batchGroup = batches.slice(i, i + concurrency);
    const results = await Promise.allSettled(
      batchGroup.map(batch => 
        supabase
          .from('shlokas')
          .upsert(batch, { onConflict: 'code' })
      )
    );

    results.forEach((result, idx) => {
      if (result.status === 'fulfilled' && !result.value.error) {
        totalInserted += batchGroup[idx].length;
      } else {
        const error = result.status === 'rejected' ? result.reason : result.value.error;
        console.error(`  ⚠️  Batch error: ${error?.message || 'Unknown error'}`);
      }
    });

    // Update progress less frequently to reduce I/O overhead
    if (i % (concurrency * 5) === 0 || i + concurrency >= batches.length) {
      process.stdout.write(`\r  📊 Progress: ${totalInserted}/${shlokaDataArray.length} shlokas...`);
    }
  }

  console.log(`\n  ✅ Inserted ${totalInserted} shlokas`);
  return totalInserted;
}

async function insertShlokas(chapterId, shlokas, bookCode, sectionNumber, chapterNumber) {
  // Deduplicate shlokas by code
  const shlokaMap = new Map();
  shlokas.forEach(shloka => {
    const code = `${bookCode}-${sectionNumber}-${chapterNumber}-${shloka.shlokaNumber}`;
    if (!shlokaMap.has(code)) {
      shlokaMap.set(code, shloka);
    }
  });

  const uniqueShlokas = Array.from(shlokaMap.values());

  // Prepare all shloka data at once
  const shlokaData = uniqueShlokas.map(shloka => ({
    chapter_id: chapterId,
    shloka_number: shloka.shlokaNumber,
    code: `${bookCode}-${sectionNumber}-${chapterNumber}-${shloka.shlokaNumber}`,
    sanskrit: shloka.sanskrit || null,
    transliteration: shloka.transliteration || null,
    translation_english: shloka.translation || null,
    translation_hindi: shloka.translationHindi || null,
    display_order: shloka.shlokaNumber
  }));

  // Use optimized batch insert
  await insertShlokasBatch(shlokaData);
}

async function importRigveda(filePath, config) {
  console.log(`\n📖 Importing ${config.bookNameEnglish}...`);
  
  const { data, header } = parseCSV(filePath);
  console.log(`  Parsed ${data.length} rows`);
  
  const bookId = await ensureBook(config);
  
  // Group by mandala and sukta
  const grouped = {};
  
  data.forEach(row => {
    const mandalaNum = parseInt(row.mandala_no || row.mandala || row.Mandala || 1);
    const sectionInfo = Object.values(config.sectionMap).find(s => s.num === mandalaNum);
    if (!sectionInfo) {
      console.warn(`  ⚠️  Unknown mandala number: ${mandalaNum}`);
      return;
    }
    
    const sectionNum = sectionInfo.num;
    const chapterNum = parseInt(row.sukta_no || row.sukta || row.Sukta || 1);
    const shlokaNum = parseInt(row.verse_no || row.verse || row.shloka || row.Shloka || 1);
    
    if (!grouped[sectionNum]) grouped[sectionNum] = {};
    if (!grouped[sectionNum][chapterNum]) grouped[sectionNum][chapterNum] = [];
    
    grouped[sectionNum][chapterNum].push({
      shlokaNumber: shlokaNum,
      sanskrit: row.sanskrit || row.Sanskrit || '',
      transliteration: row.transliteration || row.Transliteration || '',
      translation: row.translation || null
    });
  });
  
  // Ensure all sections first
  const sectionIds = new Map();
  for (const [sectionNumStr, chapters] of Object.entries(grouped)) {
    const sectionNum = parseInt(sectionNumStr);
    const sectionName = Object.values(config.sectionMap).find(s => s.num === sectionNum);
    const sectionId = await ensureSection(
      bookId,
      sectionNum,
      `Mandala ${sectionNum}`,
      sectionName?.hindi || `मण्डल ${sectionNum}`
    );
    sectionIds.set(sectionNum, sectionId);
  }
  
  // Collect all chapter data for parallel processing
  const chapterTasks = [];
  for (const [sectionNumStr, chapters] of Object.entries(grouped)) {
    const sectionNum = parseInt(sectionNumStr);
    const sectionId = sectionIds.get(sectionNum);
    
    for (const [chapterNumStr, shlokas] of Object.entries(chapters)) {
      const chapterNum = parseInt(chapterNumStr);
      chapterTasks.push({
        sectionId,
        sectionNum,
        chapterNum,
        shlokas,
        totalShlokas: shlokas.length
      });
    }
  }
  
  console.log(`  📚 Processing ${chapterTasks.length} chapters...`);
  
  // Process chapters in parallel batches (increased concurrency for faster processing)
  const chapterConcurrency = 15;
  let processedChapters = 0;
  
  for (let i = 0; i < chapterTasks.length; i += chapterConcurrency) {
    const batch = chapterTasks.slice(i, i + chapterConcurrency);
    
    await Promise.all(
      batch.map(async (task) => {
        const chapterId = await ensureChapter(
          task.sectionId,
          task.chapterNum,
          `Sukta ${task.chapterNum}`,
          `सूक्त ${task.chapterNum}`,
          task.totalShlokas
        );
        
        await insertShlokas(chapterId, task.shlokas, config.bookCode, task.sectionNum, task.chapterNum);
        processedChapters++;
        if (processedChapters % 100 === 0) {
          console.log(`  📊 Processed ${processedChapters}/${chapterTasks.length} chapters...`);
        }
      })
    );
  }
  
  console.log(`  ✅ Completed ${config.bookNameEnglish}`);
}

async function importBookWithCantos(filePath, config) {
  console.log(`\n📖 Importing ${config.bookNameEnglish}...`);
  
  const { data, header } = parseCSV(filePath);
  console.log(`  Parsed ${data.length} rows`);
  
  const bookId = await ensureBook(config);
  
  // Group by canto and chapter
  const grouped = {};
  
  data.forEach(row => {
    const cantoNum = parseInt(row.canto_no || row.canto || row.skanda || 1);
    const chapterNum = parseInt(row.chapter_no || row.chapter || row.chapter_number || 1);
    const verseNum = parseInt(row.verse_no || row.verse || row.shloka_no || row.shloka || 1);
    
    if (!grouped[cantoNum]) grouped[cantoNum] = {};
    if (!grouped[cantoNum][chapterNum]) grouped[cantoNum][chapterNum] = [];
    
    grouped[cantoNum][chapterNum].push({
      shlokaNumber: verseNum,
      sanskrit: row.sanskrit || row.Sanskrit || '',
      transliteration: row.transliteration || row.Transliteration || '',
      translation: config.hasTranslation ? (row.translation || row.translation_english || '') : null
    });
  });
  
  // Ensure all sections first
  const sectionIds = new Map();
  for (const [cantoNumStr, chapters] of Object.entries(grouped)) {
    const cantoNum = parseInt(cantoNumStr);
    const sectionId = await ensureSection(
      bookId,
      cantoNum,
      `Skanda ${cantoNum}`,
      `स्कन्ध ${cantoNum}`
    );
    sectionIds.set(cantoNum, sectionId);
  }
  
  // Collect all chapter data for parallel processing
  const chapterTasks = [];
  for (const [cantoNumStr, chapters] of Object.entries(grouped)) {
    const cantoNum = parseInt(cantoNumStr);
    const sectionId = sectionIds.get(cantoNum);
    
    for (const [chapterNumStr, shlokas] of Object.entries(chapters)) {
      const chapterNum = parseInt(chapterNumStr);
      chapterTasks.push({
        sectionId,
        sectionNum: cantoNum,
        chapterNum,
        shlokas,
        totalShlokas: shlokas.length
      });
    }
  }
  
  console.log(`  📚 Processing ${chapterTasks.length} chapters...`);
  
  // Process chapters in parallel batches (increased concurrency for faster processing)
  const chapterConcurrency = 15;
  let processedChapters = 0;
  
  for (let i = 0; i < chapterTasks.length; i += chapterConcurrency) {
    const batch = chapterTasks.slice(i, i + chapterConcurrency);
    
    await Promise.all(
      batch.map(async (task) => {
        const chapterId = await ensureChapter(
          task.sectionId,
          task.chapterNum,
          `अध्याय ${task.chapterNum}`,
          `अध्याय ${task.chapterNum}`,
          task.totalShlokas
        );
        
        await insertShlokas(chapterId, task.shlokas, config.bookCode, task.sectionNum, task.chapterNum);
        processedChapters++;
        if (processedChapters % 100 === 0) {
          console.log(`  📊 Processed ${processedChapters}/${chapterTasks.length} chapters...`);
        }
      })
    );
  }
  
  console.log(`  ✅ Completed ${config.bookNameEnglish}`);
}

async function importBookWithBookNameSections(filePath, config) {
  console.log(`\n📖 Importing ${config.bookNameEnglish}...`);
  
  const { data, header } = parseCSV(filePath);
  console.log(`  Parsed ${data.length} rows`);
  
  const bookId = await ensureBook(config);
  
  // Group by book_name (section), chapter, and verse
  const sectionMap = new Map(); // book_name -> section_number
  const grouped = {};
  const problematicRows = [];
  
  data.forEach((row, index) => {
    const bookName = row.book_name || row.bookName || '';
    if (!bookName) {
      problematicRows.push({
        rowIndex: index + 2, // +2 because index is 0-based and we skip header
        issue: 'Missing book_name',
        row: row
      });
      return;
    }
    
    let sectionNum;
    
    // Use bookNameMap if available (for Yoga Vasishtha)
    if (config.bookNameMap && config.bookNameMap[bookName]) {
      const bookInfo = config.bookNameMap[bookName];
      sectionNum = bookInfo.sectionNumber;
      sectionMap.set(bookName, sectionNum); // Store for later reference
    } else {
      // Fallback: Get or create section number for this book_name
      if (!sectionMap.has(bookName)) {
        sectionMap.set(bookName, sectionMap.size + 1);
      }
      sectionNum = sectionMap.get(bookName);
    }
    
    // Validate chapter number
    const chapterRaw = row.chapter_no || row.chapter || row.chapter_number || '';
    const chapterNum = parseInt(chapterRaw);
    
    if (isNaN(chapterNum) || chapterNum < 1) {
      problematicRows.push({
        rowIndex: index + 2,
        issue: `Invalid chapter number: "${chapterRaw}" (parsed as ${chapterNum})`,
        bookName: bookName,
        row: row
      });
      return; // Skip this row
    }
    
    // Validate verse number
    const verseRaw = row.verse_no || row.verse || row.shloka_no || row.shloka || '';
    const verseNum = parseFloat(verseRaw);
    const verseNumInt = Math.floor(verseNum); // Convert 1.0 to 1
    
    if (isNaN(verseNumInt) || verseNumInt < 1) {
      problematicRows.push({
        rowIndex: index + 2,
        issue: `Invalid verse number: "${verseRaw}" (parsed as ${verseNumInt})`,
        bookName: bookName,
        chapterNum: chapterNum,
        row: row
      });
      return; // Skip this row
    }
    
    if (!grouped[sectionNum]) grouped[sectionNum] = {};
    if (!grouped[sectionNum][chapterNum]) grouped[sectionNum][chapterNum] = [];
    
    grouped[sectionNum][chapterNum].push({
      shlokaNumber: verseNumInt,
      sanskrit: row.sanskrit || row.Sanskrit || row.sanskrit_text || row.Sanskrit_text || '',
      transliteration: row.transliteration || row.Transliteration || '',
      translation: config.hasTranslation ? (row.translation || row.translation_english || '') : null
    });
  });
  
  // Report problematic rows
  if (problematicRows.length > 0) {
    console.log(`\n  ⚠️  Found ${problematicRows.length} problematic rows:`);
    problematicRows.slice(0, 20).forEach(problem => {
      console.log(`    Row ${problem.rowIndex}: ${problem.issue}`);
      if (problem.bookName) console.log(`      Book: ${problem.bookName}`);
      if (problem.chapterNum) console.log(`      Chapter: ${problem.chapterNum}`);
      console.log(`      Raw row data:`, JSON.stringify(problem.row).substring(0, 200));
    });
    if (problematicRows.length > 20) {
      console.log(`    ... and ${problematicRows.length - 20} more problematic rows`);
    }
  }
  
  // Ensure all sections first
  const sectionIds = new Map();
  for (const [sectionNumStr, chapters] of Object.entries(grouped)) {
    const sectionNum = parseInt(sectionNumStr);
    
    // Find the book_name for this section
    let sectionNameEnglish = `Section ${sectionNum}`;
    let sectionNameHindi = `Section ${sectionNum}`;
    
    if (config.bookNameMap) {
      // Find book info by section number
      const bookInfo = Array.from(Object.values(config.bookNameMap)).find(
        info => info.sectionNumber === sectionNum
      );
      if (bookInfo) {
        sectionNameEnglish = bookInfo.english;
        sectionNameHindi = bookInfo.hindi;
      }
    } else {
      // Fallback: use sectionMap
      const sectionName = Array.from(sectionMap.entries()).find(([name, num]) => num === sectionNum)?.[0];
      if (sectionName) {
        sectionNameEnglish = sectionName;
        sectionNameHindi = sectionName;
      }
    }
    
    const sectionId = await ensureSection(
      bookId,
      sectionNum,
      sectionNameEnglish,
      sectionNameHindi
    );
    sectionIds.set(sectionNum, sectionId);
  }
  
  // Collect all chapter data for parallel processing
  const chapterTasks = [];
  for (const [sectionNumStr, chapters] of Object.entries(grouped)) {
    const sectionNum = parseInt(sectionNumStr);
    const sectionId = sectionIds.get(sectionNum);
    
    if (!sectionId) {
      console.error(`  ❌ Error: No section ID found for section ${sectionNum}`);
      continue;
    }
    
    for (const [chapterNumStr, shlokas] of Object.entries(chapters)) {
      const chapterNum = parseInt(chapterNumStr);
      
      // Validate chapter number before processing
      if (isNaN(chapterNum) || chapterNum < 1) {
        console.error(`  ❌ Error: Invalid chapter number "${chapterNumStr}" in section ${sectionNum}`);
        console.error(`     Raw value: "${chapterNumStr}", Parsed: ${chapterNum}`);
        console.error(`     This chapter has ${shlokas.length} shlokas that will be skipped`);
        continue;
      }
      
      chapterTasks.push({
        sectionId,
        sectionNum,
        chapterNum,
        shlokas,
        totalShlokas: shlokas.length
      });
    }
  }
  
  console.log(`  📚 Processing ${chapterTasks.length} chapters...`);
  
  // Process chapters in parallel batches (increased concurrency for faster processing)
  const chapterConcurrency = 15;
  let processedChapters = 0;
  
  for (let i = 0; i < chapterTasks.length; i += chapterConcurrency) {
    const batch = chapterTasks.slice(i, i + chapterConcurrency);
    
    await Promise.all(
      batch.map(async (task) => {
        // Double-check chapter number is valid before creating chapter
        if (isNaN(task.chapterNum) || task.chapterNum < 1) {
          console.error(`  ❌ Skipping invalid chapter: ${task.chapterNum} in section ${task.sectionNum}`);
          return;
        }
        
        const chapterId = await ensureChapter(
          task.sectionId,
          task.chapterNum,
          `अध्याय ${task.chapterNum}`,
          `अध्याय ${task.chapterNum}`,
          task.totalShlokas
        );
        
        await insertShlokas(chapterId, task.shlokas, config.bookCode, task.sectionNum, task.chapterNum);
        processedChapters++;
        if (processedChapters % 100 === 0) {
          console.log(`  📊 Processed ${processedChapters}/${chapterTasks.length} chapters...`);
        }
      })
    );
  }
  
  console.log(`  ✅ Completed ${config.bookNameEnglish}`);
}

async function importSingleSectionBook(filePath, config) {
  console.log(`\n📖 Importing ${config.bookNameEnglish}...`);
  
  const { data, header } = parseCSV(filePath);
  console.log(`  Parsed ${data.length} rows`);
  
  const bookId = await ensureBook(config);
  
  // Create single section
  const sectionId = await ensureSection(
    bookId,
    1,
    config.bookNameEnglish,
    config.bookNameHindi
  );
  
  // Group by chapter
  const grouped = {};
  
  data.forEach(row => {
    const chapterNum = parseInt(row.chapter_no || row.chapter || row.chapter_number || 1);
    const verseNum = parseInt(row.verse_no || row.verse || row.shloka_no || row.shloka || 1);
    
    if (!grouped[chapterNum]) grouped[chapterNum] = [];
    
    grouped[chapterNum].push({
      shlokaNumber: verseNum,
      sanskrit: row.sanskrit || row.Sanskrit || '',
      transliteration: row.transliteration || row.Transliteration || '',
      translation: config.hasTranslation ? (row.translation || row.translation_english || row.english || '') : null,
      translationHindi: config.hasHindiTranslation ? (row.hindi || row.translation_hindi || '') : null
    });
  });
  
  // Collect all chapter data for parallel processing
  const chapterTasks = [];
  for (const [chapterNumStr, shlokas] of Object.entries(grouped)) {
    const chapterNum = parseInt(chapterNumStr);
    chapterTasks.push({
      sectionId,
      sectionNum: 1,
      chapterNum,
      shlokas,
      totalShlokas: shlokas.length
    });
  }
  
  console.log(`  📚 Processing ${chapterTasks.length} chapters...`);
  
  // Process chapters in parallel batches (increased concurrency for faster processing)
  const chapterConcurrency = 15;
  let processedChapters = 0;
  
  for (let i = 0; i < chapterTasks.length; i += chapterConcurrency) {
    const batch = chapterTasks.slice(i, i + chapterConcurrency);
    
    await Promise.all(
      batch.map(async (task) => {
        const chapterId = await ensureChapter(
          task.sectionId,
          task.chapterNum,
          `अध्याय ${task.chapterNum}`,
          `अध्याय ${task.chapterNum}`,
          task.totalShlokas
        );
        
        await insertShlokas(chapterId, task.shlokas, config.bookCode, task.sectionNum, task.chapterNum);
        processedChapters++;
        if (processedChapters % 100 === 0) {
          console.log(`  📊 Processed ${processedChapters}/${chapterTasks.length} chapters...`);
        }
      })
    );
  }
  
  console.log(`  ✅ Completed ${config.bookNameEnglish}`);
}

async function importRamayana(filePath, config) {
  console.log(`\n📖 Importing ${config.bookNameEnglish}...`);
  
  const { data, header } = parseCSV(filePath);
  console.log(`  Parsed ${data.length} rows`);
  
  const bookId = await ensureBook(config);
  
  // Group by kanda and sarga
  const grouped = {};
  
  data.forEach(row => {
    const kandaName = (row.kanda || '').toLowerCase().trim();
    const kandaInfo = config.kandaMap[kandaName];
    
    if (!kandaInfo) {
      console.warn(`  ⚠️  Unknown kanda: "${row.kanda}"`);
      return;
    }
    
    const kandaNum = kandaInfo.num;
    const sargaNum = parseInt(row.sarga || row.sarga_no || 1);
    const shlokaNum = parseInt(row.shloka_no || row.shloka || row.verse_no || 1);
    
    if (!grouped[kandaNum]) grouped[kandaNum] = {};
    if (!grouped[kandaNum][sargaNum]) grouped[kandaNum][sargaNum] = [];
    
    grouped[kandaNum][sargaNum].push({
      shlokaNumber: shlokaNum,
      sanskrit: row.shloka || row.sanskrit || '',
      transliteration: row.transliteration || '',
      translation: config.hasTranslation ? (row.translation || '') : null
    });
  });
  
  // Ensure all kandas (sections) first
  const sectionIds = new Map();
  for (const [kandaNumStr, sargas] of Object.entries(grouped)) {
    const kandaNum = parseInt(kandaNumStr);
    const kandaInfo = Object.values(config.kandaMap).find(k => k.num === kandaNum);
    
    if (!kandaInfo) {
      console.warn(`  ⚠️  Kanda info not found for number: ${kandaNum}`);
      continue;
    }
    
    const sectionId = await ensureSection(
      bookId,
      kandaNum,
      kandaInfo.english,
      kandaInfo.hindi
    );
    sectionIds.set(kandaNum, sectionId);
  }
  
  // Collect all sarga (chapter) data for parallel processing
  const chapterTasks = [];
  for (const [kandaNumStr, sargas] of Object.entries(grouped)) {
    const kandaNum = parseInt(kandaNumStr);
    const sectionId = sectionIds.get(kandaNum);
    
    if (!sectionId) continue;
    
    for (const [sargaNumStr, shlokas] of Object.entries(sargas)) {
      const sargaNum = parseInt(sargaNumStr);
      chapterTasks.push({
        sectionId,
        sectionNum: kandaNum,
        chapterNum: sargaNum,
        shlokas,
        totalShlokas: shlokas.length
      });
    }
  }
  
  console.log(`  📚 Processing ${chapterTasks.length} sargas (chapters)...`);
  
  // Process sargas in parallel batches
  const chapterConcurrency = 15;
  let processedChapters = 0;
  
  for (let i = 0; i < chapterTasks.length; i += chapterConcurrency) {
    const batch = chapterTasks.slice(i, i + chapterConcurrency);
    
    await Promise.all(
      batch.map(async (task) => {
        // Double-check chapter number is valid before creating chapter
        if (isNaN(task.chapterNum) || task.chapterNum < 1) {
          console.error(`  ❌ Skipping invalid sarga: ${task.chapterNum} in kanda ${task.sectionNum}`);
          return;
        }
        
        const chapterId = await ensureChapter(
          task.sectionId,
          task.chapterNum,
          `सर्गः ${task.chapterNum}`,
          `सर्गः ${task.chapterNum}`,
          task.totalShlokas
        );
        
        await insertShlokas(chapterId, task.shlokas, config.bookCode, task.sectionNum, task.chapterNum);
        processedChapters++;
        if (processedChapters % 100 === 0) {
          console.log(`  📊 Processed ${processedChapters}/${chapterTasks.length} sargas...`);
        }
      })
    );
  }
  
  console.log(`  ✅ Completed ${config.bookNameEnglish}`);
}

async function main() {
  console.log('🚀 Starting CSV import to Supabase...\n');
  console.log(`📦 Supabase URL: ${SUPABASE_URL.substring(0, 40)}...\n`);
  
  const publicDir = path.join(__dirname, '../public');
  const files = Object.keys(bookConfigs);
  
  for (const fileName of files) {
    const config = bookConfigs[fileName];
    const filePath = path.join(publicDir, fileName);
    
    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️  File not found: ${fileName}`);
      continue;
    }
    
    try {
      if (config.hasKandaSections) {
        // Ramayana with Kanda/Sarga structure
        await importRamayana(filePath, config);
      } else if (config.sectionMap) {
        // Rigveda with multiple sections
        await importRigveda(filePath, config);
      } else if (config.hasCantos) {
        // Books with cantos (like Srimad Bhagavatam)
        await importBookWithCantos(filePath, config);
      } else if (config.hasBookNameSections) {
        // Books with sections determined by book_name field (like Yoga Vasishtha)
        await importBookWithBookNameSections(filePath, config);
      } else {
        // Single section books
        await importSingleSectionBook(filePath, config);
      }
    } catch (error) {
      console.error(`\n❌ Error importing ${fileName}:`, error.message);
      console.error('   Continuing with next file...\n');
    }
  }
  
  console.log('\n✅ All imports completed!');
}

main().catch(console.error);

