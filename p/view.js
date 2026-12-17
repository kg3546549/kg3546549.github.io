import '@fontsource-variable/noto-sans-kr';
import '../src/apply/apply.css';
import '../src/apply/portfolio.css';
import '../src/apply/projectArt.css';
import '../src/components/readerDetails.css';
import '../src/components/projectVideo.css';
import './view.css';
import { artwork } from '../src/apply/projectArt';

const allowed = new Set('div span a header footer aside section main article nav h1 h2 h3 h4 h5 h6 p ol ul li dl dt dd img figure figcaption strong em b time small br details summary button address'.split(' '));
function render(node) {
  if (typeof node === 'string') return document.createTextNode(node);
  const [tag,attrs,children] = node;
  if (tag === 'drawing' && Object.hasOwn(artwork,attrs['data-drawing'])) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 160 128');
    svg.setAttribute('class','work-drawing isodraw');
    svg.setAttribute('aria-hidden','true');
    svg.innerHTML = artwork[attrs['data-drawing']];
    return svg;
  }
  const result = document.createElement(allowed.has(tag) ? tag : 'span');
  for (const key of ['class','id','alt','lang','width','height','open','aria-expanded']) {
    if (Object.hasOwn(attrs,key)) result.setAttribute(key,attrs[key]);
  }
  if (tag === 'img' && attrs.src?.startsWith('data:image/webp;base64,')) result.src = attrs.src;
  if (tag === 'a' && /^(https:\/\/|mailto:|#)/.test(attrs.href)) {
    result.href = attrs.href;
    result.rel = 'noopener noreferrer';
    if (attrs.href.startsWith('#')) result.onclick = event => {
      event.preventDefault();
      document.getElementById(attrs.href.slice(1))?.scrollIntoView();
    };
  }
  result.append(...children.map(render));
  return result;
}

async function open() {
  const token = location.hash.slice(1);
  if (!/^[a-zA-Z0-9_-]{43}$/.test(token)) throw Error();
  const raw = Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const hashed = new Uint8Array(await crypto.subtle.digest('SHA-256',raw));
  const credentials = Array.from(hashed,n=>n.toString(16).padStart(2,'0')).join('');
  async function part(index) {
    const res = await fetch('/api/submission?part='+index,{cache:'no-store',redirect:'error',headers:{ Authorization:'Bearer '+credentials }});
    if (!res.ok) throw Error();
    return new Uint8Array(await res.arrayBuffer());
  }
  const first = await part(0);
  if (!first[0] || first[0] > 12) throw Error();
  const rest = await Promise.all(Array.from({length:first[0]-1},(_,i)=>part(i+1)));
  const packed = new Uint8Array(await new Blob([first.subarray(1),...rest]).arrayBuffer());
  const key = await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  const clear = await crypto.subtle.decrypt({name:'AES-GCM', iv:packed.subarray(0,12)},key,packed.subarray(12));
  const end = 4+new DataView(clear).getUint32(0);
  const body = render(JSON.parse(new TextDecoder().decode(clear.slice(4,end))));
  const download = document.createElement('a');
  download.href = URL.createObjectURL(new Blob([clear.slice(end)],{type:'application/pdf'}));
  download.download = 'portfolio.pdf'; download.className = 'copy-download'; download.textContent = 'PDF 다운로드';
  body.querySelector('.feature-copy').append(download);
  for (const btn of body.querySelectorAll('button')) {
    btn.onclick = () => {
      const story = btn.closest('.work-item')?.querySelector('[id$="-story"]');
      if (story) {
        story.hidden = !story.hidden;
        btn.setAttribute('aria-expanded',String(!story.hidden));
      }
    };
  }
  const app = document.querySelector('.apply');
  app.append(body); app.hidden=false;
  document.querySelector('[role=status]').remove();
}
open().catch(()=>{document.querySelector('[role=status]').textContent='제출본을 열 수 없습니다. 전달받은 링크가 정확한지, 아직 유효한지 확인해 주세요.';});
