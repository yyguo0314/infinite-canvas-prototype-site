(function () {
  'use strict';
  const menu = document.querySelector('#navigation');
  const trigger = document.querySelector('.menu-btn');
  const language = document.querySelector('#language');
  const languageKey = 'infinite-canvas-site.language';
  const t = (zh, en) => document.documentElement.lang === 'en' ? en : zh;

  // Keep the Chinese HTML usable without JavaScript. Only translate text leaves and attributes.
  const translations = [];
  for (const node of document.querySelectorAll('[data-en]')) {
    const zh = node.textContent;
    translations.push(() => { node.textContent = t(zh, node.dataset.en); });
  }
  for (const name of ['aria-label', 'title', 'placeholder', 'content', 'src', 'href']) {
    for (const node of document.querySelectorAll(`[data-en-${name}]`)) {
      const zh = node.getAttribute(name);
      const en = node.getAttribute(`data-en-${name}`);
      translations.push(() => node.setAttribute(name, t(zh, en)));
    }
  }

  function applyLanguage() {
    const preferred = navigator.language || navigator.languages?.[0] || '';
    const system = /^zh(?:-|$)/i.test(preferred) ? 'zh-CN' : 'en';
    const next = language.value === 'system' ? system : language.value;
    if (document.documentElement.lang === next) return;
    document.documentElement.lang = next;
    translations.forEach(translate => translate());
    toggleMenu(menu.classList.contains('visible'));
    if (!notice.hidden) notice.textContent = t(...noticeMessage);
    document.dispatchEvent(new Event('site-languagechange'));
  }

  language.addEventListener('change', () => {
    try {
      if (language.value === 'system') localStorage.removeItem(languageKey);
      else localStorage.setItem(languageKey, language.value);
    } catch { /* The selection still works for this page when storage is blocked. */ }
    applyLanguage();
  });
  window.addEventListener('languagechange', applyLanguage);

  function toggleMenu(open) {
    menu.classList.toggle('visible', open);
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? t('关闭导航', 'Close navigation') : t('打开导航', 'Open navigation'));
    trigger.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }

  trigger.addEventListener('click', event => {
    const open = !menu.classList.contains('visible');
    toggleMenu(open);
    if (open && event.detail === 0) menu.querySelector('a').focus();
  });
  matchMedia('(max-width: 930px)').addEventListener('change', () => toggleMenu(false));
  document.addEventListener('click', event => {
    if (!trigger.contains(event.target) && menu.classList.contains('visible')) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('visible')) {
      toggleMenu(false);
      trigger.focus();
    }
  });
  const manual = document.querySelector('#manual');
  if (location.hash === '#manual') manual.open = true;
  document.querySelector('a[href="#manual"]').addEventListener('click', () => { manual.open = true; });

  const agents = document.querySelectorAll('[data-agent]');
  const command = document.querySelector('#install-command');
  const notice = document.querySelector('#notice');
  let track;
  let dismiss, noticeMessage;

  function notify(zh, en) {
    clearTimeout(dismiss);
    notice.hidden = false;
    noticeMessage = [zh, en];
    notice.textContent = t(zh, en);
    dismiss = setTimeout(() => { notice.hidden = true; }, 2400);
  }

  const video = document.querySelector('#feedback-video');
  const playButton = document.querySelector('.play-video');
  // Both videos have on-screen instructions. Keep English subtitles optional.
  if (window.VTTCue && video.addTextTrack) {
    const subtitles = video.addTextTrack('subtitles', 'English', 'en');
    subtitles.mode = 'disabled';
    for (const [start, end, text] of [
      [0, 3.3, 'Press A and select the save button.'],
      [3.3, 7.5, 'Use “Save this place” on a red, pill-shaped button.'],
      [7.5, 11.8, 'Open “Notes” and click “Copy for AI”.'],
      [11.8, 16.3, 'Paste the note into the AI chat and send it.'],
      [16.3, 19.5, 'AI updates the button in travel.html.'],
      [19.5, 22, 'Compare the two buttons.'],
      [22, 25, 'Tap to check that saving still works.']
    ]) {
      subtitles.addCue(new VTTCue(start, end, text));
    }
  }
  // Choose the poster after resolving the language to avoid fetching both images.
  function showPoster() {
    video.poster = t(video.dataset.poster, video.dataset.enPoster);
    video.controls = false;
    playButton.hidden = false;
  }

  function playFeedback(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    playButton.hidden = true;
    video.controls = true;
    video.focus({ preventScroll: true });
    video.play().catch(error => {
      if (error.name !== 'AbortError') notify('未能播放视频，请使用播放器重试', 'Video playback failed. Try again in the player.');
    });
  }
  playButton.addEventListener('click', playFeedback);
  document.querySelectorAll('a[href="#feedback-video"]').forEach(link => link.addEventListener('click', playFeedback));

  agents.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    agents.forEach(agent => agent.setAttribute('aria-pressed', String(button === agent)));
    command.querySelector('span').textContent = `-a ${button.dataset.agent} --copy`;
    track?.('agent_select', { agent: button.dataset.agent });
  }));

  // File URLs and non-secure hosts may not expose the Clipboard API.
  async function copy(node) {
    try {
      await navigator.clipboard.writeText(node.textContent);
      return 'clipboard';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        if (document.execCommand('copy')) {
          selection.removeAllRanges();
          return 'selection';
        }
      } catch { /* Keep the text selected for manual copying. */ }
      return false;
    }
  }

  document.querySelectorAll('[data-copy]').forEach(button => {
    const label = button.querySelector('span');
    const prompt = button.dataset.copy === 'first-prompt';
    const icon = button.querySelector('use');
    let timer;
    function updateLabel() {
      const original = prompt ? t('复制提示词', 'Copy prompt') : t('复制', 'Copy');
      label.textContent = timer ? t('已复制', 'Copied') : original;
    }
    document.addEventListener('site-languagechange', updateLabel);
    function copyDetails() {
      const details = { site_language: document.documentElement.lang };
      if (!prompt) details.agent = document.querySelector('[data-agent][aria-pressed="true"]').dataset.agent;
      return details;
    }
    button.addEventListener('click', async () => {
      const initial = track && copyDetails();
      const copied = await copy(document.getElementById(button.dataset.copy));
      if (!copied) return notify('已选中文字，请手动复制', 'Text selected. Copy it manually.');
      clearTimeout(timer);
      icon.setAttribute('href', '#i-check');
      if (prompt) notify('提示词已复制', 'Prompt copied');
      else notify('命令已复制', 'Command copied');
      timer = setTimeout(() => {
        timer = null;
        updateLabel();
        icon.setAttribute('href', '#i-copy');
      }, 1800);
      updateLabel();
      // The selection fallback copies the current DOM, which may have changed during the permission prompt.
      track?.(prompt ? 'prompt_copy' : 'install_copy', copied === 'selection' ? copyDetails() : initial);
    });
  });

  const releaseNoteTags = new Set([
    'A', 'BLOCKQUOTE', 'BR', 'CODE', 'DEL', 'DETAILS', 'DIV', 'EM', 'H4', 'H5', 'H6',
    'HR', 'KBD', 'LI', 'OL', 'P', 'PRE', 'SPAN', 'STRONG', 'SUMMARY', 'TABLE', 'TBODY', 'TD', 'TH', 'THEAD', 'TR', 'UL'
  ]);

  function releaseSections(html) {
    // Keep GitHub's markup in an inert template until the selected section is copied.
    const template = document.createElement('template');
    template.innerHTML = html;
    const sections = new Map();
    let blocks;
    for (const block of template.content.children) {
      const heading = block.matches('h2') ? block :
        block.matches('.markdown-heading') && block.querySelector(':scope > h2');
      if (heading) {
        blocks = [];
        sections.set(heading.textContent.trim(), blocks);
      } else {
        blocks?.push(block);
      }
    }
    return sections;
  }

  function appendReleaseNotes(target, nodes, releaseUrl) {
    for (const node of nodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        target.append(node.textContent);
        continue;
      }
      if (node.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue;
      const tag = /^H[1-3]$/.test(node.tagName) ? 'H4' : node.tagName;
      if (!releaseNoteTags.has(tag)) continue;

      const element = document.createElement(tag);
      if (tag === 'A' && node.hasAttribute('href')) {
        try {
          const url = new URL(node.getAttribute('href'), releaseUrl);
          if (url.protocol === 'https:' || url.protocol === 'http:') element.href = url.href;
        } catch { /* Leave malformed links as text. */ }
      }
      appendReleaseNotes(element, node.childNodes, releaseUrl);
      target.append(element);
    }
  }

  function renderRelease(release, index) {
    const item = document.createElement('li');
    const date = document.createElement('time');
    date.dateTime = release.date;
    const published = new Date(release.date);
    const translateDate = () => {
      const day = published.toLocaleDateString(document.documentElement.lang, { dateStyle: 'long' });
      date.textContent = index === 0 ? t('最新版本 · ', 'Latest · ') + day : day;
    };
    translateDate();
    translations.push(translateDate);
    item.append(date);

    const heading = document.createElement('h3');
    const link = document.createElement('a');
    if (index === 0) link.id = 'skill-version';
    link.href = release.url;
    const title = release.title.trim();
    link.textContent = title.includes(release.tag) ? title : [release.tag, title].filter(Boolean).join(' · ');
    heading.append(link);
    item.append(heading);

    if (release.notes) {
      const sections = releaseSections(release.notes);
      const notes = document.createElement('div');
      notes.className = 'release-notes';
      const translateNotes = () => {
        notes.replaceChildren();
        appendReleaseNotes(notes, sections.get(t('简体中文', 'English')) || [], link.href);
        if (!notes.textContent.trim()) {
          const source = document.createElement('a');
          source.href = link.href;
          source.textContent = t('在 GitHub 查看发布说明', 'View release notes on GitHub');
          notes.replaceChildren(source);
        }
      };
      translateNotes();
      translations.push(translateNotes);
      item.append(notes);
    }
    return item;
  }

  function showReleases() {
    const releases = window.siteReleases;
    const timeline = document.querySelector('#release-timeline');
    if (releases?.length) {
      timeline.replaceChildren(...releases.map(renderRelease));
      timeline.hidden = false;
      return;
    }

    const status = document.querySelector('#release-status');
    const message = releases
      ? ['GitHub 暂无已发布的版本。', 'No releases have been published on GitHub yet.']
      : ['暂时无法加载更新日志，可在 GitHub 查看。', 'Release notes are unavailable here. View them on GitHub.'];
    const translateStatus = () => { status.textContent = t(...message); };
    translateStatus();
    translations.push(translateStatus);
  }

  let saved;
  try { saved = localStorage.getItem(languageKey); } catch { /* Use the system language. */ }
  language.value = saved === 'zh-CN' || saved === 'en' ? saved : 'system';
  applyLanguage();
  showPoster();
  document.addEventListener('site-languagechange', showPoster);
  language.closest('label').hidden = false;
  showReleases();

  // Only load the Google tag on this project, never on local previews or sibling Pages sites.
  const page = new URL(document.querySelector('link[rel="canonical"]').href);
  if (location.origin !== page.origin || ![page.pathname, page.pathname + 'index.html'].includes(location.pathname)) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  // Enhanced measurement reads these search terms directly, even with a custom page_location.
  const query = new URLSearchParams(location.search);
  if ([...query.keys()].some(key => /^(q|s|search|query|keyword)$/i.test(key))) return;
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = query.get(key);
    if (value && /^[a-z][a-z0-9_-]{0,63}$/i.test(value)) page.searchParams.set(key, value);
  }
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    try { window.dataLayer.push(arguments); } catch { /* Analytics must not interrupt the site. */ }
  }
  window.gtag = gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  gtag('set', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_path: page.pathname,
    page_location: page.href,
    page_referrer: document.referrer ? new URL(document.referrer).origin : ''
  });
  // This tag already configures GA4 and sends the initial page_view.
  gtag('js', new Date());
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-5HCPSJNT';
  document.head.append(tag);

  track = (name, params) => gtag('event', name, { site_language: document.documentElement.lang, ...params });
  document.querySelectorAll('[data-install-source]').forEach(link => {
    link.addEventListener('click', () => track('install_click', { entry_point: link.dataset.installSource }));
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      track('install_view');
    });
    observer.observe(command);
  }

  const demo = document.querySelector('#demo');
  function firstInteraction(event) {
    if (event.type === 'click' && !event.target.closest('.stage button, .demo-tools button, [data-flow-id], [data-flow-label]')) return;
    if (event.type === 'keydown' && (!event.target.matches('[data-flow-id]') || !['Enter', ' '].includes(event.key))) return;
    for (const type of ['click', 'keydown', 'input']) demo.removeEventListener(type, firstInteraction, true);
    track('demo_interact');
  }
  for (const type of ['click', 'keydown', 'input']) demo.addEventListener(type, firstInteraction, true);
  video.addEventListener('playing', () => track('video_play'), { once: true });
  video.addEventListener('ended', () => track('video_complete'), { once: true });
})();
