/** Play a single sequence. Replaying cancels only the affected SVG elements. */
export function playDrawing(where: Element) {
  if (typeof where.animate !== 'function') return
  function act(selector: string, keys: PropertyIndexedKeyframes, ms=880,gap=0,easing='cubic-bezier(.26,.78,.36,1)'){
    where.querySelectorAll(selector).forEach((el,j)=>{
      el.getAnimations().forEach(a=>a.cancel())
      el.animate(keys,{duration:ms,delay:j*gap,easing})
    })
  }
  const move=(name: string, to: string, ms=860)=>act(name,{transform:['translate(0px,0px)',to,'translate(0px,0px)']},ms)
  act('.typing',{transform:['translateY(0)','translateY(-5px)','translateY(0)']},550,108)
  act('.source',{opacity:[1,.25,1]},600)
  move('.float','translateY(-5px)',1100)
  act('.tide',{transform:['none','translate(4px,-4px)','none']},1550,100,'ease-in-out')
  act('.beacon, .rays',{opacity:[1,.15,1,.25,1]},1450,0,'ease-in-out')
  move('.download','translateY(11px)')
  // The badge approaches from the left, pauses as the display changes, then withdraws.
  act('.approach',{transform:['none','translate(43px,12px)','translate(43px,12px)','none'],offset:[0,.34,.73,1]},1500,0,'ease-in-out')
  act('.field',{opacity:[1,.05,0,0,1],offset:[0,.22,.3,.78,1]},1420,35,'linear')
  const confirmation=[0,0,1,1,0,0], stops=[0,.32,.38,.75,.84,1]
  act('.reader-led',{opacity:confirmation.map(v=>1-v),offset:stops},1500,0,'linear')
  act('.approval',{opacity:confirmation,offset:stops},1500,0,'linear')
  act('.wave',{opacity:[.95,.05,1]},690,145)
  move('.receipt','translate(-2px,5px)')
  function sweep(selector: string, start: string, end: string){
    act(selector,{transform:[start,start,end,end],opacity:[0,1,1,0],offset:[0,.09,.88,1]},1150,0,'ease-in-out')
  }
  sweep('.scan','translateY(-19px)','translateY(17px)')
  sweep('.touch-scan','translateY(14px)','translateY(-15px)')
  act('.finger-lines',{stroke:['var(--dk)','var(--sk)','var(--dk)']},1150)
  // Project a rotating door onto the same wall plane. Its hinge never translates.
  const swing=(angle: number)=>{
    const a=angle*Math.PI/180
    return 'matrix('+(.93333*Math.cos(a)-.358*Math.sin(a))+','+(-.35*Math.cos(a)+.98*Math.sin(a))+',0,1,0,0)'
  }
  const ajar='matrix(.64,.2,0,1,0,0)'
  act('.door-leaf',{transform:[ajar,swing(16),swing(0),swing(0),swing(16),ajar],offset:[0,.16,.29,.5,.75,1]},1750,0,'ease-in-out')
  act('.admit',{opacity:[1,0,0,1,1],offset:[0,.18,.36,.45,1]},1750,0,'linear')
  act('.wire',{strokeDasharray:['150 0','12 6','150 0'],strokeDashoffset:['0','-45','-85']},1150)
  act('.route',{strokeDashoffset:['0','-36']},1300)
  act('.cursor',{opacity:[1,0,0,1,1,0,0,1]},1290)
  move('.right','translate(5px,-2px)')
  move('.left','translate(-5px,2px)')
  // Request, reply, selection and inspection follow the same capture.
  act('.tx',{transform:['none','translateX(13px)','translateX(13px)','none'],offset:[0,.21,.72,1]},1550,0,'ease-in-out')
  act('.rx',{transform:['none','none','translateX(-20px)','translateX(-20px)','none'],offset:[0,.21,.4,.72,1]},1550,0,'ease-in-out')
  act('.selected-packet',{opacity:[1,.22,1,1],offset:[0,.28,.42,1]},1550,0,'linear')
  act('.inspect',{transform:['none','none','translate(-15px,12px)','translate(-15px,12px)','none'],offset:[0,.32,.58,.8,1]},1550,0,'ease-in-out')
  act('.payload',{opacity:[1,0,1,0,1],offset:[0,.52,.64,.73,1]},1550,0,'linear')
  act('.pixel',{transform:['translate(0,0)','translate(-8px,-4px)','translate(0,0)'],opacity:[1,.08,1]},720,14)
  move('.travel','translate(0px,9px)')
  act('.hop',{transform:['translateY(0)','translateY(-5px)','translateY(0)']},610,162)
}
