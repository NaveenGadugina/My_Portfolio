(() => {
  const key = 'portfolio-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const local = location.protocol === 'file:';
  let choice = local ? new URLSearchParams(location.search).get('theme') : null;
  try {
    choice ||= localStorage.getItem(key);
  } catch {}

  function render() {
    const dark = choice ? choice === 'dark' : system.matches;
    const theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#0c1424' : '#f6f8ff';
    const button = document.querySelector('.theme-toggle');
    if (!button) return;
    button.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
    button.setAttribute('aria-label', button.title);
    // Browsers can isolate local storage for each HTML file.
    if (local && choice) {
      if (location.search.includes('theme=')) {
        const current = new URL(location.href);
        current.searchParams.set('theme', theme);
        try { history.replaceState(history.state, '', current); } catch {}
      }
      for (const link of document.querySelectorAll('a[href*=".html"]')) {
        const url = new URL(link.href);
        if (url.protocol !== 'file:') continue;
        url.searchParams.set('theme', theme);
        link.href = url.href;
      }
    }
  }

  render();
  system.addEventListener('change', render);
  addEventListener('storage', event => {
    if (event.key === key) {
      choice = event.newValue;
      render();
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle');
    button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">
      <path class="moon" d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>
      <g class="sun"><circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>
    </svg>`;
    button.onclick = () => {
      choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, choice); } catch {}
      render();
    };
    render();
  });
})();
