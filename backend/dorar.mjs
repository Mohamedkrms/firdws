// Zero-dependency Dorar.net parser (works on Cloudflare Workers, Vercel, and Node.js — no JSDOM!)

const TASHKEEL_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g;

export function removeTashkeel(text) {
    return (text || '').replace(TASHKEEL_RE, '');
}

export function normalizeArabic(text) {
    if (!text) return '';
    let t = removeTashkeel(text);
    t = t.replace(/\uFDFA/g, 'صلى الله عليه وسلم');
    t = t.replace(/[^\u0621-\u064A\s]/g, ' ');
    t = t.replace(/\s+/g, ' ').trim();
    return t;
}

export function extractMatn(fullText) {
    if (!fullText) return fullText;
    const normalized = normalizeArabic(fullText);

    const separators = [
        'قال رسول الله صلى الله عليه وسلم',
        'قال النبي صلى الله عليه وسلم',
        'يقول رسول الله صلى الله عليه وسلم',
        'سمعت رسول الله صلى الله عليه وسلم يقول',
        'سمعت النبي صلى الله عليه وسلم يقول',
        'ان رسول الله صلى الله عليه وسلم قال',
        'ان النبي صلى الله عليه وسلم قال',
        'عن رسول الله صلى الله عليه وسلم انه قال',
        'عن النبي صلى الله عليه وسلم انه قال',
        'عن رسول الله صلى الله عليه وسلم قال',
        'عن النبي صلى الله عليه وسلم قال',
        'رسول الله صلى الله عليه وسلم',
        'النبي صلى الله عليه وسلم',
    ];

    for (const sep of separators) {
        const idx = normalized.indexOf(sep);
        if (idx >= 0) {
            const afterSep = normalized.slice(idx + sep.length).trim();
            if (afterSep.length > 10) return afterSep;
        }
    }

    const isnadStarters = ['حدثنا', 'اخبرنا', 'حدثني', 'اخبرني', 'وحدثني', 'وحدثنا'];
    const firstWord = normalized.split(' ')[0];
    if (isnadStarters.includes(firstWord)) {
        const lastQalaIdx = normalized.lastIndexOf('قال');
        if (lastQalaIdx > 10) {
            const afterQala = normalized.slice(lastQalaIdx + 3).trim();
            if (afterQala.length > 10) return afterQala;
        }
    }

    return normalized;
}

export function gradeRank(grade) {
    if (!grade) return 99;
    const g = grade.trim();
    if (g.includes('متواتر')) return 0;
    if (g.includes('موضوع')) return 10;
    if (g.includes('لا أصل له')) return 9;
    if (g.includes('منكر')) return 8;
    if (g.includes('ضعيف جدا')) return 7;
    if (g.includes('ضعيف')) return 6;
    if (g.includes('لا بأس به')) return 5;
    if (g.includes('إسناده حسن')) return 4;
    if (g.includes('إسناده صحيح')) return 3;
    if (g.includes('حسن')) return 2;
    if (g.includes('صحيح')) return 1;
    return 50;
}

function decodeHtmlEntities(str) {
    return str
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#0*39;/gi, "'")
        .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
        .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function stripTags(html) {
    return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' '))
        .replace(/\s+/g, ' ')
        .trim();
}

export function parseTakhrijHTML(htmlResult) {
    if (!htmlResult) return [];
    const hadiths = [];

    // Match each <div class="hadith" ...>...</div> optionally followed by <div class="hadith-info" ...>...</div>
    const hadithBlockRe = /<div\b[^>]*class=["'][^"']*\bhadith\b(?!-info)[^"']*["'][^>]*>([\s\S]*?)<\/div>(?:\s*<div\b[^>]*class=["'][^"']*\bhadith-info\b[^"']*["'][^>]*>([\s\S]*?)<\/div>)?/gi;

    let match;
    while ((match = hadithBlockRe.exec(htmlResult)) !== null) {
        const text = stripTags(match[1]);
        const infoHtml = match[2] || '';
        let rawi = '';
        let muhadith = '';
        let source = '';
        let number = '';
        let grade = '';

        if (infoHtml) {
            const parts = infoHtml.split(/<span\b[^>]*class=["'][^"']*\binfo-subtitle\b[^"']*["'][^>]*>/i);
            for (let i = 1; i < parts.length; i++) {
                const closeIdx = parts[i].indexOf('</span>');
                if (closeIdx === -1) continue;
                const key = stripTags(parts[i].slice(0, closeIdx)).replace(/:/g, '').trim();
                const value = stripTags(parts[i].slice(closeIdx + 7)).replace(/[\[\]]/g, '').trim();
                switch (key) {
                    case 'الراوي': rawi = value; break;
                    case 'المحدث': muhadith = value; break;
                    case 'المصدر': source = value; break;
                    case 'الصفحة أو الرقم': number = value; break;
                    case 'خلاصة حكم المحدث': grade = value; break;
                }
            }
        }

        if (text) {
            hadiths.push({ text, rawi, muhadith, source, number, grade });
        }
    }

    hadiths.sort((a, b) => gradeRank(a.grade) - gradeRank(b.grade));
    return hadiths;
}
