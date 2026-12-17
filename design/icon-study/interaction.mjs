import { playDrawing } from '../../src/apply/projectMotion.ts'
import {list,draw} from './figures.mjs'
const board=document.getElementById('geon-icon-study-v2')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const options={size:100,weight:1.65,motion:!motion.matches}
function movement(where){
  if(!motion.matches && options.motion) playDrawing(where)
}
const group=board.querySelector('.collection')
const big=group.querySelector('.big')
const replay=group.querySelector('.playcase')
const gallery=group.querySelector('.gallery')
const samples=list.map((item,i)=>{
  const button=document.createElement('button')
  button.type='button'
  button.className='sample cursor-interaction'
  button.setAttribute('aria-label',item[2])
  const img=document.createElement('span')
  img.className='thumb'
  img.setAttribute('aria-hidden','true')
  img.innerHTML=draw(i)
  const label=document.createElement('span')
  label.className='caption'
  label.textContent=item[1]
  button.append(img,label)
  gallery.append(button)
  button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')movement(img)})
  button.addEventListener('click',()=>choose(i,true))
  return button
})
let picked
function choose(i,play=false){
  const info=list[i]
  if(picked!==i){
    picked=i
    big.innerHTML=draw(i)
    group.querySelector('h2').textContent=info[2]
    group.querySelector('.clue').textContent=info[4]
    group.querySelector('.source-label').textContent=(i<7?'업무':'개인')+' 프로젝트　/　'+info[3]
    samples.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===i)))
  }
  if(play){
    movement(samples[i])
    movement(big)
    window.openai?.setWidgetState?.({modelContent:{project:info[2]},privateContent:{version:2}})?.catch(()=>{})
  }
}
function restore(state){
  const index=state?.privateContent?.version===2?list.findIndex(i=>i[2]===state.modelContent?.project):-1
  if(index>=0)choose(index)
}
function adjust(){
  group.style.setProperty('--weight',options.weight)
  big.style.setProperty('--weight',options.weight*.88)
  replay.hidden=motion.matches||!options.motion
  if(replay.hidden)group.getAnimations({subtree:true}).forEach(a=>a.cancel())
  gallery.querySelectorAll('.thumb').forEach(el=>el.style.width=options.size*.96+'%')
}
replay.addEventListener('click',()=>movement(big))
big.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')movement(big)})
choose(list.findIndex(i=>i[0]==='contactless'))
restore(window.openai?.widgetState)
adjust()
motion.addEventListener('change',adjust)
window.addEventListener('openai:set_globals',e=>restore(e.detail?.globals?.widgetState))
if(globalThis.Tweak){
  const tw=new Tweak({container:board,onChange:adjust})
  tw.addSlider(options,'size',{label:'목록 아이콘 크기',min:75,max:104,unit:'%'})
  tw.addSlider(options,'weight',{label:'선 굵기',min:1.2,max:2.3,step:.05})
  tw.addToggle(options,'motion',{label:'동작 미리보기'})
}
