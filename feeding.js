'use strict';

// Локальный календарный день как порядковый номер. Прибавление семи дней
// сохраняет день недели и при переходах между летним и зимним временем.
function calendarDay(value) {
  const d = new Date(value);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}

function localDay(day) {
  const d = new Date(day * 86400000);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12);
}

function feedingLabel(label) {
  return /^(?:🍼\uFE0F?\s*)?кормление(?:\s*🍼\uFE0F?)?$/iu.test((label || '').trim());
}

function feedingFields(type) {
  if (type?.source !== 'user' || !feedingLabel(type.label)) return null;
  const choices = type.fields.filter(f => f.kind === 'single' || f.kind === 'multi');
  const milk = choices.filter(f => /^молоко(?:\s*,\s*мл)?$/iu.test(f.label.trim()));
  const formula = choices.filter(f => /^смесь(?:\s*,\s*мл)?$/iu.test(f.label.trim()));
  return milk.length === 1 && formula.length === 1 ? { milk: milk[0], formula: formula[0] } : null;
}

function feedingSchemas(profile) {
  // Скрытие плитки не должно менять историю.
  const schemas = new Map();
  for (const type of window.USER_TYPES) {
    if (type.profileId !== profile.id) continue;
    const fields = feedingFields(window.TYPE_BY_KEY[type.key]);
    if (fields) schemas.set(type.key, fields);
  }
  return schemas;
}

function feedingOptions(field, fields) {
  const value = fields?.[field.key];
  const list = Array.isArray(value) ? value : [value];
  return [...new Set(list.filter(v => v != null && v !== ''))].sort();
}

// Новые наблюдения запоминают объёмы, даже если позже подписи вариантов
// изменятся. При редактировании пересчитывается только изменённый компонент.
function feedingSnapshot(schema, fields, original, changed) {
  const saved = original?.feeding;
  if (!schema) return saved;
  const snapshot = {};
  for (const name of ['milk', 'formula']) {
    const field = schema[name];
    const selected = feedingOptions(field, fields);
    const key = name + 'Ml';
    const unknown = name + 'Unknown';
    if (saved && !changed?.has(field.key) && JSON.stringify(selected) === JSON.stringify(feedingOptions(field, original.fields))) {
      snapshot[key] = saved[key];
      if (saved[unknown]) snapshot[unknown] = true;
      continue;
    }
    snapshot[key] = 0;
    for (const value of selected) {
      const option = field.options.find(o => o.key === value);
      const match = /^(\d+)(?:\s*мл)?$/iu.exec(String(option?.label ?? value).trim());
      if (match && Number.isSafeInteger(Number(match[1]))) snapshot[key] += Number(match[1]);
      else snapshot[unknown] = true;
    }
  }
  return snapshot;
}

function feedingAmount(event, schema) {
  const value = event.feeding || feedingSnapshot(schema, event.fields);
  if (!value) {
    if (feedingLabel(event.labelSnapshot) && !window.TYPE_BY_KEY[event.type]) {
      return { milk: 0, formula: 0, total: 0, incomplete: true };
    }
    return null;
  }
  const { milkMl: milk, formulaMl: formula } = value;
  const valid = n => Number.isSafeInteger(n) && n >= 0;
  if (!valid(milk) || !valid(formula)) return { milk: 0, formula: 0, total: 0, incomplete: true };
  return { milk, formula, total: milk + formula, incomplete: !!(value.milkUnknown || value.formulaUnknown) };
}

// До замены или удаления схемы расшифровываем только её старые события.
// Изменение темы и сохранение объёмов выполняются одной транзакцией.
async function writeUserType(key, replacement) {
  await db.transaction('rw', db.userTypes, db.events, async () => {
    const previous = await db.userTypes.get(key);
    const schema = previous && feedingFields({ ...previous, source: 'user' });
    if (schema) {
      await db.events.where('type').equals(key).filter(ev => !ev.feeding).modify(ev => {
        ev.feeding = feedingSnapshot(schema, ev.fields);
      });
    }
    if (replacement) await db.userTypes.put(replacement);
    else await db.userTypes.delete(key);
  });
}

function feedingTotalLabel(day) {
  if (day.incomplete && !day.total) return 'Объём не определён';
  return (day.incomplete ? '≥ ' : '') + (day.total || 0) + ' мл';
}

function feedingBreakdown({ milk, formula, incomplete }) {
  if (incomplete && !milk && !formula) return 'Объём не определён';
  return `Молоко ${milk} мл · Смесь ${formula} мл` + (incomplete ? ' · Неполные данные' : '');
}

function feedingDay(events = []) {
  const result = { count: events.length, milk: 0, formula: 0, total: null, incomplete: false, feedings: events };
  for (const item of events) {
    result.milk += item.milk;
    result.formula += item.formula;
    if (item.incomplete) result.incomplete = true;
  }
  result.total = (result.milk + result.formula) || null;
  return result;
}

// Один диапазон индекса moment и одно чтение родительских записей. События
// одной записи могут приходиться на разные дни. Правая граница исключается.
async function readActivity(profileId, schemas, start, end, includeTiles = false) {
  const from = startOfDayIso(localDay(start));
  const until = startOfDayIso(localDay(end));
  return db.transaction('r', db.events, db.records, async () => {
    const events = await db.events.where('moment').between(from, until)
      .filter(e => includeTiles || schemas.has(e.type) || e.feeding || feedingLabel(e.labelSnapshot)).toArray();
    const records = await db.records.bulkGet([...new Set(events.map(e => e.recordId))]);
    const saved = new Set(records.filter(r => r?.profileId === profileId && r.status === 'saved').map(r => r.id));
    const latest = new Map();
    const groups = new Map();
    for (const event of events) {
      if (!saved.has(event.recordId)) continue;
      if (includeTiles) latest.set(event.type, event.moment);
      const amount = feedingAmount(event, schemas.get(event.type));
      if (!amount?.total && !amount?.incomplete) continue;
      const day = calendarDay(event.moment);
      if (!groups.has(day)) groups.set(day, []);
      groups.get(day).push({ ...amount, id: event.id, recordId: event.recordId, moment: event.moment });
    }
    const days = new Map();
    for (let d = start; d < end; d++) days.set(d, feedingDay(groups.get(d)));
    return { days, latest };
  });
}

async function readDayActivity(profileId, schemas, date, includeTiles = false) {
  const day = calendarDay(date);
  const { days, latest } = await readActivity(profileId, schemas, day, day + 1, includeTiles);
  const now = new Date();
  const all = days.get(day);
  const visible = day === calendarDay(now) ? feedingThroughMinute(all, now) : all;
  const upcoming = all.feedings[visible.count]?.moment;
  return { ...visible, latest, upcoming };
}

function feedingThroughMinute(row, now) {
  const cutoff = now.getHours() * 60 + now.getMinutes();
  return feedingDay(row.feedings.filter(item => {
    const time = new Date(item.moment);
    return time.getHours() * 60 + time.getMinutes() <= cutoff;
  }));
}

// Сравнение и график используют одни и те же значения. Пропуск или
// неизвестный объём не превращается в ноль при подсчёте среднего.
function feedingPeriod(days, start, span, now) {
  const today = calendarDay(now);
  const get = d => days.get(d) || feedingDay();
  const usable = row => !row.incomplete && row.total != null;
  const average = rows => rows.length && rows.every(usable)
    ? rows.reduce((n, row) => n + row.total, 0) / rows.length : null;
  const rows = Array.from({ length: span }, (_, i) => {
    const day = start + i;
    const atTime = d => day === today ? feedingThroughMinute(get(d), now) : get(d);
    const current = day > today ? feedingDay() : atTime(day);
    const previous = atTime(day - 7);
    const trend = span === 28 && day < today
      ? average(Array.from({ length: 7 }, (_, j) => get(day - j))) : null;
    return { ...current, day, previous, trend };
  });
  const completed = rows.filter(row => row.day < today && usable(row));
  return {
    today, rows, mean: average(completed),
    priorMean: average(completed.map(row => get(row.day - span))),
  };
}
