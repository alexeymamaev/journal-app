// «Ромашка» отвечает за представление. Профили, поля, валидация и сохранение
// остаются общими для обоих скинов в app.js.
const Chamomile = (() => {
  const art = id => `<svg class="flower-art" aria-hidden="true"><use href="#chamomile-${id}"/></svg>`;
  const icon = id => `<svg class="flower-icon" aria-hidden="true"><use href="#chamomile-i-${id}"/></svg>`;
  const builtin = {
    sleep: 'sleep', food: 'food', stool: 'stool', mood: 'good',
    meds: 'meds', reaction: 'reaction', symptom: 'symptom',
  };

  function visual(type) {
    if (!type) return 'note';
    if (type.source === 'builtin') return builtin[type.key] || 'note';
    if (feedingFields(type) || type.icon === '🍼') return 'feed';
    if (/^прогулк[аи]$/iu.test(type.label.trim())) return 'walk';
    return 'custom';
  }

  function illustration(type) {
    const name = visual(type);
    return name === 'custom' ? escapeHtml(type.icon) : icon(name);
  }

  function element(tag, className, html) {
    const el = document.createElement(tag);
    el.className = className;
    el.innerHTML = html;
    return el;
  }

  function button(className, html, action) {
    const b = element('button', className, html);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }

  function closeIcon(btn) {
    btn.classList.add('flower-close');
    btn.setAttribute('aria-label', 'Закрыть');
    btn.innerHTML = icon('close');
  }

  function titleMarkup(title, type, subtitle) {
    return (type ? `<span class="flower-emblem">${illustration(type)}</span>` : '') +
      `<div class="sheet-title"><h2>${escapeHtml(title)}</h2>
        <div class="muted">${escapeHtml(subtitle || '')}</div></div>`;
  }

  function dialog(title, type, subtitle) {
    const box = element('dialog', 'flower-dialog', '');
    box.dataset.motif = visual(type);
    box.setAttribute('aria-label', title);
    const head = element('header', 'sheet-head', titleMarkup(title, type, subtitle));
    const close = button('', '', () => box.close());
    closeIcon(close);
    head.append(close);
    box.append(head);
    box.addEventListener('click', e => {
      if (e.target !== box) return;
      const r = box.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
    });
    box.addEventListener('close', () => box.remove(), { once: true });
    document.body.append(box);
    return box;
  }

  function menu() {
    const box = dialog('Меню');
    for (const [name, label, action] of [
      ['history', 'История', renderHistory],
      ['user', 'Профиль', openProfileSwitcher],
      ['chart', 'Статистика кормлений', () => openFeedingStats()],
      ['settings', 'Настройки', renderSettings],
    ]) {
      box.append(button('flower-menu-row', icon(name) + label + icon('next'), () => {
        box.close();
        action();
      }));
    }
    box.showModal();
  }

  function main(node) {
    const head = $('.main-head', node);
    const profile = $('[data-profile-switcher]', node);
    const burger = button('flower-burger', icon('menu'), menu);
    burger.setAttribute('aria-label', 'Меню');
    head.prepend(burger);
    $('.profile-switcher-chev', profile).innerHTML = icon('down');
    profile.insertAdjacentHTML('beforeend', `<span class="flower-avatar">${icon('user')}</span>`);
    const summary = $('[data-feeding-summary]', node);
    summary.before(element('div', 'flower-welcome',
      `<h1></h1><div><time></time>${art('branch')}</div>`));
    $('[data-history]', node).textContent = 'История';

    const composer = $('[data-composer]', node);
    const comment = $('[data-comment]', composer);
    comment.placeholder = 'Добавить заметку…';
    const label = $('.comment', composer);
    label.insertAdjacentHTML('afterbegin', icon('note'));
    label.insertAdjacentHTML('beforeend', art('branch'));
    if (!comment.value && !$('.chip', composer)) {
      composer.classList.add('flower-note');
      $('.today', node).after(composer);
    }

    const list = $('[data-today]', node);
    if (list.children.length > 3) {
      const extra = Array.from(list.children).slice(3);
      const more = button('flower-more', '', () => toggle(!extra[0].hidden));
      function toggle(hide) {
        for (const item of extra) item.hidden = hide;
        more.innerHTML = (hide ? 'Ещё ' + extra.length : 'Свернуть') + icon('down');
        more.setAttribute('aria-expanded', String(!hide));
      }
      toggle(true);
      $('.today-head h2', node).after(more);
    }

    const nav = element('nav', 'flower-nav', '');
    nav.setAttribute('aria-label', 'Разделы');
    const home = button('', icon('home') + 'Главная', () => window.scrollTo(0, 0));
    home.setAttribute('aria-current', 'page');
    const settings = $('[data-settings]', node);
    settings.innerHTML = icon('settings') + 'Настройки';
    nav.append(home, button('', icon('history') + 'История', renderHistory),
      button('', icon('user') + 'Профиль', openProfileSwitcher), settings);
    node.append(nav);
  }

  function updateDay(node, date, totals, hasFeeding) {
    const hour = date.getHours();
    $('.flower-welcome h1', node).textContent = hour < 5 ? 'Доброй ночи'
      : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
    const label = date.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
    $('.flower-welcome time', node).textContent = label[0].toUpperCase() + label.slice(1);
    for (const item of $$('.tile[data-topic]', node)) {
      const moment = totals.latest.get(item.dataset.topic);
      $('.tile-sub', item).textContent = moment ? fmtTime(moment) : '—';
    }
    if (!hasFeeding) return;
    const summary = $('[data-feeding-summary]', node);
    const { count, feedings } = totals;
    const last = feedings[count - 1];
    const detail = last ? 'Последнее в ' + fmtTime(last.moment) : 'Пока нет записей';
    const countLabel = pluralRu(count, ['раз', 'раза', 'раз']);
    const card = button('flower-hero', `
      ${art('bottle')}<span>Кормления сегодня</span>
      <strong data-feeding-count>${count} ${countLabel} · ${feedingTotalLabel(totals)}</strong>
      <span data-feeding-detail>${detail}</span>
      <span class="flower-stats">${icon('chart')}Статистика${icon('next')}</span>`, () => openFeedingStats());
    card.dataset.openStats = '';
    summary.replaceChildren(card);
    summary.hidden = false;
  }

  function tile(el, type) {
    el.dataset.topic = type.key;
    el.dataset.motif = visual(type);
    el.classList.toggle('flower-wide', type.label.length >= 9);
    $('.tile-icon', el).innerHTML = illustration(type);
    el.title = type.description || type.label;
    $('.tile-sub', el).textContent = '—';
  }

  function chip(el, type) {
    el.dataset.motif = visual(type);
    $('.chip-icon', el).innerHTML = illustration(type);
  }

  function shortSummary(type, ev) {
    const amount = feedingAmount(ev, feedingFields(type));
    if (amount?.incomplete) return feedingBreakdown(amount);
    if (amount?.total) {
      if (amount.milk && amount.formula) return `${amount.milk} + ${amount.formula} = ${amount.total} мл`;
      return `${amount.milk ? 'Молоко' : 'Смесь'} · ${amount.total} мл`;
    }
    if (!type) return '';
    if (type.key === 'food' && ev.note) return ev.note;
    return eventSummary(ev) || eventFieldLines(ev).map(([,v]) => v).join(' · ');
  }

  function eventRow(ev) {
    const type = window.TYPE_BY_KEY[ev.type];
    const label = ev.labelSnapshot || type?.label || ev.type;
    const sub = shortSummary(type, ev);
    const html = `<span class="flower-emblem">${illustration(type)}</span>
      <span class="flower-copy"><b>${escapeHtml(label)}</b>${sub ? `<small>${escapeHtml(sub)}</small>` : ''}</span>
      <time>${fmtTime(ev.moment)}</time>${icon('next')}`;
    const row = element('span', 'flower-entry', html);
    row.dataset.motif = visual(type);
    return row;
  }

  function recordCard(record, events) {
    const card = button('record-card', '', () => showRecord(record, events));
    for (const ev of events) card.append(eventRow(ev));
    if (!events.length) {
      const row = eventRow({ moment: record.sortMoment, labelSnapshot: 'Комментарий' });
      card.append(row);
    }
    if (record.comment) card.append(element('span', 'record-comment', escapeHtml(record.comment)));
    return card;
  }

  function subtitle(moment) {
    const day = dayKey(moment) === dayKey(new Date()) ? 'Сегодня' : fmtDate(moment);
    return getActiveProfile().name + ' · ' + day + ' в ' + fmtTime(moment);
  }

  async function showRecord(record, events) {
    const profile = getActiveProfile();
    if (profile?.id !== record.profileId || !Chamomile.active) return;
    const screen = document.querySelector('#app > :first-child');
    const ev = events.length === 1 ? events[0] : null;
    const type = ev && window.TYPE_BY_KEY[ev.type];
    const schema = feedingFields(type);
    const amount = ev && feedingAmount(ev, schema);
    const title = ev ? ev.labelSnapshot || type?.label || ev.type : 'Запись';
    const totals = amount?.total && !amount.incomplete
      ? await readDayActivity(record.profileId, feedingSchemas(profile), new Date(ev.moment))
      : null;
    // За время чтения сводки пользователь мог сменить экран или открыть другую запись.
    if (!screen?.isConnected || screen.inert || profile.id !== getActiveProfile()?.id || $('dialog[open]')) return;
    const box = dialog(title, type, subtitle(ev?.moment || record.sortMoment));
    if (totals) {
      const name = amount.milk && amount.formula ? 'Объём кормления' : amount.milk ? 'Объём молока' : 'Объём смеси';
      box.append(element('div', 'flower-amount', `${art('bottle')}<span>${name}</span>
        <strong>${amount.total}<small> мл</small></strong>`));
      if (amount.milk && amount.formula) box.append(element('p', 'muted', feedingBreakdown(amount)));
      if (totals.feedings.some(item => item.id === ev.id)) {
        const word = pluralRu(totals.count, ['кормление', 'кормления', 'кормлений']);
        const period = dayKey(ev.moment) === dayKey(new Date()) ? 'За сегодня' : 'За день';
        box.append(element('div', 'flower-daily', `<span>${period}</span>
          <b>${totals.count} ${word} · ${feedingTotalLabel(totals)}</b>`));
      }
    }
    for (const item of events) {
      if (!ev) {
        const row = eventRow(item);
        row.lastElementChild.remove();
        box.append(row);
      }
      const lines = eventFieldLines(item).filter(([name]) =>
        !totals || (name !== 'Молоко' && name !== 'Смесь'));
      if (lines.length) {
        const info = element('div', 'flower-fields', '');
        const pic = ev && picture(visual(type));
        if (pic) info.insertAdjacentHTML('afterbegin', art(pic));
        for (const [key, value] of lines) {
          info.append(element('div', '', `<small>${escapeHtml(key)}</small>${escapeHtml(value)}`));
        }
        box.append(info);
      }
    }
    if (record.comment) box.append(element('p', 'flower-comment', escapeHtml(record.comment)));
    box.append(button('btn-primary', icon('edit') + 'Изменить запись', () => {
      box.close();
      openRecordEdit(record.id);
    }));
    box.showModal();
  }

  function picture(name) {
    if (name === 'food') return 'porridge';
    if (name === 'sleep') return 'dream';
    if (name === 'feed') return 'bottle';
    return 'branch';
  }

  function field(el, type, f) {
    const sleep = type.key === 'sleep';
    const food = type.key === 'food';
    const label = $('.lbl', el);
    if (sleep && f.key !== 'note') label.textContent = f.key === 'phase' ? 'Фаза сна *' : 'Качество сна';
    const ta = $('textarea', el);
    if (ta) {
      if (sleep) ta.placeholder = 'Как прошёл сон?';
      if (food) ta.placeholder = 'Например, каша с бананом';
      ta.setAttribute('aria-label', label.textContent);
      const area = element('div', 'flower-text', art(food ? 'porridge' : 'branch'));
      ta.replaceWith(area);
      area.prepend(ta);
      return;
    }
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', label.textContent);
    if (food && f.key === 'kind') el.classList.add('flower-segment');
    const icons = { fell_asleep: 'sleep', woke_up: 'sun', nap: 'cloud', bad: 'bad', ok: 'ok', good: 'good' };
    if (sleep) el.classList.add('flower-choices', 'flower-' + f.key);
    const options = $$('.opt', el);
    options.forEach((btn, i) => {
      const key = f.options[i].key;
      if (sleep && icons[key]) {
        btn.textContent = key === 'ok' ? 'Нормально' : btn.textContent[0].toUpperCase() + btn.textContent.slice(1);
        btn.insertAdjacentHTML('afterbegin', icon(icons[key]));
      }
    });
    const sync = () => options.forEach(btn => btn.setAttribute('aria-pressed', String(btn.classList.contains('selected'))));
    el.addEventListener('click', sync);
    sync();
  }

  function updateTime(node, moment) {
    const meta = $('.flower-meta', node);
    if (meta) meta.textContent = subtitle(moment);
    const date = new Date(moment);
    $('[data-retro-time]', node).value = [date.getHours(), date.getMinutes()].map(v => String(v).padStart(2,'0')).join(':');
  }

  function eventSheet(node, type, moment) {
    const sheet = $('.sheet', node);
    sheet.dataset.motif = visual(type);
    const head = $('.sheet-head', node);
    const title = $('.sheet-title', node);
    const sub = $('[data-sheet-desc]', node);
    sub.classList.add('flower-meta');
    if (type.key === 'sleep') {
      node.classList.add('flower-sleep');
      head.insertAdjacentHTML('afterbegin', art('dream'));
      sub.textContent = getActiveProfile().name + (state.sheet.eventId ? ' · Изменить запись' : ' · Новая запись');
      sub.classList.remove('flower-meta');
    } else {
      head.prepend(element('span', 'flower-emblem', illustration(type)));
      sub.textContent = subtitle(moment);
      if (type.description && type.source === 'user') {
        title.append(element('div', 'flower-description', escapeHtml(type.description)));
      }
    }
    const exact = $('[data-retro-custom]', node);
    const readout = $('[data-moment]', node);
    $('span', exact).remove();
    exact.prepend(readout);
    exact.insertAdjacentHTML('afterbegin', icon('time'));
    $('.sheet-time', node).append(exact);
    const labels = {120: '−2 ч', 90: '−90 мин', 60: '−1 ч', 30: '−30 мин', 0: 'Сейчас'};
    for (const b of $$('[data-retro-min]', node)) b.textContent = labels[b.dataset.retroMin];
    $('[data-commit-continue]', node).insertAdjacentHTML('afterbegin', icon('plus'));
  }

  function showSheet(root, node) {
    // Оставляем под формой тот же экран. Инертный фон недоступен для фокуса и тапов.
    for (const prev of Array.from(root.children)) {
      if (prev.matches('.sheet-backdrop')) prev.remove();
      else prev.inert = true;
    }
    const cancel = $('[data-cancel]', node);
    closeIcon(cancel);
    $('.btn-primary', node).insertAdjacentHTML('afterbegin', icon('check'));
    const sheet = $('.sheet', node);
    sheet.setAttribute('aria-label', $('h2', sheet).textContent);
    sheet.tabIndex = -1;
    node.addEventListener('keydown', e => {
      if (e.key === 'Escape') cancel.click();
    });
    root.appendChild(node);
    sheet.focus({ preventScroll: true });
  }

  return {
    get active() { return document.documentElement.dataset.skin === 'chamomile'; },
    main, updateDay, tile, chip, recordCard, field, eventSheet, updateTime, showSheet, closeIcon, showRecord,
  };
})();
