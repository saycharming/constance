const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const PHOTOS_OUT = path.join(PUBLIC_DIR, 'photos');
const COVER_FILE = 'cover.jpg';
const TITLE = 'Constance';

const IMG_EXTS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);
const VID_EXTS = new Set(['.mp4', '.mov', '.webm']);
const MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];

if (!fs.existsSync(PHOTOS_OUT)) fs.mkdirSync(PHOTOS_OUT, { recursive: true });

function cleanText(s) {
  return s
    .replace(/^[\s,.\-…:;!]+/, '')
    .replace(/[\s,.\-…:;!]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function capitalizeWords(s) {
  var smallWords = ['a','an','the','and','but','or','nor','in','on','at','to','for','of','with','my','our','his','her','its','their','is','are','was','were','be','been','as','by','if'];
  // Split on word boundaries but NOT after apostrophes
  return s.replace(/(^|[^a-zA-Z\u2019'])([a-zA-Z]+)/g, function(m, before, w) {
    var lw = w.toLowerCase();
    var idx = s.indexOf(m);
    var isFirst = (before === '' || /^[.\s\-…,:;!?]+$/.test(before));
    if (isFirst || !smallWords.includes(lw) || lw.length > 3) {
      return before + w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    }
    return before + lw;
  });
}

function parseFilename(name) {
  const ext = path.extname(name);
  const base = name.slice(0, -ext.length);

  // Check for "Early 2000s"
  const earlyMatch = base.match(/\bearly\s*2000s?\b/i);
  if (earlyMatch) {
    const idx = earlyMatch.index;
    let desc = base.slice(0, idx);
    // Remove trailing "in the", "in", ",", ".", "…"
    desc = desc.replace(/\s*in\s+the\s*$/i, '').replace(/\s*in\s*$/i, '');
    desc = cleanText(desc);
    desc = capitalizeWords(desc);
    return { year: 'Early 2000s', description: desc, yearNum: 2001 };
  }

  // Find all 4-digit years (19xx, 20xx)
  const yearRe = /\b(19|20)(\d{2})\b/g;
  let match;
  const years = [];
  while ((match = yearRe.exec(base)) !== null) {
    years.push({ value: match[0], index: match.index, num: parseInt(match[0], 10) });
  }
  if (years.length === 0) return null;

  // Use the last year found
  const yr = years[years.length - 1];
  const before = base.slice(0, yr.index);
  const after = base.slice(yr.index + 4);

  let desc = before;
  let suffix = after;

  // Clean suffix (check for months)
  let monthWord = '';
  for (const m of MONTHS) {
    const mre = new RegExp('\\b' + m + '\\b', 'i');
    const mm = suffix.match(mre);
    if (mm) {
      monthWord = m.charAt(0).toUpperCase() + m.slice(1);
      suffix = suffix.replace(mre, '').trim();
      break;
    }
  }

  // Clean before part
  desc = desc.replace(/\s*in\s*$/i, '').replace(/\s*,\s*$/, '').replace(/\s*\.\s*$/, '').replace(/\s*…+\s*$/, '').replace(/\s+IN\s*$/, '');
  desc = cleanText(desc);

  // Handle case where year was at start (e.g. "2021 out and about")
  if (!desc && suffix) {
    desc = suffix;
    suffix = '';
  }

  // Append cleaned suffix
  let suffixClean = cleanText(suffix);
  if (suffixClean && suffixClean.toLowerCase() !== monthWord.toLowerCase()) {
    if (desc) desc += ' — ' + suffixClean;
    else desc = suffixClean;
  }

  // Add month if found
  if (monthWord) {
    if (desc) desc += ', ' + monthWord;
    else desc = monthWord;
  }

  desc = capitalizeWords(desc);
  desc = desc.replace(/^\s+/, '').replace(/\s+$/, '');
  // Preserve acronyms
  desc = desc.replace(/\bEa\b/g, 'EA');
  desc = desc.replace(/\bFeburary\b/gi, 'February');
  return { year: yr.num.toString(), description: desc, yearNum: yr.num };
}

// Scan files
const entries = fs.readdirSync(ROOT);
const media = [];
let coverSrc = null;

for (const name of entries) {
  if (name.startsWith('.')) continue;
  if (name === 'build.js') continue;
  if (name === 'public') continue;
  if (name === 'node_modules') continue;

  const ext = path.extname(name).toLowerCase();
  if (name === COVER_FILE) {
    coverSrc = path.join(ROOT, name);
    continue;
  }
  if (!IMG_EXTS.has(ext) && !VID_EXTS.has(ext)) continue;

  const parsed = parseFilename(name);
  if (!parsed) continue;

  const type = VID_EXTS.has(ext) ? 'video' : 'image';
  media.push({
    file: name,
    type: type,
    year: parsed.year,
    yearNum: parsed.yearNum,
    description: parsed.description || name
  });
}

// Copy files to public/photos/
for (const item of media) {
  const src = path.join(ROOT, item.file);
  const dest = path.join(PHOTOS_OUT, item.file);
  if (!fs.existsSync(dest)) {
    fs.copyFileSync(src, dest);
    console.log('  Copied: ' + item.file);
  }
}

// Copy cover
if (coverSrc && fs.existsSync(coverSrc)) {
  const coverDest = path.join(PHOTOS_OUT, COVER_FILE);
  fs.copyFileSync(coverSrc, coverDest);
  console.log('  Copied cover: ' + COVER_FILE);
}

// Sort by year ascending
media.sort(function(a, b) {
  if (a.yearNum !== b.yearNum) return a.yearNum - b.yearNum;
  return a.file.localeCompare(b.file);
});

// Group by year label
const yearsMap = {};
for (const item of media) {
  const key = item.year;
  if (!yearsMap[key]) yearsMap[key] = [];
  yearsMap[key].push({
    file: item.file,
    type: item.type,
    description: item.description
  });
}

const years = Object.keys(yearsMap).sort(function(a, b) {
  // "Early 2000s" goes after numeric years before 2004 and after 1999
  var na = a === 'Early 2000s' ? 2001 : parseInt(a, 10);
  var nb = b === 'Early 2000s' ? 2001 : parseInt(b, 10);
  return na - nb;
});

const data = {
  title: TITLE,
  coverPhoto: COVER_FILE,
  years: years.map(function(y) {
    return { year: y, items: yearsMap[y] };
  })
};

// Write data.js
const dataJs = 'window.ALBUM_DATA = ' + JSON.stringify(data, null, 2) + ';';
fs.writeFileSync(path.join(PUBLIC_DIR, 'data.js'), dataJs);

// Also write data.json
fs.writeFileSync(path.join(PUBLIC_DIR, 'data.json'), JSON.stringify(data, null, 2));

var totalItems = media.length;
var uniqueYears = years.length;
console.log('\nGenerated data.js with ' + totalItems + ' items across ' + uniqueYears + ' year group(s).');
console.log('Years: ' + years.join(', '));

years.forEach(function(y) {
  var items = yearsMap[y];
  items.forEach(function(it) {
    console.log('  [' + y + '] ' + it.description + '  (' + it.file + ')');
  });
});
