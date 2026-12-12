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
  const initialSaved = ['manarola', 'fuji', 'siusi', 'amalfi'];
  const destinations = {
    braies: {
      name: '布莱埃斯湖', location: '意大利 · 多洛米蒂', type: '山川', score: '4.9',
      text: '清晨沿着湖边的松林散步，或租一艘小木船，划进多洛米蒂群山的倒影里。'
    },
    fuji: {
      name: '富士山', location: '日本 · 山梨县', type: '山川', score: '4.9',
      text: '沿石阶登上新仓山，透过树梢，眺望朱红色的五重塔和远处积雪的山顶。'
    },
    manarola: {
      name: '五渔村', location: '意大利 · 利古里亚', type: '小镇', score: '4.8',
      text: '穿过依山而建的彩色小屋，走到马纳罗拉的海岸步道，等落日照亮整个小镇。'
    },
    siusi: {
      name: '休斯高原', location: '意大利 · 南蒂罗尔', type: '山川', score: '4.8',
      text: '穿过开满野花的草甸，在木屋前歇一会儿，看看风把云影推过山坡。'
    },
    amalfi: {
      name: '阿马尔菲', location: '意大利 · 坎帕尼亚', type: '海滨', score: '4.7',
      text: '从山腰的柠檬园出发，穿过蜿蜒的小巷，到码头看一艘艘帆船驶出海湾。'
    }
  };
  const pages = { discover: ['compass', '探索'], detail: ['pin', '详情'], saved: ['heart', '收藏'] };
  const state = {
    page: 'discover', selected: 'braies', saved: new Set(initialSaved),
    tag: '推荐', list: false, x: 0, y: 0, zoom: 1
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
  for (const nav of demo.querySelectorAll('.app-nav')) {
    const active = nav.closest('.phone').dataset.screenId;
    nav.innerHTML = Object.entries(pages).map(([id, [symbol, label]]) =>
      `<button type="button" data-nav="${id}" aria-pressed="${active === id}">${icon(symbol)}${label}</button>`).join('');
  }

  // Only fixed catalogue data is used in templates. Search input is a local filter.
  function card(id, discovery = false) {
    const place = destinations[id];
    const saved = state.saved.has(id);
    const image = id === 'braies' && discovery ? 'alpine' : id;
    return `<div class="place-card">
      <button type="button" data-open="${id}" title="查看${place.name}详情">
        <img src="site/images/${image}.webp" alt="">
        <span class="place-label"><strong>${place.name}</strong><small>${icon('pin')}${place.location}</small></span>
      </button>
      <button type="button" class="round save" data-save="${id}" aria-label="${saved ? '取消收藏' : '收藏'}${place.name}" aria-pressed="${saved}">${icon('heart')}</button>
    </div>`;
  }

  function linkSelection() {
    const selected = places.querySelector(`[data-open="${state.selected}"]`) || places.querySelector('[data-open]');
    places.querySelector('[data-proto-el]')?.removeAttribute('data-proto-el');
    selected?.setAttribute('data-proto-el', 'place');
    flows?.refresh();
  }

  function renderPlaces() {
    const query = search.value.trim();
    const matches = Object.keys(destinations).filter(id => {
      const place = destinations[id];
      return (state.tag === '推荐' || place.type === state.tag) && (place.name + place.location).includes(query);
    });
    places.innerHTML = matches.map(id => card(id, true)).join('') ||
      '<div class="empty">没有找到目的地<button type="button" data-clear>查看全部</button></div>';
    filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.textContent === state.tag)));
    linkSelection();
  }

  function renderDetail() {
    const id = state.selected;
    const place = destinations[id];
    const saved = state.saved.has(id);
    const photo = demo.querySelector('#landscape');
    photo.src = `site/images/${id}.webp`;
    photo.alt = place.name;
    heart.dataset.save = id;
    heart.setAttribute('aria-pressed', String(saved));
    heart.setAttribute('aria-label', saved ? '取消收藏此目的地' : '收藏此目的地');
    demo.querySelector('.detail-info').innerHTML = `
      <div class="place-title"><strong>${place.name}</strong><span>${icon('star')}${place.score}</span></div>
      <small>${icon('pin')}${place.location}</small>
      <p>${place.text}</p>
      <button type="button" class="detail-action" data-save="${id}" aria-pressed="${saved}">${icon(saved ? 'check' : 'heart')}${saved ? '已收藏' : '加入收藏'}</button>`;
  }

  function renderCollection() {
    demo.querySelector('.save-count').textContent = `${state.saved.size} 个目的地`;
    collection.classList.toggle('is-list', state.list);
    layout.setAttribute('aria-label', state.list ? '切换到网格布局' : '切换到列表布局');
    layout.innerHTML = icon(state.list ? 'grid' : 'list');
    // New saves appear at the beginning of the collection.
    collection.innerHTML = Array.from(state.saved, id => card(id)).join('') ||
      `<div class="empty">${icon('heart')}还没有收藏<button type="button" data-nav="discover">去探索</button></div>`;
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

  function updateTour() {
    if (tour.hidden) return;
    const selected = destinations[state.selected].name;
    const saved = state.saved.has(state.selected);
    let instruction = '点开一张目的地卡片，看看详情';
    if (state.page === 'discover' && !places.querySelector('[data-open]')) instruction = '换个关键词，或点「查看全部」';
    if (state.page === 'detail') instruction = saved ? '点红色爱心，试试取消收藏' : `点爱心，把${selected}加入收藏`;
    if (state.page === 'saved') instruction = state.saved.size ? '收藏已同步，点卡片可回到详情' : '点「去探索」重新添加收藏';
    demo.querySelector('#tour-text').textContent = instruction;
  }

  function resetSearch() {
    state.tag = '推荐';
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
    state.tag = button.textContent;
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
      flows.highlight(places.contains(button) ? 'show-detail' : 'save');
    } else if (save) {
      const added = !state.saved.has(save);
      if (added) state.saved = new Set([save, ...state.saved]);
      else state.saved.delete(save);
      const source = button.closest('[data-screen-id]').dataset.screenId;
      const mainAction = button.classList.contains('detail-action');
      render();
      if (added) collection.scrollTop = 0;
      if (source === 'detail') flows.highlight('save');
      highlight(collection);
      if (event.detail === 0) {
        const selector = mainAction ? '.detail-action' : `[data-save="${save}"]`;
        const screen = demo.querySelector(`[data-screen-id="${source}"]`);
        (screen.querySelector(selector) || screen.querySelector('button'))?.focus({ preventScroll: true });
      }
      if (!tour.hidden) {
        demo.querySelector('#tour-text').textContent = added ?
          (demo.dataset.view === 'play' ? '已收藏，切到「收藏」查看' : '已同步到右侧收藏，点卡片可以回看') :
          (source === 'saved' ? '已从收藏移除，可到「探索」重新添加' : '收藏已移除，再点一次就能恢复');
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
    zoomValue.setAttribute('aria-label', zoomValue.textContent + '，恢复默认比例');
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
    if (feature === 'play') demo.querySelector('#tour-text').textContent = '试试搜索「富士山」或选择分类';
    if (feature === 'flow' && !narrow.matches) demo.querySelector('#tour-text').textContent = '点击「查看详情」连线，定位起点和终点';
  }
  document.querySelectorAll('[data-tour]').forEach(link => link.addEventListener('click', startTour));
  tour.querySelector('button').addEventListener('click', () => { tour.hidden = true; });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') tour.hidden = true;
  });
  narrow.addEventListener('change', () => setView(narrow.matches ? 'play' : 'canvas'));
  new ResizeObserver(camera).observe(demo);
  render();
  setView(narrow.matches ? 'play' : 'canvas');
  const svg = demo.querySelector('#flow-svg');
  const marker = svg.querySelector('#dot');
  flows = PrototypeFlows.mount({
    stage, svg,
    flows: [
      { id: 'show-detail', label: '查看详情', from: { screen: 'discover', target: 'place' }, to: { screen: 'detail', target: 'cover' } },
      { id: 'save', label: '同步收藏', from: { screen: 'detail', target: 'heart' }, to: { screen: 'saved', target: 'collection' } }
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
})();
