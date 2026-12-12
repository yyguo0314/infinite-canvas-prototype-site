(function () {
  'use strict';
  const menu = document.querySelector('#navigation');
  const trigger = document.querySelector('.menu-btn');

  function toggleMenu(open) {
    menu.classList.toggle('visible', open);
    trigger.setAttribute('aria-expanded', String(open));
    trigger.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
    trigger.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }

  trigger.addEventListener('click', event => {
    const open = !menu.classList.contains('visible');
    toggleMenu(open);
    if (open && event.detail === 0) menu.querySelector('a').focus();
  });
  matchMedia('(max-width: 820px)').addEventListener('change', () => toggleMenu(false));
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
  let dismiss;

  function notify(text) {
    clearTimeout(dismiss);
    notice.hidden = false;
    notice.textContent = text;
    dismiss = setTimeout(() => { notice.hidden = true; }, 2400);
  }

  const video = document.querySelector('#feedback-video');
  const playButton = document.querySelector('.play-video');
  // Leave native controls available when JavaScript is disabled.
  video.controls = false;
  playButton.hidden = false;
  function playFeedback(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    playButton.hidden = true;
    video.controls = true;
    video.focus({ preventScroll: true });
    video.play().catch(error => {
      if (error.name !== 'AbortError') notify('未能播放视频，请使用播放器重试');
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
    const original = label.textContent;
    const icon = button.querySelector('use');
    let timer;
    button.addEventListener('click', async () => {
      const copied = await copy(document.getElementById(button.dataset.copy));
      if (!copied) return notify('已选中文字，请手动复制');
      clearTimeout(timer);
      label.textContent = '已复制';
      icon.setAttribute('href', '#i-check');
      notify(button.dataset.copy === 'first-prompt' ? '提示词已复制' : '命令已复制');
      timer = setTimeout(() => {
        label.textContent = original;
        icon.setAttribute('href', '#i-copy');
      }, 1800);
    });
  });
})();
