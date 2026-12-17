import content from '../src/data/content.json';

const params = new URLSearchParams(location.search);
const preview = JSON.parse(sessionStorage.getItem('preview-data') || 'null');
if (preview) Object.assign(content, preview);
const card = params.has('card');
document.title = content.profile.name + ' · ' + content.profile.title + (card ? ' | 명함' : '');
if (card) await import('../src/card/main.tsx');
else await import('../src/apply/published.tsx');

document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || link.origin !== location.origin || !['/', '/card/'].includes(link.pathname)) return;
  event.preventDefault();
  parent.postMessage({ view: link.pathname === '/' ? 'site' : 'card' }, location.origin);
});
function onReady() {
  document.fonts.ready.then(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
    if (location.hash === '#career') document.querySelectorAll('.responsibilities').forEach(el => el.open = true);
    if (params.has('scroll')) scrollTo({top:Number(params.get('scroll')),behavior:'instant'});
  });
}
if (document.querySelector('h1')) onReady();
else {
  const ready = new MutationObserver(() => {
    if (!document.querySelector('h1')) return;
    ready.disconnect();
    onReady();
  });
  ready.observe(document.body, { childList: true, subtree: true });
}
