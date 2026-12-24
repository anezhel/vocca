// Подсчитанное один раз для загруженного курса (формы глаголов, фразы, связи слов). Сменили язык или «США / Британия» —
// курс загружен заново, список слов новый, и всё считается заново само.
const store = new WeakMap();
export function memo(course, key, make) {
  let m = store.get(course.words); if (!m) store.set(course.words, m = new Map());
  if (!m.has(key)) m.set(key, make());
  return m.get(key);
}
