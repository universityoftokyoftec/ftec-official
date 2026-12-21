/* F-tec inline hotfix v18: remove decorative arrows from links/buttons.
   Carousel prev/next controls keep their arrows because they are the
   control itself. */
(() => {
  'use strict';

  const VERSION = '18';
  const MENU = '.mobile-menu';
  const ARROW_RE = /[←→↗➡➜➝➞⟶⟹⇢⇥›»＞﹥⤴➤➥➦➧➨➩➪➫➬➭➮➯➱⮕↓↑︎️]/gu;
  const ARROW_ONLY_RE = /^[\s←→↗➡➜➝➞⟶⟹⇢⇥›»＞﹥⤴➤➥➦➧➨➩➪➫➬➭➮➯➱⮕↓↑︎️]+$/u;
  let queued = false;
  let observer = null;

  function isCarouselControl(element) {
    const label = element.getAttribute('aria-label') || '';
    return element.className.includes('carousel') ||
      label.startsWith('前') || label.startsWith('次');
  }

  function stripArrows(element) {
    if (isCarouselControl(element)) return;
    element.querySelectorAll('.ftec-arrow-slot').forEach((node) => node.remove());
    element.querySelectorAll('span, i, b, em, strong, small').forEach((node) => {
      const text = (node.textContent || '').trim();
      if (text && ARROW_ONLY_RE.test(text)) node.remove();
    });
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode);
    textNodes.forEach((node) => {
      node.nodeValue = (node.nodeValue || '').replace(ARROW_RE, '');
      ARROW_RE.lastIndex = 0;
    });
    delete element.dataset.ftecArrowReady;
    delete element.dataset.ftecArrowKind;
    delete element.dataset.ftecArrowOnly;
    delete element.dataset.ftecExternal;
    if (element.closest(MENU)) {
      element.dataset.ftecMenuLink = 'true';
      const label = (element.textContent || '').replace(/\s+/g, ' ').trim();
      if (label === 'グッズ販売') element.dataset.ftecGoods = 'true';
      else delete element.dataset.ftecGoods;
      if (label === 'お問い合わせ') element.dataset.ftecContact = 'true';
      else delete element.dataset.ftecContact;
    }
  }

  function observe() {
    if (!observer) observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  function apply() {
    observer?.disconnect();
    document.querySelectorAll('a, button').forEach(stripArrows);
    document.documentElement.setAttribute('data-ftec-inline-hotfix', VERSION);
    observe();
  }

  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      apply();
    });
  }

  function start() {
    apply();
    [50, 250, 1000, 2500].forEach((ms) => setTimeout(apply, ms));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
