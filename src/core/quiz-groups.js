// Задания по подборкам: что пропускаем в предложении и откуда берём варианты. Раунды собирает quiz.js, общие правила для вариантов — gap.js.
import { L } from '../i18n/index.js';
import { kindOf, inflect } from './forms.js';
import { shuffle, low, uniq, plain, marks, cut, whole, near, alike, said, posOf, topicOf, mainly, asKind, verbal, close, spare, take, chain, options } from './gap.js';

const forms = (list) => list.map((form) => ({ form }));

// part — что пропускаем: tail — предлог или частицу (depend ___), head — глагол или усилитель (___ a decision),
//   prefix — латышскую приставку (___gājām); без part — всё выделенное.
// own — слова того же экрана тоже идут в варианты: big — small, quiet — quite. У синонимов нельзя: они подошли бы.
// any — варианты любой части речи и только из этой подборки: связки, фразы, идиомы
// mix — на одном экране разные части речи (quiet — quite), поэтому её узнаём у самого слова, а не у первого на экране
// kin — сначала варианты из этой же подборки: они устроены так же (happiness — kindness). У остальных — слова курса на ту же тему
// Написанные заранее неверные варианты (колонки fakes1–fakes4 в таблице) важнее всего этого.
const GAPS = {
  synonyms: {}, 'strong-adjectives': {}, formal: { mix: true }, linkers: { any: true }, hedging: { any: true }, situations: { any: true }, idioms: { any: true }, binomials: { any: true },
  antonyms: { own: true }, confusing: { own: true, mix: true }, similar: { own: true, mix: true }, 'false-friends': { own: true, mix: true }, 'word-family': { own: true, mix: true, kin: true }, affixes: { own: true, mix: true, kin: true }, diminutives: { own: true },
  comparatives: { own: true, kin: true }, pronouns: { own: true, mix: true, kin: true }, numbers: { own: true, mix: true, kin: true }, 'phrasal-nouns': { own: true, mix: true, kin: true }, 'british-american': { own: true, any: true }, plurals: { own: true },
  phrasal: { part: 'tail' }, prepositions: { part: 'tail' }, 'adj-prepositions': { part: 'tail' }, 'noun-prepositions': { part: 'tail' }, 'verb-case': { part: 'tail' },
  collocations: { part: 'head' }, 'make-do': { part: 'head' }, intensifiers: { part: 'head' }, prefixes: { part: 'prefix' },
};
export const drillable = (g) => g.type === 'irregular' || !!GAPS[g.id];
// подборки на странице «Пройти тест»: из разделов слов, без грамматики
export const testGroups = (course) => { const ids = new Set((course.topics || []).filter((tp) => tp.section !== 'grammar').map((tp) => tp.id)); return course.groupList.filter((g) => drillable(g) && ids.has(g.topic)); };
const TAILS = { en: ['up', 'down', 'in', 'out', 'on', 'off', 'away', 'back', 'over', 'for', 'at', 'to', 'of', 'with', 'about', 'from', 'by'], lv: ['ar', 'par', 'uz', 'pie', 'no', 'pēc', 'pa'] };
const also = (course, k, w) => (((course.also || {})[k] || {})[low(w)] || '').split(' ');   // тоже верно, хотя в подборке этого нет: content/en/also.js
const word = (o) => o && o.w && !/^-|-$| … /.test(o.w);   // «un-» и «either … or» — не вариант
export const self = (it) => ({ w: it.w, tr: it.tr || (it.targets.find((o) => !o.w) || {}).tr, lvl: it.lvl });   // у идиом перевод — в первой колонке без слова
const all = (it) => [self(it), ...it.targets].filter(word);
const at = (it, slot) => (slot === -1 ? self(it) : it.targets[slot]);

const PART = {
  tail(course, g, it, x, e) {
    const tail = (o) => (low(o.w).startsWith(low(it.w) + ' ') ? o.w.slice(it.w.length + 1) : ''), t = tail(x), m = marks(e.en).pop(), i = m ? m[1].length - t.length : -1;
    if (!t || i < 0 || low(m[1].slice(i)) !== low(t)) return null;
    // у предлогов (arrive in — arrive at) перевод одинаковый, верный решает предложение; фразовый глагол с тем же значением не берём
    const too = also(course, 'tail', x.w), ok = (o) => !too.includes(o), have = new Set(g.items.flatMap((o) => o.targets.map((z) => low(z.w))));
    const own = it.targets.filter((o) => o !== x && tail(o) && ok(tail(o)) && (g.id !== 'phrasal' || !near(o.tr, x.tr)));
    const c = cut(e.en, m.index + 1 + i, m.index + m[0].length, t);
    return { c, full: (o) => `${it.w} ${o}`, ...options(c, forms(own.map(tail)), forms(shuffle((TAILS[course.id] || TAILS.en).filter((o) => ok(o) && !have.has(`${low(it.w)} ${o}`))))) };
  },
  head(course, g, it, x, e) {
    const m = marks(e.en)[0], head = m[1].split(' ')[0], base = x.w.split(' ')[0], rest = low(x.w.slice(base.length + 1)); if (!rest) return null;
    const c = cut(e.en, m.index + 1, m.index + 1 + head.length, head), too = also(course, 'head', rest);
    if (e.fakes) return { c, ...options(c, forms(e.fakes)) };
    const ok = (v) => too.includes(v) || g.items.some((o) => o.targets.some((z) => low(z.w) === `${v} ${rest}`));   // take a break и have a break — оба верны
    if (course.inflected) return { c, ...options(c, [], spare(course, { w: base, pos: 'verb', lvl: x.lvl || it.lvl }, low(head), (o) => !ok(low(o.w)))) };
    const kind = kindOf(base, head), heads = uniq(g.items.flatMap((o) => o.targets.filter((z) => /\s/.test(z.w)).map((z) => z.w.split(' ')[0]))).filter((v) => low(v) !== low(base) && !ok(low(v)));
    return { c, ...options(c, [], forms([...shuffle(heads), 'put', 'keep'].map((v) => inflect(v, kind)))) };
  },
  prefix(course, g, it, x, e) {   // варианты — в таблице (fakes): приставка меняет значение, и часть из них тоже подошла бы
    const p = x.w.endsWith(it.w) ? x.w.slice(0, -it.w.length) : '', m = marks(e.en)[0]; if (!p || !e.fakes || !low(m[1]).startsWith(p)) return null;
    const c = cut(e.en, m.index + 1, m.index + 1 + p.length, m[1].slice(0, p.length));
    return { c, full: (o) => low(o) + it.w, ...options(c, forms(e.fakes)) };
  },
  all(course, g, it, x, e) {
    const c = whole(e), cfg = GAPS[g.id]; if (!c || !word(x)) return null;
    if (e.fakes) return { c, ...options(c, forms(e.fakes)) };
    const sort = (i, o) => posOf(course, o, cfg.mix ? '' : posOf(course, self(i))), mePos = sort(it, x), me = { w: x.w, tr: x.tr || it.tr, lvl: x.lvl || it.lvl, pos: mePos, topic: topicOf(course, x.w, mePos) || topicOf(course, it.w, mePos) }, any = cfg.any || (course.inflected && g.id === 'formal'), mine = all(it), sibs = mine.filter((o) => low(o.w) !== low(x.w));
    const fit = (o) => word(o) && !mine.some((z) => alike(course, o, z)) && !said(o, e), others = shuffle(g.items.filter((o) => o !== it));
    if (g.id === 'plurals') {   // childs, childrens
      const p = it.targets[0].w, wrong = [it.w + 's', it.w + 'es', p + 's', p.replace(/en$/, 'ens')].filter((o) => (!/ss$/.test(o) || /ss$/.test(it.w)) && !/^(persons|peoples)$/.test(o));
      return { c, ...options(c, sibs.map((o) => ({ ...o, form: o.w })), forms(shuffle(wrong))) };
    }
    // у антонимов — только пара: у «big» два противоположных, small и little
    const own = !cfg.own ? [] : sibs.filter((o) => (g.id === 'british-american' || !near(o.tr, me.tr)) && !(g.id === 'antonyms' && low(x.w) !== low(it.w) && low(o.w) !== low(it.w)));
    if (course.inflected) {
      const form = (i, slot) => { const z = i.ex.find((y) => y.slot === slot && whole(y)); const f = z && whole(z).right; return f && f[0].toLowerCase() + f.slice(1); }, slotOf = (i, o) => i.targets.findIndex((y) => y.w === o.w);
      // прилагательное из пары — в том же роде и числе: liela — maza
      const stem = (w) => low(w).replace(/[sš]$/, ''), end = low(c.right).slice(stem(x.w).length), adj = (o) => posOf(course, o) === 'adj' && posOf(course, me) === 'adj' && low(c.right).startsWith(stem(x.w)) && (/^[sš]$/.test(end) ? o.w : stem(o.w) + end);
      const F = course.forms, slots = F ? F.slotsOf(x.w, mePos, c.right, '') : [], exact = (o) => slots.length && posOf(course, o) === mePos && F.genderOf(o.w, mePos) === F.genderOf(x.w, mePos) && F.formAs(o.w, mePos, slots);   // та же форма по таблицам (25.12.2026)
      const sib = own.map((o) => ({ ...o, form: exact(o) || adj(o) || form(it, slotOf(it, o)) }));
      if (any) return { c, ...options(c, [], shuffle(others.flatMap((i) => all(i).filter(fit).map((o) => ({ ...o, form: form(i, slotOf(i, o)) }))))) };
      return { c, ...options(c, sib.filter((o) => ['word-family', 'diminutives'].includes(g.id) || (o.form && o.form.slice(-2) === low(c.right).slice(-2))), spare(course, me, low(c.right), fit)) };
    }
    const kind = kindOf(x.w, c.right) || '', pos = me.pos, put = (o, sure) => ({ w: o.w, tr: o.tr, lvl: o.lvl, form: !any ? asKind(course, o, kind, sure) : g.id === 'british-american' ? (kind && !/s$/.test(o.w) ? inflect(o.w, kind, true) : o.w) : kind && verbal(course, o.w) ? inflect(o.w, kind) : o.w });
    if (g.id === 'situations') return { c, ...options(c, [], shuffle(others.flatMap((i) => i.ex.filter((z) => z.slot != null && whole(z) && fit(at(i, z.slot))).map((z) => ({ ...at(i, z.slot), form: whole(z).right }))))) };   // «Can I have», а не «Can I have …?»
    const there = others.filter((i) => at(i, e.slot)).map((i) => { const o = at(i, e.slot); return { ...o, lvl: o.lvl || i.lvl, pos: sort(i, o) }; });   // слова на том же месте других экранов: better — worse
    const peers = take(there, (o) => fit(o) && (!pos || (o.pos === pos && mainly(course, o.w, pos))), (o) => put(o, !pos).form, [(o) => close(o.lvl, me.lvl), () => true]), words = spare(course, me, c.right, fit);
    return { c, flag: g.id === 'british-american' && (e.slot === -1 ? 'uk' : 'us'), ...options(c, own.map((o) => put(o, true)),
      // идиома в прошедшем — и варианты сначала глагольные: spilled the beans → broke the ice
      any ? [...there.filter(fit), ...shuffle(others.flatMap(all).filter(fit))].sort((a, b) => (kind ? verbal(course, b.w) - verbal(course, a.w) : 0)).map((o) => put(o))
        : chain(...(cfg.kin ? [peers, words] : [words, peers]))) };
  },
};
// Предложения с пропуском с одного экрана подборки
export function asks(course, g, it) {
  const { part } = GAPS[g.id];
  return shuffle(it.ex).map((e) => {
    const slot = it.targets.some((o) => o.w) ? e.slot : -1;   // у идиомы одно выражение
    const x = slot == null || (part && slot < 0) ? null : at(it, slot), r = x && x.w && PART[part || 'all'](course, g, it, x, e);
    if (!r || r.opts.length < 3) return null;
    const lvl = x.lvl || it.lvl, { c, ...rest } = r;
    return { g, it, id: `${it.id}|${e.en}`, key: `${g.id}/${it.id}`, hit: { w: x.w, tr: x.tr || it.tr, lvl }, lvl, sentence: c.sentence, sub: L(e), right: c.right, say: plain(e.en), ...rest };
  }).filter(Boolean);
}
