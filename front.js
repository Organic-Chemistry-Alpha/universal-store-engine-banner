/* OCA Banner • WordPress adapter. The editor runs in its own document. */
(() => {
  'use strict';
  function bindStudio(panel) {
    const frame = panel.querySelector('#oca-studio');
    const box = panel.querySelector('#oca-studio-box');
    const expand = panel.querySelector('#oca-expand');
    const status = panel.querySelector('#oca-banner-state');
    const profile = panel.querySelector('#oca-profile');
    const address = new URL(frame.dataset.src, location.href);
    const origin = location.origin;
    if (address.origin !== origin || new URL(panel.dataset.ajax, location.href).origin !== origin) {
      status.textContent = 'Studio i panel WordPressa muszą używać tego samego adresu witryny. Wyłącz CDN dla plików wtyczki.';
      return;
    }
    let project = JSON.parse(panel.querySelector('#oca-banner-initial').textContent);
    let pending = false;
    const setLarge = large => {
      Object.assign(box.style, { position: large ? 'fixed' : '', inset: large ? '0' : '',
        zIndex: large ? '1000001' : '', display: large ? 'flex' : '', flexDirection: large ? 'column' : '' });
      frame.style.height = large ? '100%' : 'max(850px,90vh)';
      frame.style.minHeight = '0';
      expand.textContent = large ? 'Wróć do ustawień' : 'Powiększ Studio';
      expand.setAttribute('aria-expanded', String(large));
    };
    expand.addEventListener('click', () => setLarge(expand.getAttribute('aria-expanded') !== 'true'));
    window.addEventListener('keydown', event => { if (event.key === 'Escape') setLarge(false); });
    const answer = (ok, message) => {
      status.textContent = message;
      frame.contentWindow.postMessage({ type: 'oca:result', ok, message }, origin);
    };
    window.addEventListener('message', async event => {
      if (event.origin !== origin || event.source !== frame.contentWindow || !event.data || typeof event.data !== 'object') return;
      const { type, design } = event.data;
      if (type === 'oca:ready') {
        frame.contentWindow.postMessage({ type: 'oca:load', design: project }, origin);
        return;
      }
      if (type !== 'oca:save' || pending) return;
      if (design?.version !== 1 || !Array.isArray(design.layers) || design.layers.length > 24) {
        answer(false, 'Sprawdź wersję projektu i liczbę warstw.');
        return;
      }
      pending = true;
      try {
        const data = JSON.stringify(design);
        if (new TextEncoder().encode(data).length > 1500000) {
          answer(false, 'Projekt przekracza 1 500 000 bajtów. Zmniejsz obrazy.');
          return;
        }
        const body = new FormData();
        body.set('action', 'oca_banner_project');
        body.set('nonce', panel.dataset.nonce);
        body.set('design', data);
        const response = await fetch(panel.dataset.ajax, { method: 'POST', credentials: 'same-origin', body });
        const result = await response.json();
        if (response.ok && result?.success === true) {
          project = design;
          profile.querySelector('option[value="custom"]').disabled = false;
          profile.value = 'custom';
          answer(true, result.data);
        } else {
          answer(false, typeof result?.data === 'string' ? result.data : 'Nie udało się potwierdzić zapisu w WordPressie.');
        }
      } catch {
        answer(false, 'Nie udało się potwierdzić zapisu. Sprawdź połączenie i sesję WordPressa.');
      } finally {
        pending = false;
      }
    });
    frame.src = address.href;
  }

  function bindBanner(root) {
    const engine = window.OCABanner;
    if (!engine || !window.OCAMotifs || root.hasAttribute('data-oca-mounted')) return;
    const canvas = root.querySelector('canvas');
    const button = root.querySelector('[data-oca-pause]');
    const json = root.querySelector('[data-oca-project]');
    const design = json ? engine.normalize(JSON.parse(json.textContent)) : engine.preset(root.dataset.ocaBanner);
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = preference.matches;
    const animation = engine.mount(canvas, design, { paused });
    root.dataset.ocaMounted = 'true';
    root.querySelector('[data-oca-fallback]')?.remove();
    if (design.alt) canvas.setAttribute('aria-label', design.alt);
    const sync = () => {
      button.textContent = paused ? '▶' : 'Ⅱ';
      button.title = paused ? 'Odtwórz animację' : 'Wstrzymaj animację';
      button.setAttribute('aria-label', button.title);
    };
    button.addEventListener('click', () => {
      paused = !paused;
      if (paused) animation.pause(); else animation.play();
      sync();
    });
    preference.addEventListener?.('change', event => {
      if (event.matches) { paused = true; animation.pause(); sync(); }
    });
    sync();
    button.hidden = design.speed === 0;
  }

  function start() {
    const admin = document.getElementById('oca-banner-settings');
    if (admin) bindStudio(admin);
    document.querySelectorAll('[data-oca-banner]').forEach(root => {
      try { bindBanner(root); } catch (error) {
        // Other banners and their controls must still get initialized.
        console.warn('OCA Banner:', error.message);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
