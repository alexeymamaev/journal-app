'use strict';

async function openFeedingStats(saved) {
  const profile = getActiveProfile();
  const node = cloneTpl('tpl-feeding-stats');
  const find = selector => $(selector, node);
  const mobile = matchMedia('(max-width: 790px)');
  const schemas = feedingSchemas(profile);
  const weekStart = day => day - (localDay(day).getDay() + 6) % 7;
  const nowDay = calendarDay(new Date());
  const view = saved || {
    day: nowDay, start: weekStart(nowDay), span: 7, expanded: true,
    source: state.screen, sourceY: window.scrollY, y: 0, listY: 0,
  };
  state.stats = view;
  state.screen = 'stats';
  setScreen(node);
  for (const name of $$('[data-person]', node)) name.textContent = profile.name;
  for (const btn of $$('[data-switch]', node)) {
    btn.setAttribute('aria-label', profile.name + ' · Сменить профиль');
    btn.onclick = openProfileSwitcher;
  }

  const icon = name => `<svg class="ic" aria-hidden="true"><use href="#chamomile-i-${name}"/></svg>`;
  const num = n => n.toLocaleString('ru-RU').replaceAll('\u00a0', '\u202f');
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n));
  const countText = n => n + ' ' + pluralRu(n, ['кормление', 'кормления', 'кормлений']);
  const dateNum = day => localDay(day).getDate();
  const month = day => localDay(day).toLocaleDateString('ru-RU', { month: 'short' }).replace(/\.$/, '');
  const short = day => dateNum(day) + ' ' + month(day);
  const full = day => localDay(day).toLocaleDateString('ru-RU', { month: 'long', day: 'numeric' });
  const weekday = day => ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'][day - weekStart(day)];
  const amountText = row => row.total == null ? '—' : (row.incomplete ? '≥ ' : '') + num(row.total) + ' мл';
  const list = find('#days');
  const dialog = find('dialog');
  const dateInput = find('input[type=date]');
  const end = () => view.start + view.span - 1;
  let period, now, revision = 0, timer;

  function range(a, b, heading = false) {
    const first = localDay(a), last = localDay(b);
    const sameMonth = first.getMonth() === last.getMonth();
    const year = first.getFullYear();
    const nextYear = last.getFullYear();
    if (heading && year !== nextYear) return `${short(a)} ${year} – ${short(b)} ${nextYear}`;
    const suffix = heading && year !== now.getFullYear() ? ' ' + year : '';
    if (a === b) return (heading ? full(b) : short(b)) + suffix;
    if (sameMonth) return dateNum(a) + '–' + (heading ? full(b) : short(b)) + suffix;
    return short(a) + ' – ' + short(b) + suffix;
  }

  function renderMean() {
    const { mean, priorMean } = period;
    const diff = find('#mean-diff');
    find('#mean-value').innerHTML = mean == null ? '—' : num(Math.round(mean)) + ' <small>мл</small>';
    diff.textContent = '';
    let sub = mean == null ? 'Нет завершённых дней с данными' : 'Нет данных для сравнения';
    if (priorMean != null) {
      const delta = Math.round(mean - priorMean);
      diff.textContent = signed(delta) + ' мл';
      diff.classList.toggle('down', delta < 0);
      sub = (view.span === 7 ? 'Неделей ранее' : '4 недели назад') + ' · ' + num(Math.round(priorMean)) + ' мл';
    }
    find('#mean-prev').textContent = sub;
  }

  function renderPlot() {
    const { rows, today } = period;
    const long = view.span === 28;
    const max = Math.max(300, ...rows.filter(x => x.day <= today)
      .flatMap(x => [x.total, long ? x.trend : x.previous.total]));
    const step = Math.ceil(max / 200) * 50, cap = step * 4;
    const plot = find('#plot');
    find('#key').innerHTML = long
      ? '<span><i class="dot"></i>За день</span><span><i class="dot line"></i>Среднее за 7 дней</span>'
      : `<span><i class="dot"></i>${range(view.start, end())}</span>
         <span><i class="dot was"></i>${range(view.start - 7, end() - 7)}</span>`;
    const ticks = [0, 1, 2, 3, 4].map(i =>
      `<div class="tick" style="bottom:${i * 25}%"><small>${i * step}</small></div>`);
    plot.innerHTML = `<div class="scale" aria-hidden="true">${ticks.join('')}</div>`;
    const bars = document.createElement('div');
    bars.className = long ? 'bars long' : 'bars';
    const bar = (item, cls) => {
      const partial = item.incomplete || item.day === today;
      return `<i class="col ${cls}${item.total == null ? ' empty' : partial ? ' partial' : ''}"
                 style="height:${(item.total || 0) * 100 / cap}%"></i>`;
    };
    let path = '';
    rows.forEach((row, i) => {
      const { day, previous, trend } = row;
      const button = document.createElement('button');
      button.className = 'bar-group';
      button.dataset.day = day;
      button.disabled = day > today;
      let title = weekday(day) + ', ' + full(day) + ' · ' + (button.disabled ? 'Впереди'
        : row.incomplete ? 'Неполные данные' : row.count ? amountText(row) : 'Нет записей');
      if (!long && !button.disabled && previous.total) title += ' · Неделей ранее ' + amountText(previous);
      if (trend != null) {
        title += ' · Среднее за 7 дней ' + Math.round(trend) + ' мл';
        const cmd = rows[i - 1]?.trend != null ? 'L' : 'M';
        path += `${cmd}${(i + 0.5) * 10} ${100 - trend * 100 / cap} `;
      }
      button.title = title;
      button.setAttribute('aria-label', title);
      const label = long ? (i % 7 === 3 ? dateNum(day - 3) + '–' + dateNum(day + 3) : '')
        : WEEKDAY_RU[localDay(day).getDay()];
      const columns = button.disabled ? '' : (long ? '' : bar(previous, 'prior')) + bar(row, '');
      button.innerHTML = columns + `<span class="tag">${label}</span>`;
      button.onclick = () => selectDay(day, 'plot');
      bars.append(button);
    });
    plot.append(bars);
    if (path) {
      plot.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 280 100" preserveAspectRatio="none" class="trendline" aria-hidden="true">
        <path d="${path}" fill="none" stroke="#826bbc" stroke-linecap="round" stroke-linejoin="round"
          stroke-width="2.35" vector-effect="non-scaling-stroke"/></svg>`);
    }
    const trend = find('#trend-note');
    const from = rows[6].trend, to = rows.at(-1).trend;
    trend.hidden = !long || from == null || to == null;
    if (!trend.hidden) trend.innerHTML = `<span>Среднее за день<br>в 1-ю и 4-ю недели</span>
      <b>${num(Math.round(from))} → ${num(Math.round(to))} мл</b>`;
    const notes = [];
    if (end() >= today) notes.push('Сегодня до ' + fmtTime(now) + ' · в среднее не входит.');
    if (rows.some(x => x.day < today && !x.count)) notes.push('Дни без записей не считаются нулями.');
    if (rows.some(x => x.incomplete)) notes.push('Дни с неизвестным объёмом исключены из сравнений.');
    if (long && !path) notes.push('Для линии среднего нужны 7 дней с записями подряд.');
    find('#plot-help').textContent = notes.join(' ');
    find('#plot-help').hidden = !notes.length;
  }

  function renderCompare() {
    const day = view.day;
    const row = period.rows[day - view.start], prev = row.previous;
    const max = Math.max(row.total, prev.total, 1);
    const rail = (d, item, cls) => `<div class="comparerow ${cls}">
      <span class="d">${short(d)}</span><span class="rail"><i style="width:${item.total * 100 / max}%"></i></span>
      <strong>${amountText(item)}</strong></div>`;
    let diff = '';
    const notes = [];
    if (day === period.today) notes.push('Оба дня до ' + fmtTime(now) + '.');
    if (row.incomplete || prev.incomplete) notes.push('Часть объёмов неизвестна.');
    else if (!row.total) notes.push('За этот день нет записей.');
    else if (!prev.total) notes.push('Неделей раньше нет записей.');
    else {
      const delta = row.total - prev.total;
      const text = delta ? `${signed(delta)} мл · ${signed(Math.round(delta * 100 / prev.total))}%` : 'Без изменений';
      diff = `<span class="difference${delta < 0 ? ' down' : ''}">${text}</span>`;
    }
    find('#compare').innerHTML = `<div class="compare-head"><strong>${weekday(day)}</strong>${diff}</div>
      ${rail(day, row, '')}${rail(day - 7, prev, 'old')}
      ${notes.length ? '<p class="compare-sub">' + notes.join(' ') + '</p>' : ''}
      <button class="goto-day"><span>${row.count ? countText(row.count) : 'Нет записей'}</span>
      <span>Подробнее ${icon('next')}</span></button>`;
    find('.goto-day').onclick = () => selectDay(day, 'detail');
  }

  async function openEntry(item) {
    const record = await db.records.get(item.recordId);
    if (!node.isConnected || node.inert) return;
    if (record?.profileId !== profile.id || record.status !== 'saved') return refresh();
    view.y = window.scrollY;
    view.listY = list.scrollTop;
    if (!Chamomile.active) return openRecordEdit(record.id);
    const ev = await db.events.get(item.id);
    if (!ev || ev.recordId !== record.id) return refresh();
    await Chamomile.showRecord(record, [ev]);
  }

  function details(row) {
    const area = document.createElement('div');
    area.className = 'day-body';
    if (!row.count) {
      area.innerHTML = '<p>Кормлений за этот день в журнале нет.</p>';
      return area;
    }
    if (row.incomplete) area.innerHTML = '<p>Для части кормлений объём не определён.</p>';
    if (row.total) {
      area.insertAdjacentHTML('beforeend', `<div class="split-legend">
        <span><i class="dot milk"></i>Молоко ${num(row.milk)} мл</span>
        <span><i class="dot formula"></i>Смесь ${num(row.formula)} мл</span></div>
        <div class="split"><i style="width:${100 * row.milk / row.total}%"></i></div>`);
    }
    for (const item of row.feedings) {
      const entry = document.createElement('button');
      entry.className = 'event-piece';
      const time = fmtTime(item.moment);
      const mixed = item.milk && item.formula;
      const label = (key, name) => item[key]
        ? `<span><i class="dot ${key}"></i>${mixed ? item[key] : name}</span>` : '';
      const mix = label('milk', 'Молоко') + (mixed ? ' + ' : '') + label('formula', 'Смесь');
      entry.setAttribute('aria-label', time + ', ' + feedingBreakdown(item));
      entry.innerHTML = `<time>${time}</time><span class="mix">${mix || 'Объём не определён'}</span>
        <b>${amountText(item)}</b>${icon('next')}`;
      entry.onclick = () => openEntry(item);
      area.append(entry);
    }
    const back = document.createElement('button');
    back.className = 'day-footer';
    back.textContent = 'Сравнение с прошлой неделей ↑';
    back.onclick = () => find('#compare').scrollIntoView({ block: 'center' });
    area.append(back);
    return area;
  }

  function renderDays() {
    const rows = period.rows.filter(x => x.day <= period.today);
    const sum = subset => feedingDay(subset.flatMap(x => x.feedings));
    const total = sum(rows);
    find('#week-total').textContent = total.count ? amountText(total) + ' · ' + countText(total.count) : 'Нет записей';
    list.replaceChildren();
    find('#byday').classList.toggle('long', view.span === 28);
    rows.forEach((row, i) => {
      const { day, count } = row;
      if (view.span === 28 && i % 7 === 0) {
        const days = rows.slice(i, i + 7);
        const label = document.createElement('div');
        label.className = 'week-heading';
        label.innerHTML = `<span>${range(day, days.at(-1).day, true)}</span><span>${amountText(sum(days))}</span>`;
        list.append(label);
      }
      const article = document.createElement('article');
      article.dataset.date = day;
      article.className = 'day' + (count ? '' : ' has-no-data');
      const btn = document.createElement('button');
      btn.className = 'day-top';
      const status = count ? countText(count) : 'Нет записей';
      btn.setAttribute('aria-label', `${weekday(day)}, ${full(day)}, ${status}, ${amountText(row)}`);
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = `<span class="date"><small>${month(day)}</small><b>${dateNum(day)}</b></span>
        <span class="day-text"><b>${day === period.today ? 'Сегодня' : weekday(day)}</b>
        <small>${status}${row.incomplete ? ' · неполные данные' : ''}</small></span>
        <span class="day-total">${amountText(row)}</span>${icon('down')}`;
      btn.onclick = () => selectDay(day, 'row');
      article.append(btn);
      list.append(article);
    });
  }

  function selectDay(day, source) {
    const article = find(`[data-date="${day}"]`);
    if (!article || node.ariaBusy === 'true') return;
    const rect = () => article.getBoundingClientRect();
    const before = rect().top;
    if (source !== 'render') {
      view.expanded = source === 'row' && view.day === day ? !view.expanded : true;
      view.day = day;
    }
    for (const bar of $$('.bar-group', node)) {
      const selected = Number(bar.dataset.day) === day;
      bar.classList.toggle('selected', selected);
      bar.setAttribute('aria-pressed', String(selected));
    }
    const current = find('.day.is-open');
    if (current) {
      current.classList.remove('is-open');
      $('.day-top', current).setAttribute('aria-expanded', 'false');
      $('.day-body', current).remove();
    }
    renderCompare();
    const button = $('.day-top', article);
    if (view.expanded) {
      article.classList.add('is-open');
      button.setAttribute('aria-expanded', 'true');
      article.append(details(period.rows[day - view.start]));
    }
    if (source === 'detail') button.focus({ preventScroll: true });
    if (!mobile.matches) {
      const frame = list.getBoundingClientRect();
      const offset = view.span === 28 ? 35 : 0;
      if (rect().top < frame.top + offset || rect().bottom > frame.bottom) {
        list.scrollTop += rect().top - frame.top - offset;
      }
    } else if (source === 'row' || source === 'detail') {
      if (source === 'row') window.scrollBy(0, rect().top - before);
      if (source === 'detail' || (view.expanded && (rect().top < 75 || rect().bottom > innerHeight))) {
        article.scrollIntoView({ block: 'start' });
      }
    } else if (source === 'plot') {
      find('#compare').scrollIntoView({ block: 'nearest' });
    }
  }

  async function refresh(restore = false) {
    const token = ++revision;
    clearTimeout(timer);
    const time = new Date();
    const today = calendarDay(time);
    if (period && view.day === period.today && today !== period.today) {
      view.day = today;
      view.start = weekStart(today) - view.span + 7;
    }
    view.day = Math.min(view.day, today);
    view.start = Math.min(view.start, weekStart(today) - view.span + 7);
    node.setAttribute('aria-busy', 'true');
    try {
      const { days } = await readActivity(profile.id, schemas, view.start - view.span, Math.min(end(), today) + 1);
      if (token !== revision || !node.isConnected || node.inert) return;
      const scroll = list.scrollTop;
      const keepPosition = period && period.rows[0].day === view.start && period.rows.length === view.span;
      now = time;
      period = feedingPeriod(days, view.start, view.span, time);
      const title = range(view.start, end(), true);
      find('#dates').innerHTML = title + icon('down');
      find('#dates').setAttribute('aria-label', title + ' · выбрать дату');
      find('#later').disabled = end() >= today;
      for (const btn of $$('[data-span]', node)) btn.setAttribute('aria-pressed', String(+btn.dataset.span === view.span));
      const empty = find('.stats-empty');
      empty.hidden = schemas.size > 0 || period.rows.some(row => row.count || row.previous.count);
      empty.textContent = 'Чтобы вести учёт, добавьте в профиль тему «Кормление» с вариантами объёма для полей «Молоко» и «Смесь».';
      renderMean();
      renderPlot();
      renderDays();
      node.removeAttribute('aria-busy');
      selectDay(view.day, 'render');
      if (restore) {
        list.scrollTop = view.listY;
        window.scrollTo(0, view.y);
      } else if (keepPosition) {
        list.scrollTop = scroll;
      }
      const next = new Date(time);
      if (end() >= today) next.setMinutes(next.getMinutes() + 1, 0, 0);
      else next.setHours(24, 0, 0, 0);
      timer = setTimeout(resume, Math.max(0, next - Date.now()));
    } finally {
      if (token === revision) node.removeAttribute('aria-busy');
    }
  }

  function jump(day) {
    view.day = day;
    view.start = weekStart(day) - view.span + 7;
    view.expanded = true;
    return refresh();
  }

  function move(direction) {
    const today = calendarDay(new Date());
    const offset = view.day - view.start;
    const latest = weekStart(today) - view.span + 7;
    const start = Math.min(latest, view.start + direction * view.span);
    if (start === view.start) return;
    view.start = start;
    view.day = Math.min(today, start + offset);
    view.expanded = true;
    return refresh();
  }

  async function leave() {
    state.stats = null;
    if (view.source === 'history') await renderHistory();
    else await renderMain();
    window.scrollTo(0, view.sourceY);
  }

  function popup(calendar) {
    find('#stats-dialog-title').textContent = calendar ? 'Выбрать день' : 'Как считаем';
    find('form').hidden = !calendar;
    find('.stats-info').hidden = calendar;
    dateInput.max = dayKey(new Date());
    dateInput.value = dayKey(localDay(view.day));
    dialog.showModal();
  }

  find('.dismiss').onclick = () => dialog.close();
  find('form').onsubmit = event => {
    event.preventDefault();
    const day = calendarDay(dateInput.value + 'T12:00:00');
    if (!Number.isFinite(day) || day > calendarDay(new Date())) return;
    dialog.close();
    jump(day);
  };
  find('#stats-back').onclick = leave;
  find('#earlier').onclick = () => move(-1);
  find('#later').onclick = () => move(1);
  find('#today').onclick = () => jump(calendarDay(new Date()));
  find('#dates').onclick = () => popup(true);
  find('[data-about]').onclick = () => popup(false);
  find('#plot-return').onclick = () => window.scrollTo(0, 0);
  for (const btn of $$('[data-span]', node)) {
    btn.onclick = () => {
      if (view.span === +btn.dataset.span) return;
      view.span = +btn.dataset.span;
      return jump(view.day);
    };
  }

  let origin = null;
  const swipe = find('#swipe');
  swipe.addEventListener('touchstart', e => {
    origin = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  swipe.addEventListener('touchend', e => {
    if (!origin) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    origin = null;
    if (Math.abs(dx) > 53 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
  }, { passive: true });
  swipe.addEventListener('touchcancel', () => { origin = null; });
  function onKey(e) {
    if ($('dialog[open], .profile-switcher-sheet') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      move(e.key === 'ArrowLeft' ? -1 : 1);
    } else if (e.key === 'Escape') leave();
  }
  function resume() {
    if (!document.hidden) refresh().catch(showError);
  }
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pageshow', resume);
  stopScreenUpdates = () => {
    revision++;
    clearTimeout(timer);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', resume);
    window.removeEventListener('pageshow', resume);
  };
  find('h1').focus({ preventScroll: true });
  window.scrollTo(0, 0);
  await refresh(!!saved);
}
