// Первый скин — стандартный. Для нового добавь пункт в список и правила
// :root[data-skin="ключ"] в style.css. Скин общий для всех профилей браузера.
const KJSkins = (() => {
  const list = [
    { key: 'default', label: 'Стандартный', themeColor: '#f6f5f2' },
    { key: 'chamomile', label: 'Ромашка', themeColor: '#ffffff' },
  ];
  const storageKey = 'kidjournal.skin';

  function apply(key) {
    const skin = list.find(item => item.key === key) || list[0];
    document.documentElement.dataset.skin = skin.key;
    document.querySelector('meta[name="theme-color"]').content = skin.themeColor;
    return skin;
  }

  // Скрипт загружается до CSS, чтобы первый кадр уже был в выбранном скине.
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch { /* Хранилище недоступно. */ }
  apply(saved);

  function select(key) {
    const skin = apply(key);
    try {
      if (skin === list[0]) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, skin.key);
    } catch { /* Выбор действует до перезагрузки страницы. */ }
  }

  return { list, select };
})();
