const icons={pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="m9 5 11 7-11 7z"/>',history:'<path d="M3 12a9 9 0 1 1 3 7M3 5v7h7M12 7v5l4 2"/>',reset:'<path d="M3 12a9 9 0 1 1 3 7M3 5v7h7"/>',up:'<path d="m5 15 7-7 7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>'};
export function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
export function control(label,icon,action){
 const b=node('button','world-control'+(icon?'':' text'));b.type='button';b.setAttribute('aria-label',label);b.title=label;
 if(icon)b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[icon]+'</svg>';else b.textContent=label;
 b.addEventListener('click',action);return b;
}
export function setIcon(b,label,icon){b.setAttribute('aria-label',label);b.title=label;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[icon]+'</svg>'}
