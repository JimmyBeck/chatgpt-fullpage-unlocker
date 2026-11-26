// ==UserScript==
// @name         ChatGPT 展开全页（配合 SingleFile 完整保存生成式界面）
// @name:en      ChatGPT Full-Page Unlocker for SingleFile
// @namespace    https://github.com/JimmyBeck/chatgpt-fullpage-unlocker
// @version      1.0.0
// @description  一键解除 ChatGPT 网页端首屏高度与滚动锁定，修复气泡文字溢出，配合 SingleFile 扩展完整保存多轮对话与生成式 UI 模块。
// @description:en Unlock ChatGPT's viewport height & scroll lock and prevent bubble overflow so SingleFile can archive all turns and generative UI blocks.
// @author       JimmyBeck
// @license      MIT
// @match        https://chatgpt.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=chatgpt.com
// @homepageURL  https://github.com/JimmyBeck/chatgpt-fullpage-unlocker
// @supportURL   https://github.com/JimmyBeck/chatgpt-fullpage-unlocker/issues
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const BTN_ID = 'gpt-sf-unlock-btn';
  const STYLE_ID = 'sf-bubble-fix';
  const modifiedEls = new Set();
  const modifiedPosEls = new Set();
  let lastHref = location.href;
  let isUnlocked = false;

  const btn = document.createElement('button');
  btn.id = BTN_ID;
  btn.textContent = '🔓 展开全页';
  btn.title = '解除滚动锁定，准备用 SingleFile 保存';
  btn.style.cssText = [
    'position:fixed',
    'right:20px',
    'bottom:84px',
    'z-index:99999',
    'padding:7px 12px',
    'border-radius:8px',
    'border:1px solid rgba(128,128,128,0.3)',
    'background:#10a37f',
    'color:#fff',
    'font-size:12px',
    'font-weight:600',
    'cursor:pointer',
    'box-shadow:0 2px 8px rgba(0,0,0,0.15)'
  ].join(';');

  function findMainScrollers() {
    const mainEl = document.querySelector('main');
    const refWidth = (mainEl || document.documentElement).clientWidth || window.innerWidth || 0;
    const candidates = mainEl
      ? [mainEl, ...mainEl.querySelectorAll('div')]
      : Array.from(document.querySelectorAll('div, main')).filter(el => !el.closest('nav, aside'));

    return candidates.filter(el => {
      if (el.closest('pre, table, textarea')) return false;
      if (el.scrollHeight <= el.clientHeight + 80) return false;
      if (!/(auto|scroll)/.test(getComputedStyle(el).overflowY)) return false;
      if (refWidth > 0 && el.clientWidth < refWidth * 0.35) return false;
      return true;
    });
  }

  function unstickComposerWrappers() {
    const composer = document.querySelector(
      '#prompt-textarea, main textarea, main [contenteditable="true"], form textarea, form [contenteditable="true"]'
    );
    if (!composer) return;

    let curr = composer.closest('form') || composer;
    for (let depth = 0; curr && curr !== document.body && curr !== document.documentElement && depth <= 4; depth++) {
      const pos = getComputedStyle(curr).position;
      if (pos === 'sticky' || pos === 'fixed') {
        curr.style.setProperty('position', 'static', 'important');
        modifiedPosEls.add(curr);
      }
      curr = curr.parentElement;
    }
  }

  function unlockPageForSingleFile() {
    const mainEl = document.querySelector('main');
    const scrollers = findMainScrollers();
    const targets = scrollers.length > 0 ? scrollers : [mainEl || document.body];

    // 1. 仅从主对话区（或双栏容器）向上释放高度限制，避免误触左侧边栏
    for (const target of targets) {
      let curr = target;
      while (curr) {
        if (!modifiedEls.has(curr)) {
          curr.style.setProperty('height', 'auto', 'important');
          curr.style.setProperty('max-height', 'none', 'important');
          curr.style.setProperty('overflow', 'visible', 'important');
          curr.style.setProperty('overflow-y', 'visible', 'important');
          modifiedEls.add(curr);
        }
        curr = curr.parentElement;
      }
    }

    // 2. 解除底部输入框外层的 sticky/fixed 壳，并注入防溢出样式
    unstickComposerWrappers();

    let fix = document.getElementById(STYLE_ID);
    if (!fix) {
      fix = document.createElement('style');
      fix.id = STYLE_ID;
      document.head.appendChild(fix);
    }
    fix.textContent = `
      [data-message-author-role], [data-testid*="turn"], .markdown {
        max-width: 100% !important;
        box-sizing: border-box !important;
        overflow-wrap: anywhere !important;
      }
      pre, table {
        max-width: 100% !important;
        overflow-x: auto !important;
      }
      form {
        position: static !important;
      }
    `;

    // 3. 移除按钮本身，保证 SingleFile 导出的 HTML 干净无残留控件
    isUnlocked = true;
    btn.remove();
  }

  function resetPageUnlock() {
    modifiedEls.forEach(el => {
      if (!el || !el.style) return;
      el.style.removeProperty('height');
      el.style.removeProperty('max-height');
      el.style.removeProperty('overflow');
      el.style.removeProperty('overflow-y');
    });
    modifiedEls.clear();

    modifiedPosEls.forEach(el => {
      if (!el || !el.style) return;
      el.style.removeProperty('position');
    });
    modifiedPosEls.clear();

    const fix = document.getElementById(STYLE_ID);
    if (fix) fix.remove();
    isUnlocked = false;
  }

  btn.onclick = unlockPageForSingleFile;

  // 监听 SPA 路由切换（切换左侧对话时自动恢复布局并重新显示按钮）
  setInterval(() => {
    if (location.href !== lastHref) {
      lastHref = location.href;
      resetPageUnlock();
    }
    if (!isUnlocked && document.body && !document.getElementById(BTN_ID)) {
      document.body.appendChild(btn);
    }
  }, 1000);
})();
