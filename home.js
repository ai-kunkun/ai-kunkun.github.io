const root = document.documentElement;
const find = selector => document.querySelector(selector);
const nav = find('#nav');
const toggle = find('#toggle');
const theme = find('#theme');
const news = find('#show-news');
const archive = find('#past-news');
const figureViewer = find('dialog');
const isChinese = () => root.lang === 'zh-CN';

// All papers, links and citations are available without JavaScript.
root.classList.add('js');
find('.tools').hidden = false;
news.hidden = false;
archive.hidden = true;
news.addEventListener('click', () => {
  archive.hidden = !archive.hidden;
  news.setAttribute('aria-expanded', String(!archive.hidden));
});

function setMenu(open) {
  if (open === nav.classList.contains('open')) return;
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  toggle.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
  if (open) nav.querySelector('a').focus({preventScroll: true});
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

const sections = Array.from(nav.querySelectorAll('a'), link => ({
  link, target: document.getElementById(link.hash.slice(1))
}));
let current = sections[0];
function highlight() {
  const bottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
  const marker = Math.max(110, window.innerHeight * 0.25);
  let active = sections[0];
  for (const section of sections) {
    if (section.target.getBoundingClientRect().top <= marker || bottom) active = section;
  }
  if (bottom) {
    const anchor = sections.find(({ link }) => link.hash === location.hash);
    if (anchor && anchor.target.getBoundingClientRect().top >= 0) active = anchor;
  }
  if (current !== active) {
    current.link.removeAttribute('aria-current');
    active.link.setAttribute('aria-current', 'location');
    current = active;
  }
}
window.addEventListener('scroll', highlight, { passive: true });
window.addEventListener('resize', highlight);
window.addEventListener('hashchange', highlight);
window.matchMedia('(max-width: 900px)').addEventListener('change', event => {
  if (!event.matches) setMenu(false);
});
window.addEventListener('load', highlight);

// Keep the last verified counts when GitHub is unavailable or rate-limited.
for (const link of document.querySelectorAll('.stars')) {
  const repo = link.pathname.replace(/\/stargazers$/, '');
  fetch('https://api.github.com/repos' + repo)
    .then(response => response.ok ? response.json() : null)
    .then(data => {
      if (!Number.isInteger(data?.stargazers_count)) return;
      const count = data.stargazers_count.toLocaleString('en-US');
      link.lastElementChild.textContent = count;
      link.setAttribute('aria-label', link.previousElementSibling.textContent.trim() + ' · ' + count + ' GitHub stars');
    }).catch(() => {});
}

// The static map is just a link. Replace it when the provider renders its map.
const mapWidget = find('.map-widget');
if ('ResizeObserver' in window) {
  new ResizeObserver(([entry]) => {
    mapWidget.classList.toggle('live', entry.contentRect.height > 45);
  }).observe(mapWidget);
}

function remember(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

theme.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
theme.addEventListener('click', () => {
  const dark = root.dataset.theme !== 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  theme.setAttribute('aria-pressed', String(dark));
  remember('theme', root.dataset.theme);
});

const localized = Array.from(document.querySelectorAll('[data-zh]'), el => [el, el.textContent]);
function setLanguage(zh) {
  root.lang = zh ? 'zh-CN' : 'en';
  localized.forEach(([el, english]) => {
    el.textContent = zh ? el.dataset.zh : english;
    el.lang = root.lang;
  });
  nav.setAttribute('aria-label', zh ? '页面导航' : 'Sections');
  theme.setAttribute('aria-label', zh ? '深色模式' : 'Dark mode');
  toggle.setAttribute('aria-label', zh ? '导航菜单' : 'Menu');
  figureViewer.querySelector('button').setAttribute('aria-label', zh ? '关闭' : 'Close');
  for (const figure of document.querySelectorAll('.figure')) {
    const name = figure.closest('article').id;
    figure.setAttribute('aria-label', zh ? '放大 ' + name + ' 论文插图' : 'Enlarge ' + name + ' figure');
  }
  highlight();
}
try {
  if (localStorage.getItem('language') === 'zh-CN') setLanguage(true);
} catch {}
find('#language').addEventListener('click', () => {
  setLanguage(!isChinese());
  remember('language', root.lang);
});

for (const button of document.querySelectorAll('.copy')) {
  const label = button.querySelector('span');
  const citation = button.nextElementSibling;
  let timer;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(citation.textContent);
      label.textContent = isChinese() ? '已复制' : 'Copied';
    } catch {
      // Local files and restrictive browsers may require manual copying.
      const range = document.createRange();
      range.selectNodeContents(citation);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      label.textContent = isChinese() ? '已选中，请复制' : 'Selected · copy manually';
    }
    clearTimeout(timer);
    timer = setTimeout(() => label.textContent = isChinese() ? '复制' : 'Copy', 2500);
  });
}

if (figureViewer.showModal) {
  const image = figureViewer.querySelector('img');
  for (const figure of document.querySelectorAll('.figure')) {
    figure.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const paper = figure.closest('article');
      image.src = figure.href;
      image.alt = figure.querySelector('img').alt;
      find('#figure-title').textContent = paper.querySelector('h3').textContent;
      find('#figure-caption').textContent = paper.querySelector('.caption').textContent;
      figureViewer.showModal();
    });
  }
  figureViewer.querySelector('button').addEventListener('click', () => figureViewer.close());
  figureViewer.addEventListener('click', event => {
    if (event.target !== figureViewer) return;
    const bounds = figureViewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) figureViewer.close();
  });
}
