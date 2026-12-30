// node --test tests/feeding.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const journal = { window: { TYPE_BY_KEY: {} } };
vm.runInNewContext(readFileSync(join(__dirname, '..', 'feeding.js'), 'utf8'), journal);
const { feedingDay, feedingFields, feedingAmount, feedingSnapshot, feedingPeriod, calendarDay, localDay } = journal;

const topic = () => feedingFields({
  source: 'user', label: 'Кормление',
  fields: [
    { kind: 'single', key: 'm', label: 'Молоко, мл', options: [{ key: 'a', label: '80 мл' }] },
    { kind: 'multi', key: 'f', label: 'Смесь', options: [{ key: 'b', label: '30' }, { key: 'c', label: '20 мл' }] },
  ],
});
const item = (milk, hour = 7, minute = 0) => ({
  milk, formula: 0, moment: new Date(2026, 11, 23, hour, minute, 59).toISOString(),
});
const day = amount => feedingDay([item(amount)]);

test('Молоко и смесь дают одно кормление. Повтор одного варианта не удваивает объём', () => {
  const schema = topic();
  const value = feedingAmount({ fields: { m: 'a', f: ['b', 'c', 'b'] } }, schema);
  assert.equal(feedingDay([value]).total, 130);
  assert.equal(feedingDay([value]).count, 1);
  assert.equal(feedingAmount({ fields: {} }, schema).total, 0);
  assert.equal(feedingAmount({ type: 'food', note: '300 мл' }), null);
});

test('Снимок переживает переименование, редактирование другого поля и удаление темы', () => {
  const schema = topic();
  const fields = { m: 'a', f: ['b'] };
  const original = { fields, feeding: feedingSnapshot(schema, fields) };
  schema.milk.options[0].label = '100 мл';
  assert.equal(feedingAmount(original).total, 110);
  assert.equal(feedingSnapshot(schema, { m: 'a', f: ['c'] }, original).milkMl, 80);
  assert.equal(feedingSnapshot(schema, fields, original, new Set(['m'])).milkMl, 100);
  assert.equal(feedingAmount({ fields: { m: 'missing', f: ['b'] } }, schema).incomplete, true);
});

test('Сегодня сравнивается с прошлой неделей до той же минуты включительно', () => {
  const now = new Date(2026, 11, 30, 10, 45);
  const today = calendarDay(now);
  const data = new Map([
    [today, day(300)],
    [today - 7, feedingDay([item(80, 10, 45), item(50, 10, 46)])],
    [today - 1, day(610)], [today - 8, day(520)],
  ]);
  const week = feedingPeriod(data, today - 2, 7, now);
  assert.equal(week.rows[2].previous.total, 80);
  assert.equal(week.mean, 610);
  assert.equal(week.priorMean, 520);
  assert.equal(week.rows[0].total, null);
  assert.equal(week.rows[3].total, null);
});

test('Сравнение четвергов и разрыв среднего при пропуске или неизвестном объёме', () => {
  const now = new Date(2026, 11, 30);
  const start = calendarDay(new Date(2026, 10, 30));
  const data = new Map(Array.from({ length: 28 }, (_, i) => [start + i, day(500)]));
  data.set(start + 24, day(600));
  data.delete(start + 8);
  data.set(start + 10, feedingDay([{ ...item(30), incomplete: true }]));
  const period = feedingPeriod(data, start, 28, now);
  const thursday = period.rows[24];
  assert.equal(localDay(thursday.day).getDay(), 4);
  assert.equal(thursday.total, 600);
  assert.equal(thursday.previous.total, 500);
  assert.equal(period.priorMean, null);
  assert.equal(period.mean, (25 * 500 + 600) / 26);
  assert.equal(period.rows[7].trend, 500);
  for (let i = 8; i <= 16; i++) assert.equal(period.rows[i].trend, null);
  assert.equal(period.rows[17].trend, 500);
});

test('Календарные даты правильно переходят через Новый год и смену часового пояса', () => {
  const a = calendarDay(new Date(2027, 0, 1, 0, 0));
  assert.equal(localDay(a - 1).getFullYear(), 2026);
  assert.equal(localDay(a - 1).getDate(), 31);
  const b = calendarDay(new Date(2026, 2, 30));
  assert.equal(localDay(b - 7).getDate(), 23);
  assert.equal(localDay(b - 7).getDay(), localDay(b).getDay());
});
