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

// One index searches articles and case studies with the same rules. Every condition
// lives in a visible control and in the URL; clearing resets all of them together.
const finder = document.querySelector('.finder');
if (finder) {
  const clean = value => value.normalize('NFKC').toLowerCase().trim();
  const search = finder.elements.q;
  const radios = Array.from(finder.querySelectorAll('input[name="category"]'));
  const boxes = Array.from(finder.querySelectorAll('input[name="tag"]'));
  const empty = document.querySelector('#empty');
  const status = document.querySelector('#status');
  const entries = Array.from(document.querySelectorAll('[data-entry]'), element => ({
    element,
    category: element.dataset.category,
    tags: JSON.parse(element.dataset.tags),
    text: clean(element.dataset.search),
  }));
  const keys = ['q', 'category', 'tag'];

  // Older links carry a single ?tag= or ?category=. Values without a matching control are
  // dropped, so no condition can stay active without being shown.
  const params = new URLSearchParams(location.search);
  search.value = params.get('q') || '';
  const category = params.get('category') || '';
  const knownCategory = radios.some(radio => radio.value === category) ? category : '';
  for (const radio of radios) radio.checked = radio.value === knownCategory;
  const wanted = params.getAll('tag');
  for (const box of boxes) box.checked = wanted.includes(box.value);

  let announce;
  function apply({ updateUrl = true, speak = true } = {}) {
    const q = search.value.trim();
    const terms = clean(q).split(/\s+/).filter(Boolean);
    const chosen = radios.find(radio => radio.checked)?.value || '';
    const tags = boxes.filter(box => box.checked).map(box => box.value);
    let visible = 0;
    for (const entry of entries) {
      const match = terms.every(term => entry.text.includes(term)) &&
        (!chosen || entry.category === chosen) &&
        tags.every(tag => entry.tags.includes(tag));
      entry.element.hidden = !match;
      if (match) visible++;
    }
    const active = Boolean(q || chosen || tags.length);
    finder.dataset.active = String(active);
    empty.hidden = visible !== 0;
    if (speak) {
      clearTimeout(announce);
      announce = setTimeout(() => {
        status.textContent = !active ? '顯示全部文章' : visible ? `${visible} 篇符合條件` : '沒有符合條件的文章';
      }, 400);
    }
    if (updateUrl) {
      const url = new URL(location.href);
      for (const key of keys) url.searchParams.delete(key);
      if (q) url.searchParams.set('q', q);
      if (chosen) url.searchParams.set('category', chosen);
      for (const tag of tags) url.searchParams.append('tag', tag);
      history.replaceState(history.state, '', url);
    }
  }

  function clear() {
    search.value = '';
    for (const radio of radios) radio.checked = radio.value === '';
    for (const box of boxes) box.checked = false;
    apply();
    search.focus();
  }

  finder.hidden = false;
  apply({ speak: false });
  finder.addEventListener('input', () => apply());
  finder.addEventListener('submit', event => { event.preventDefault(); apply(); });
  for (const button of document.querySelectorAll('[data-clear]')) button.addEventListener('click', clear);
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
