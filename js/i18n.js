// 多言語対応。画面の文言は js/lang/<言語>.js にあり、ここでは読み込みと切り替えだけを行う
import ja from './lang/ja.js';
import en from './lang/en.js';
import es from './lang/es.js';
import pt from './lang/pt.js';
import de from './lang/de.js';
import fr from './lang/fr.js';
import it from './lang/it.js';
import ko from './lang/ko.js';
import zhTW from './lang/zh-TW.js';
import id from './lang/id.js';
import ru from './lang/ru.js';
import vi from './lang/vi.js';
import tr from './lang/tr.js';
import th from './lang/th.js';
import ar from './lang/ar.js';

const DICT = { ja, en, es, pt, de, fr, it, ko, 'zh-TW': zhTW, id, ru, vi, tr, th, ar };

// 言語の選択肢（その言語での名前）
export const LANGS = [
  ['ja', '日本語'], ['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['de', 'Deutsch'],
  ['fr', 'Français'], ['it', 'Italiano'], ['ko', '한국어'], ['zh-TW', '繁體中文'], ['id', 'Bahasa Indonesia'],
  ['ru', 'Русский'], ['vi', 'Tiếng Việt'], ['tr', 'Türkçe'], ['th', 'ไทย'], ['ar', 'العربية'],
];
const RTL = new Set(['ar']);

// "pt-BR" "es-419" "zh-Hant-TW" "in" などを、対応している言語コードにそろえる
export function normalizeLang(code) {
  if (!code) return null;
  const c = String(code).trim().replace('_', '-');
  if (DICT[c]) return c;
  const low = c.toLowerCase();
  if (low.startsWith('zh')) return /hant|tw|hk|mo/.test(low) ? 'zh-TW' : null;
  if (low === 'in' || low.startsWith('in-')) return 'id';
  const base = low.split('-')[0];
  return DICT[base] ? base : null;
}

function detect() {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (normalizeLang(q)) return normalizeLang(q);
  } catch (e) { /* ignore */ }
  try {
    const saved = normalizeLang(localStorage.getItem('keiryu.lang'));
    if (saved) return saved;
  } catch (e) { /* ignore */ }
  const list = (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || [];
  for (const l of list) { const n = normalizeLang(l); if (n) return n; }
  return 'en';
}

let lang = detect();

export function getLang() { return lang; }
export function isRTL() { return RTL.has(lang); }
export function t(key, params) {
  let s = DICT[lang][key] ?? DICT.en[key] ?? DICT.ja[key] ?? key;
  if (params) for (const k in params) s = s.replaceAll('{' + k + '}', params[k]);
  return s;
}
// タッチ操作の端末では、あれば '.touch' の文言を使う
const TOUCH = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
export function tt(key, params) {
  return TOUCH && (DICT[lang][key + '.touch'] || DICT.en[key + '.touch']) ? t(key + '.touch', params) : t(key, params);
}
export function fishName(key) { return t('fish.' + key + '.name'); }

const listeners = [];
export function onLangChange(fn) { listeners.push(fn); }
export function setLang(l) {
  const n = normalizeLang(l);
  if (!n) return;
  lang = n;
  try { localStorage.setItem('keiryu.lang', n); } catch (e) { /* ignore */ }
  applyStatic();
  listeners.forEach((fn) => fn(n));
}
export function applyStatic(root = document) {
  document.documentElement.lang = lang;
  document.documentElement.dir = RTL.has(lang) ? 'rtl' : 'ltr';
  document.title = t('doc.title');
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
}
