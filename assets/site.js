const root = document.documentElement;
const theme = document.querySelector('#theme');
theme.hidden = false;
theme.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  theme.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
  try { localStorage.setItem('chr-theme', root.dataset.theme); }
  catch (error) { console.info('Theme preference not saved:', error.name); }
});

// The header stays pinned: it steps away while reading downwards and returns on the first
// scroll up, at the top of the page, or whenever focus moves into it.
const mast = document.querySelector('.mast');
let lastY = scrollY;
let queued = false;
function settleMast() {
  queued = false;
  const y = Math.max(0, scrollY);
  if (y <= mast.offsetHeight) {
    mast.dataset.away = 'false';
    lastY = y;
  } else if (Math.abs(y - lastY) >= 8) {
    mast.dataset.away = String(y > lastY && !mast.contains(document.activeElement));
    lastY = y;
  }
}
addEventListener('scroll', () => {
  if (!queued) { queued = true; requestAnimationFrame(settleMast); }
}, { passive: true });
mast.addEventListener('focusin', () => { mast.dataset.away = 'false'; });

// The homepage composition only moves while it is on screen.
const print = document.querySelector('.print');
if (print && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => print.classList.toggle('is-idle', !entry.isIntersecting)).observe(print);
}

const toc = document.querySelector('.toc');
if (toc) {
  const headings = document.querySelectorAll('.prose h2[id], .prose h3[id]');
  for (const heading of headings) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#' + encodeURIComponent(heading.id);
    link.textContent = heading.textContent;
    item.append(link);
    toc.querySelector('ol').append(item);
  }
  toc.hidden = headings.length === 0;
}

// One index searches articles and case studies with the same rules. Categories and tags are
// links whose addresses always describe the state they lead to; script applies them in place.
// Every condition is visible and in the URL, and clearing resets all of them together.
const finder = document.querySelector('.finder');
if (finder) {
  const clean = value => value.normalize('NFKC').toLowerCase().trim();
  const search = finder.querySelector('#q');
  const categoryLinks = Array.from(finder.querySelectorAll('a[data-category]'));
  const tagLinks = Array.from(finder.querySelectorAll('a[data-tag]'));
  const known = tagLinks.map(link => link.dataset.tag);
  const empty = document.querySelector('#empty');
  const status = document.querySelector('#status');
  const entries = Array.from(document.querySelectorAll('[data-entry]'), element => ({
    element,
    category: element.dataset.category,
    tags: JSON.parse(element.dataset.tags),
    text: clean(element.dataset.search),
  }));

  // Older links carry a single ?tag= or ?category=. Values without a matching link are
  // dropped, so no condition can stay active without being shown.
  const params = new URLSearchParams(location.search);
  const asked = params.get('category') || '';
  const state = {
    q: params.get('q') || '',
    category: categoryLinks.some(link => link.dataset.category === asked) ? asked : '',
    tags: known.filter(tag => params.getAll('tag').includes(tag)),
  };
  search.value = state.q;

  const address = ({ q, category, tags }) => {
    const query = new URLSearchParams();
    if (q) query.set('q', q);
    if (category) query.set('category', category);
    for (const tag of tags) query.append('tag', tag);
    const text = query.toString();
    return location.pathname + (text ? '?' + text : '');
  };
  const toggled = tag => state.tags.includes(tag)
    ? state.tags.filter(chosen => chosen !== tag)
    : known.filter(item => item === tag || state.tags.includes(item));

  let announce;
  function render({ speak = true } = {}) {
    state.q = search.value.trim();
    const terms = clean(state.q).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const entry of entries) {
      const match = terms.every(term => entry.text.includes(term)) &&
        (!state.category || entry.category === state.category) &&
        state.tags.every(tag => entry.tags.includes(tag));
      entry.element.hidden = !match;
      if (match) visible++;
    }
    for (const link of categoryLinks) {
      link.setAttribute('aria-current', String(link.dataset.category === state.category));
      link.href = address({ ...state, category: link.dataset.category });
    }
    for (const link of tagLinks) {
      link.setAttribute('aria-current', String(state.tags.includes(link.dataset.tag)));
      link.href = address({ ...state, tags: toggled(link.dataset.tag) });
    }
    const active = Boolean(state.q || state.category || state.tags.length);
    finder.dataset.active = String(active);
    empty.hidden = visible !== 0;
    history.replaceState(history.state, '', address(state) + location.hash);
    if (speak) {
      clearTimeout(announce);
      announce = setTimeout(() => {
        status.textContent = !active ? '顯示全部文章' : visible ? `${visible} 篇符合條件` : '沒有符合條件的文章';
      }, 400);
    }
  }

  function clear() {
    search.value = '';
    state.category = '';
    state.tags = [];
    render();
    search.focus();
  }

  // A plain click applies the filter in place; modified clicks open the link's address as usual.
  finder.addEventListener('click', event => {
    const link = event.target.closest('a[data-category], a[data-tag]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if ('category' in link.dataset) state.category = link.dataset.category;
    else state.tags = toggled(link.dataset.tag);
    render();
  });
  search.addEventListener('input', () => render());
  finder.addEventListener('submit', event => { event.preventDefault(); render(); });
  for (const button of document.querySelectorAll('[data-clear]')) button.addEventListener('click', clear);
  finder.hidden = false;
  render({ speak: false });
}

// Footer content appears once the reader reaches the end of the page.
// Without JavaScript it is simply visible.
const footer = document.querySelector('body > footer');
const showFooter = () => {
  footer.dataset.reveal = 'shown';
  removeEventListener('scroll', revealAtEnd);
  removeEventListener('resize', revealAtEnd);
};
function revealAtEnd() {
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) showFooter();
}
footer.dataset.reveal = 'pending';
footer.addEventListener('focusin', showFooter, { once: true });
addEventListener('scroll', revealAtEnd, { passive: true });
addEventListener('resize', revealAtEnd, { passive: true });
revealAtEnd();
