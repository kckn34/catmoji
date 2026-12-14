const art={
info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 7.2v6.1M12 17h.01"/>',
mark:'<g stroke-width="3.3"><path fill="#ff93bc" d="M8 25Q5 7 10 6Q15 5 26 14Q34 12 42 14Q53 4 57 6Q61 9 59 26C70 48 53 57 33 57S-3 48 8 25Z"/><path d="M14 20l-1-7 7 5M48 18l7-5-1 7" fill="#e2528a" stroke="none"/><path d="M21 32v3m24-3v3" stroke-width="5"/><path d="M26 40q3 6 7 0 4 6 7 0M31 37h4l-2 2Z"/><path d="M10 39h6m34 0h6" stroke="#ff538e" stroke-width="4"/></g>',
help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 115 1.5c-.9 1.1-2.3 1-2.3 3M12 17h.01"/>',
heart:'<path d="M20.6 5.7c-2.4-2.6-6.6-2-8.6.8-2-2.8-6.2-3.4-8.6-.8C-.8 10.5 4.3 16 12 21c7.7-5 12.8-10.5 8.6-15.3Z"/>',
expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
undo:'<path d="M4 10h10a6 6 0 0 1 0 12h-2M9 5l-5 5 5 5" transform="translate(0 -1.5)"/>',
redo:'<path d="M4 10h10a6 6 0 0 1 0 12h-2M9 5l-5 5 5 5" transform="translate(24 -1.5) scale(-1 1)"/>',
reset:'<path d="M3 4v6h6M3.5 10a8.5 8.5 0 1 1 1.8 7.2"/>',
dice:'<g transform="rotate(-18 12 12)"><rect x="3" y="3" width="18" height="18" rx="4" fill="white"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/></g>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M3.5 15v3.5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V15"/>',
wa:'<path d="M3 21l1.4-5a9.3 9.3 0 1 1 3.7 3.7L3 21Z"/><path fill="currentColor" stroke="none" d="M7.2 7.8q1.2-1.6 2.2-.7l1.3 2.6q.1.5-1 1.6 1 2.1 3.5 3.1l1.2-1.4q.3-.3 1 0l2.2 1.1q.4.4-.2 1.6-1.4 2.5-5.4.4-2.8-1.4-4.6-4.6-1.1-2 0-3.7"/>',
shirt:'<path fill="#ff91bb" d="M8 3 2 6 1 11l4 1 1-2v11h12V10l1 2 4-1-1-5-6-3q-4 6-8 0Z"/><path fill="#fff" stroke-width="1.3" d="M12 15c-6-4-1-6 0-4 1-2 6 0 0 4Z"/>',
hat:'<path fill="#baa2ff" d="M4 14C3 2 17 1 20 10l1 6q-7 3-17-2Z"/><path fill="#a181ef" d="M4 13q10-3 14 2-13 6-17 2-1-1 3-4Z"/><path d="M10 12q0-5 3-7M11 4h2"/>',
land:'<rect x="2" y="3" width="20" height="18" rx="4" fill="#92dafa"/><circle cx="8" cy="9" r="2.2" fill="#ffdf6f" stroke-width="1.3"/><path fill="#8edd99" d="m2 16 5-3 3 2 6-6 6 6v2q0 4-4 4H6q-4 0-4-4Z"/>',
type:'<path fill="#ffda72" stroke-width="1.8" d="M1 19 6.2 5h4l5 14h-4l-.8-2.8H6L5 19ZM7 13h2.6L8.3 9Z"/><path d="M17 10q5-2 5 2v7m0-5q-6-1-5 3 .6 3 5 .4" stroke-width="2.3"/>',
check:'<path d="m5 12 5 5L20 7" stroke-width="3.5"/>',
back:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>',
down:'<path d="m6 9 6 6 6-6"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',
none:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.7" ry="3.5"/><ellipse cx="9" cy="5" rx="2.7" ry="3.6"/><ellipse cx="15.5" cy="5" rx="2.7" ry="3.6"/><ellipse cx="20.5" cy="10" rx="2.7" ry="3.5"/><path d="M12 10C8 10 1 19 6 21c3 1 4-1 6-1s4 2 6 1c6-2-2-11-6-11Z"/></g>',
star:'<path d="M12 1C10 9 10 10 2 12c8 1 9 3 10 11 2-8 3-9 10-11C15 10 14 9 12 1Z" fill="#ffdf71" stroke-width="1.5"/>',
lines:'<path d="m3 15 6 2M7 5l7 8m4-11 1 7" stroke-width="3"/>'
};
function icon(k){return `<svg viewBox="0 0 ${k==='mark'?'66 62':'24 24'}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="i-${k}">${art[k]}</svg>`}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
document.querySelector('#mark').innerHTML=icon('mark');
document.querySelector('#doodles').innerHTML=['paw','heart','star','paw','star','heart','lines'].map(icon).join('');
