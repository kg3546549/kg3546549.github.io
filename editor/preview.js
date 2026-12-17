import content from '../src/data/content.json';

const params = new URLSearchParams(location.search);
const preview = parent !== window && parent.previewContent;
if (params.has('submission')) document.documentElement.dataset.submission = '';
if (params.has('no-papers')) document.documentElement.dataset.noPapers = '';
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
    if (params.has('submission')) {
      window.makeCopy = async () => {
        const { freezeCopy } = await import('./snapshot.js');
        return freezeCopy(document.querySelector('.portfolio-web'));
      };
    }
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
