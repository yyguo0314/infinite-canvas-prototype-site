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
  document.querySelector('[data-download]').addEventListener('click', () => {
    document.querySelector('#install').scrollIntoView();
  });
  const manual = document.querySelector('#manual');
  if (location.hash === '#manual') manual.open = true;
  document.querySelector('a[href="#manual"]').addEventListener('click', () => { manual.open = true; });

  const agents = document.querySelectorAll('[data-agent]');
  const command = document.querySelector('#install-command');
  const notice = document.querySelector('#notice');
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
    agents.forEach(agent => agent.setAttribute('aria-pressed', String(button === agent)));
    command.querySelector('span').textContent = `-a ${button.dataset.agent} --copy`;
  }));

  // File URLs and non-secure hosts may not expose the Clipboard API.
  async function copy(node) {
    try {
      await navigator.clipboard.writeText(node.textContent);
      return true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(node);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        if (document.execCommand('copy')) {
          selection.removeAllRanges();
          return true;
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
    button.addEventListener('click', async () => {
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
    });
  });

  let saved;
  try { saved = localStorage.getItem(languageKey); } catch { /* Use the system language. */ }
  language.value = saved === 'zh-CN' || saved === 'en' ? saved : 'system';
  applyLanguage();
  showPoster();
  document.addEventListener('site-languagechange', showPoster);
  language.closest('label').hidden = false;
})();
