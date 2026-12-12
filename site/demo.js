(function () {
  'use strict';
  const demo = document.querySelector('#demo');
  const board = demo.closest('.board');
  const viewport = demo.querySelector('.viewport');
  const stage = demo.querySelector('.stage');
  const narrow = matchMedia('(max-width: 760px)');
  const places = demo.querySelector('.places');
  const collection = demo.querySelector('.collection');
  const search = demo.querySelector('input[type="search"]');
  const filterButtons = demo.querySelectorAll('.filters button');
  const tour = demo.querySelector('.tour');
  const heart = demo.querySelector('.scenery .save');
  const layout = demo.querySelector('#switch-layout');
  const zoomValue = demo.querySelector('[data-zoom="actual"]');
  const t = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  const initialSaved = ['manarola', 'fuji', 'siusi', 'amalfi'];
  const destinations = {
    braies: {
      type: 'mountains', score: '4.9',
      zh: { name: '布莱埃斯湖', location: '意大利 · 多洛米蒂', text: '清晨沿着湖边的松林散步，或租一艘小木船，划进多洛米蒂群山的倒影里。' },
      en: { name: 'Lake Braies', location: 'Dolomites, Italy', text: 'Walk the pine-lined shore at dawn, or row a wooden boat across the reflections of the Dolomites.' }
    },
    fuji: {
      type: 'mountains', score: '4.9',
      zh: { name: '富士山', location: '日本 · 山梨县', text: '沿石阶登上新仓山，透过树梢，眺望朱红色的五重塔和远处积雪的山顶。' },
      en: { name: 'Mount Fuji', location: 'Yamanashi, Japan', text: 'Climb the stone steps of Mount Arakura for a view of the red pagoda and the snowy peak beyond.' }
    },
    manarola: {
      type: 'towns', score: '4.8',
      zh: { name: '五渔村', location: '意大利 · 利古里亚', text: '穿过依山而建的彩色小屋，走到马纳罗拉的海岸步道，等落日照亮整个小镇。' },
      en: { name: 'Cinque Terre', location: 'Liguria, Italy', text: 'Wander past colorful hillside homes to the coast path in Manarola and watch the town glow at sunset.' }
    },
    siusi: {
      type: 'mountains', score: '4.8',
      zh: { name: '休斯高原', location: '意大利 · 南蒂罗尔', text: '穿过开满野花的草甸，在木屋前歇一会儿，看看风把云影推过山坡。' },
      en: { name: 'Alpe di Siusi', location: 'South Tyrol, Italy', text: 'Cross a meadow of wildflowers, then rest by a wooden cabin as clouds cast shadows over the hills.' }
    },
    amalfi: {
      type: 'coast', score: '4.7',
      zh: { name: '阿马尔菲', location: '意大利 · 坎帕尼亚', text: '从山腰的柠檬园出发，穿过蜿蜒的小巷，到码头看一艘艘帆船驶出海湾。' },
      en: { name: 'Amalfi', location: 'Campania, Italy', text: 'Follow winding lanes from the lemon groves down to the harbor and watch sailboats leave the bay.' }
    }
  };
  const pageIcons = { discover: 'compass', detail: 'pin', saved: 'heart' };
  const state = {
    page: 'discover', selected: 'braies', saved: new Set(initialSaved),
    tag: 'all', list: false, x: 0, y: 0, zoom: 1
  };
  let flows;
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const status = `<div class="status" aria-hidden="true">9:41
    <svg viewBox="0 0 56 12" fill="currentColor">
      <rect x="0" y="7" width="2.8" height="4" rx=".7"/><rect x="4" y="5" width="2.8" height="6" rx=".7"/><rect x="8" y="3" width="2.8" height="8" rx=".7"/><rect x="12" y="1" width="2.8" height="10" rx=".7"/>
      <path d="m18 4 1.6 1.6a8 8 0 0 1 11 0l1.6-1.6A10.2 10.2 0 0 0 18 4Zm2.5 2.6L22 8.1a4.4 4.4 0 0 1 6.2 0l1.5-1.5a6.6 6.6 0 0 0-9.2 0ZM23 9l2.1 2.3L27.2 9A3 3 0 0 0 23 9Z"/>
      <rect x="36" y="1.5" width="17.5" height="9" rx="2.5" stroke="currentColor" opacity=".65" fill="none"/>
      <rect x="37.6" y="3" width="14.3" height="6" rx="1"/><path d="M55 4v4q2-2 0-4"/>
    </svg></div>`;

  for (const node of demo.querySelectorAll('.phone')) node.insertAdjacentHTML('afterbegin', status);
  function renderNavigation() {
    const tabs = demo.querySelectorAll('.screen-switch button');
    for (const nav of demo.querySelectorAll('.app-nav')) {
      const active = nav.closest('.phone').dataset.screenId;
      nav.innerHTML = Array.from(tabs, tab => {
        const id = tab.dataset.nav;
        return `<button type="button" data-nav="${id}" aria-pressed="${active === id}">${icon(pageIcons[id])}${tab.textContent}</button>`;
      }).join('');
    }
  }

  // Only fixed catalogue data is used in templates. Search input is a local filter.
  function card(id, discovery = false) {
    const place = t(destinations[id].zh, destinations[id].en);
    const saved = state.saved.has(id);
    const image = id === 'braies' && discovery ? 'alpine' : id;
    return `<div class="place-card">
      <button type="button" data-open="${id}" title="${t(`查看${place.name}详情`, `View details for ${place.name}`)}">
        <img src="site/images/${image}.webp" alt="">
        <span class="place-label"><strong>${place.name}</strong><small>${icon('pin')}${place.location}</small></span>
      </button>
      <button type="button" class="round save" data-save="${id}" aria-label="${saved ? t('取消收藏', 'Unsave ') : t('收藏', 'Save ')}${place.name}" aria-pressed="${saved}">${icon('heart')}</button>
    </div>`;
  }

  function linkSelection() {
    const selected = places.querySelector(`[data-open="${state.selected}"]`) || places.querySelector('[data-open]');
    places.querySelector('[data-proto-el]')?.removeAttribute('data-proto-el');
    selected?.setAttribute('data-proto-el', 'place');
    flows?.refresh();
  }

  function renderPlaces() {
    const query = search.value.trim().toLowerCase();
    const matches = Object.keys(destinations).filter(id => {
      const { type, zh, en } = destinations[id];
      return (state.tag === 'all' || type === state.tag) &&
        [zh, en].some(place => (place.name + ' ' + place.location).toLowerCase().includes(query));
    });
    places.innerHTML = matches.map(id => card(id, true)).join('') ||
      `<div class="empty">${t('没有找到目的地', 'No destinations found')}<button type="button" data-clear>${t('查看全部', 'Show all')}</button></div>`;
    filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === state.tag)));
    linkSelection();
  }

  function renderDetail() {
    const id = state.selected;
    const place = t(destinations[id].zh, destinations[id].en);
    const saved = state.saved.has(id);
    const photo = demo.querySelector('#landscape');
    photo.src = `site/images/${id}.webp`;
    photo.alt = place.name;
    heart.dataset.save = id;
    heart.setAttribute('aria-pressed', String(saved));
    heart.setAttribute('aria-label', saved ? t('取消收藏此目的地', 'Unsave this destination') : t('收藏此目的地', 'Save this destination'));
    demo.querySelector('.detail-info').innerHTML = `
      <div class="place-title"><strong>${place.name}</strong><span>${icon('star')}${destinations[id].score}</span></div>
      <small>${icon('pin')}${place.location}</small>
      <p>${place.text}</p>
      <button type="button" class="detail-action" data-save="${id}" aria-pressed="${saved}">${icon(saved ? 'check' : 'heart')}${saved ? t('已收藏', 'Saved') : t('加入收藏', 'Save destination')}</button>`;
  }

  function renderCollection() {
    const count = state.saved.size;
    demo.querySelector('.save-count').textContent = t(`${count} 个目的地`, `${count} destination${count === 1 ? '' : 's'}`);
    collection.classList.toggle('is-list', state.list);
    layout.setAttribute('aria-label', state.list ? t('切换到网格布局', 'Switch to grid view') : t('切换到列表布局', 'Switch to list view'));
    layout.innerHTML = icon(state.list ? 'grid' : 'list');
    // New saves appear at the beginning of the collection.
    collection.innerHTML = Array.from(state.saved, id => card(id)).join('') ||
      `<div class="empty">${icon('heart')}${t('还没有收藏', 'Nothing saved yet')}<button type="button" data-nav="discover">${t('去探索', 'Explore places')}</button></div>`;
  }

  function render() {
    renderDetail();
    renderCollection();
    renderPlaces();
  }

  function highlight(element) {
    if (!element || element.closest('[hidden]') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    element.animate([
      { boxShadow: '0 0 0 0 #7855fa00' },
      { boxShadow: '0 0 0 4px #7855faac', offset: .2 },
      { boxShadow: '0 0 0 6px #7855fa00' }
    ], { duration: 1050, easing: 'ease-out' });
  }

  function setPage(page, pulse = true) {
    state.page = page;
    const play = demo.dataset.view === 'play';
    for (const frame of demo.querySelectorAll('[data-frame]')) {
      const active = frame.dataset.frame === page;
      frame.hidden = play && !active;
      if (!play && active && pulse) highlight(frame.querySelector('.phone'));
    }
    for (const button of demo.querySelectorAll('.screen-switch button')) {
      button.setAttribute('aria-pressed', String(button.dataset.nav === page));
    }
    updateTour();
  }

  let tourMessage;
  function instruct(zh, en) {
    tourMessage = [zh, en];
    demo.querySelector('#tour-text').textContent = t(zh, en);
  }

  function updateTour() {
    if (tour.hidden) return;
    if (state.page === 'detail') {
      const place = destinations[state.selected];
      if (state.saved.has(state.selected)) instruct('点红色爱心，试试取消收藏', 'Tap the red heart to unsave.');
      else instruct(`点爱心，把${place.zh.name}加入收藏`, `Tap the heart to save ${place.en.name}.`);
    } else if (state.page === 'saved') {
      if (state.saved.size) instruct('收藏已同步，点卡片可回到详情', 'Saved places are in sync. Tap one for details.');
      else instruct('点「去探索」重新添加收藏', 'Tap “Explore places” to save more.');
    } else if (places.querySelector('[data-open]')) {
      instruct('点开一张目的地卡片，看看详情', 'Tap a place to see the details.');
    } else {
      instruct('换个关键词，或点「查看全部」', 'Try another search or tap “Show all”.');
    }
  }

  function resetSearch() {
    state.tag = 'all';
    search.value = '';
    places.scrollTop = 0;
    renderPlaces();
  }

  search.addEventListener('input', () => {
    stage.classList.add('interacted');
    places.scrollTop = 0;
    renderPlaces();
    setPage('discover', false);
  });
  filterButtons.forEach(button => button.addEventListener('click', () => {
    state.tag = button.dataset.filter;
    places.scrollTop = 0;
    renderPlaces();
    setPage('discover', false);
  }));
  layout.addEventListener('click', () => {
    state.list = !state.list;
    renderCollection();
    setPage('saved', false);
  });
  stage.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    stage.classList.add('interacted');
    const { open, save, nav } = button.dataset;
    if (open) {
      state.selected = open;
      renderDetail();
      linkSelection();
      setPage('detail');
      flows?.highlight(places.contains(button) ? 'show-detail' : 'save');
    } else if (save) {
      const added = !state.saved.has(save);
      if (added) state.saved = new Set([save, ...state.saved]);
      else state.saved.delete(save);
      const source = button.closest('[data-screen-id]').dataset.screenId;
      const mainAction = button.classList.contains('detail-action');
      render();
      if (added) collection.scrollTop = 0;
      if (source === 'detail') flows?.highlight('save');
      highlight(collection);
      if (event.detail === 0) {
        const selector = mainAction ? '.detail-action' : `[data-save="${save}"]`;
        const screen = demo.querySelector(`[data-screen-id="${source}"]`);
        (screen.querySelector(selector) || screen.querySelector('button'))?.focus({ preventScroll: true });
      }
      if (!tour.hidden) {
        if (added && demo.dataset.view === 'play') instruct('已收藏，切到「收藏」查看', 'Open Saved to see your new place.');
        else if (added) instruct('已同步到右侧收藏，点卡片可以回看', 'Saved on the right. Tap the card to revisit.');
        else if (source === 'saved') instruct('已从收藏移除，可到「探索」重新添加', 'Removed. Save it again from Explore.');
        else instruct('收藏已移除，再点一次就能恢复', 'Removed. Tap again to save it.');
      }
      return;
    } else if (nav) setPage(nav);
    else if ('clear' in button.dataset) {
      resetSearch();
      setPage('discover', false);
    }
  });

  function setView(view) {
    demo.dataset.view = view;
    demo.querySelectorAll('[data-mode]').forEach(button =>
      button.setAttribute('aria-pressed', String(button.dataset.mode === view)));
    setPage(state.page, false);
    resetCamera();
  }

  // Panning moves the whole stage, so the relative geometry of its connectors stays fixed.
  function pan() {
    board.style.setProperty('--x', state.x + 'px');
    board.style.setProperty('--y', state.y + 'px');
    viewport.classList.toggle('clipped', state.zoom > 1 || state.y !== 0);
  }

  function camera() {
    const play = demo.dataset.view === 'play';
    const width = viewport.clientWidth;
    const fit = Math.min(play ? 1.07 : 1, (width - (play ? 32 : 80)) / stage.offsetWidth);
    const scale = fit * state.zoom;
    viewport.style.height = Math.ceil(stage.offsetHeight * fit + 80) + 'px';
    stage.style.setProperty('--scale', scale);
    board.style.setProperty('--pitch', 20 * state.zoom + 'px');
    pan();
    zoomValue.textContent = Math.round(state.zoom * 100) + '%';
    zoomValue.setAttribute('aria-label', zoomValue.textContent + t('，恢复默认比例', ', reset zoom'));
    demo.querySelector('[data-zoom="in"]').disabled = state.zoom >= 1.5;
    demo.querySelector('[data-zoom="out"]').disabled = state.zoom <= .6;
    flows?.refresh();
  }

  function resetCamera() {
    state.x = state.y = 0;
    state.zoom = 1;
    camera();
  }

  function zoom(delta) {
    const previous = state.zoom;
    state.zoom = Math.max(.6, Math.min(1.5, Math.round((state.zoom + delta) * 10) / 10));
    const ratio = state.zoom / previous;
    const center = (viewport.offsetHeight - 80) / 2;
    state.x *= ratio;
    state.y = center + (state.y - center) * ratio;
    if (Math.abs(state.y) < .01) state.y = 0;
    camera();
  }

  let drag;
  viewport.addEventListener('pointerdown', event => {
    if (drag || demo.dataset.view !== 'canvas' || event.button !== 0 ||
        event.target.closest('.phone, [data-flow-id], [data-flow-label]')) return;
    viewport.setPointerCapture(event.pointerId);
    const bounds = stage.getBoundingClientRect();
    // Keep part of the prototype reachable even after a long drag.
    drag = {
      id: event.pointerId, x: event.clientX - state.x, y: event.clientY - state.y,
      limit: (viewport.clientWidth + bounds.width) / 2 - 150,
      top: 100 - bounds.height, bottom: viewport.clientHeight - 200
    };
    viewport.classList.add('dragging');
  });
  viewport.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    state.x = Math.max(-drag.limit, Math.min(drag.limit, event.clientX - drag.x));
    state.y = Math.max(drag.top, Math.min(drag.bottom, event.clientY - drag.y));
    pan();
  });
  viewport.addEventListener('lostpointercapture', () => {
    drag = null;
    viewport.classList.remove('dragging');
  });

  demo.querySelector('.demo-tools').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { mode, nav, zoom: action } = button.dataset;
    if (mode) setView(mode);
    if (nav) setPage(nav);
    if (action === 'in' || action === 'out') zoom(action === 'in' ? .1 : -.1);
    else if (action) resetCamera();
    if (button.classList.contains('reset')) {
      state.saved = new Set(initialSaved);
      state.selected = 'braies';
      state.list = false;
      stage.classList.remove('interacted');
      resetSearch();
      render();
      collection.scrollTop = 0;
      setPage('discover', false);
      resetCamera();
    }
  });

  function startTour(event) {
    const feature = event.currentTarget.dataset.tour;
    resetSearch();
    tour.hidden = false;
    state.page = feature === 'save' ? 'detail' : 'discover';
    setView(narrow.matches || feature === 'play' ? 'play' : 'canvas');
    if (feature === 'play') instruct('试试搜索「富士山」或选择分类', 'Search for “Fuji” or pick a category.');
    if (feature === 'flow' && !narrow.matches) instruct('点击「查看详情」连线，定位起点和终点', 'Click “View details” to highlight both ends of the line.');
  }
  document.querySelectorAll('[data-tour]').forEach(link => link.addEventListener('click', startTour));
  tour.querySelector('button').addEventListener('click', () => { tour.hidden = true; });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') tour.hidden = true;
  });
  narrow.addEventListener('change', () => setView(narrow.matches ? 'play' : 'canvas'));
  new ResizeObserver(camera).observe(demo);
  renderNavigation();
  render();
  setView(narrow.matches ? 'play' : 'canvas');
  document.addEventListener('site-languagechange', () => {
    renderNavigation();
    if (flows) translateFlows();
    render();
    if (!tour.hidden) instruct(...tourMessage);
    camera();
  });

  // A fresh local checkout may not have the release assets yet.
  const svg = demo.querySelector('#flow-svg');
  if (!window.PrototypeFlows) {
    svg.setAttribute('hidden', '');
    return;
  }
  const marker = svg.querySelector('#dot');
  const flowLabels = { 'show-detail': ['查看详情', 'View details'], save: ['同步收藏', 'Sync favorites'] };
  flows = PrototypeFlows.mount({
    stage, svg,
    flows: [
      { id: 'show-detail', label: t(...flowLabels['show-detail']), from: { screen: 'discover', target: 'place' }, to: { screen: 'detail', target: 'cover' } },
      { id: 'save', label: t(...flowLabels.save), from: { screen: 'detail', target: 'heart' }, to: { screen: 'saved', target: 'collection' } }
    ],
    locate({ from }) {
      resetCamera();
      if (from.closest('[data-screen-id="discover"]')) {
        const target = places.querySelector('[data-proto-el="place"]');
        if (target) places.scrollTop = target.parentElement.offsetTop - places.offsetTop;
      }
    }
  });
  svg.querySelector('defs').append(marker);

  // The released flow component measures each label once. Invalidate that width before refresh.
  function translateFlows() {
    svg.setAttribute('aria-label', t('流程连线', 'Screen connections'));
    for (const [id, labels] of Object.entries(flowLabels)) {
      const label = svg.querySelector(`[data-flow-label="${id}"]`);
      const text = label.querySelector('text');
      const value = t(...labels);
      if (text.textContent !== value) {
        text.textContent = value;
        label.querySelector('rect').removeAttribute('width');
      }
      svg.querySelector(`[data-flow-id="${id}"]`).setAttribute('aria-label', t('定位连线两端：', 'Highlight both ends of ') + value);
    }
  }
  translateFlows();
})();
