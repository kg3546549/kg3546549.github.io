const publicSite = 'https://kg-portfolio.fightinmidnight.com';
function encode(node) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;
  const tag = node.localName;
  const attrs = {};
  for (const key of ['class','id','alt','href','src','lang','aria-expanded','data-drawing','width','height']) {
    if (node.hasAttribute(key)) attrs[key] = node.getAttribute(key);
  }
  if (tag === 'svg') return attrs['data-drawing'] ? ['drawing',attrs,[]] : null;
  if (tag === 'details' && node.open) attrs.open = '';
  return [tag,attrs,Array.from(node.childNodes,encode).filter(Boolean)];
}
function base64(blob) {
  return new Promise((resolve,reject)=>{
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function freezeCopy(root) {
  // Capture only rendered sections. Never serialize the editor state, scripts or unselected projects.
  const copy = root.cloneNode(true);
  copy.querySelectorAll('[hidden],.intro-actions,.work-filters,.expand-glyph,iframe,button.inline-action,.web-skip,.web-mast,[data-export-ignore]').forEach(el=>el.remove());
  for (const link of copy.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (href.startsWith('/') && !href.startsWith('//')) link.href = new URL(href,publicSite).href;
  }
  for (const video of copy.querySelectorAll('video')) {
    const img = new Image();
    img.src = video.poster; img.alt = video.getAttribute('aria-label') || '';
    video.replaceWith(img);
  }
  await Promise.all([...copy.querySelectorAll('img')].map(async img=>{
    img.loading = 'eager';
    if (img.src.startsWith('data:image/webp;base64,')) return;
    if (new URL(img.src).origin !== location.origin) throw Error('외부 이미지는 직접 업로드해 주세요.');
    await img.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1,1440/Math.max(img.naturalWidth,img.naturalHeight));
    canvas.width = Math.max(1, Math.round(img.naturalWidth*scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight*scale));
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    img.src = canvas.toDataURL('image/webp',.9);
  }));
  const tree = encode(copy);
  const { exportPdf } = await import('../src/export/exportPdf');
  return { tree, pdf:await base64(await exportPdf(copy,'portfolio')) };
}
