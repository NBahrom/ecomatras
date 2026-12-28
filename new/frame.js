// Собирает изолированное окно для баннера из кода. Используют и сайт, и предпросмотр в админке.
window.ecoFrame = {
  // убирает ``` и пояснения вокруг кода, если их скопировали вместе с ним
  clean(t) {
    t = String(t || '');
    const m = t.match(/```[a-z]*\s*\n([\s\S]*?)```/i);
    return (m ? m[1] : t).trim();
  },
  phoneText(p) {
    const d = String(p || '').replace(/\D/g, '');
    return d.length === 12 && d.startsWith('998') ? `+998 ${d.slice(3, 5)} ${d.slice(5, 8)}-${d.slice(8, 10)}-${d.slice(10)}` : String(p || '');
  },
  // v: {base, phone, price, end}
  html(code, v) {
    const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
    const body = this.clean(code)
      .replace(/\{\{\s*phone\s*\}\}/g, () => esc(this.phoneText(v.phone)))
      .replace(/\{\{\s*price_from\s*\}\}/g, () => esc(v.price));
    return `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${esc(v.base)}">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src https: http: data: blob:;media-src https: data:;style-src 'unsafe-inline' https://fonts.googleapis.com;font-src https://fonts.gstatic.com data:;script-src 'unsafe-inline';form-action 'none'">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geologica:wght@600;700&family=Golos+Text:wght@400;500;600;700&display=swap">
<style>*{box-sizing:border-box}html,body{margin:0;overflow:hidden}body{display:flow-root;font:18px/1.5 "Golos Text",Arial,sans-serif}img{max-width:100%}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}</style></head><body>${body}
<script>{
const end=${Number(v.end) || 0},send=m=>parent.postMessage(m,'*'),size=()=>send({eco:'h',h:Math.ceil(document.body.getBoundingClientRect().height)});
new ResizeObserver(size).observe(document.body);addEventListener('load',size);size();
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a');if(!a)return;e.preventDefault();send({eco:'go',href:a.getAttribute('href')||''})},true);
const p=n=>String(n).padStart(2,'0'),w=n=>n%10===1&&n%100!==11?'день':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'дня':'дней';
const tick=()=>{const t=Math.floor((end-Date.now())/1000),d=t/86400|0;document.querySelectorAll('[data-timer]').forEach(x=>{x.textContent=t>0?(d?d+' '+w(d)+' ':'')+[t%86400/3600|0,t%3600/60|0,t%60].map(p).join(':'):''});document.querySelectorAll('[data-sale]').forEach(x=>x.style.display=t>0?'':'none')};
tick();setInterval(tick,1000);
}<\/script></body></html>`;
  },
  // создаёт iframe без доступа к сайту; onGo получает адрес нажатой ссылки
  mount(box, code, v, onGo) {
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.title = 'Баннер';
    f.style.cssText = 'display:block;width:100%;border:0;height:600px';
    addEventListener('message', e => {
      if (e.source !== f.contentWindow || !e.data) return;
      if (e.data.eco === 'h') f.style.height = Math.min(1100, Math.max(200, Number(e.data.h) || 0)) + 'px';
      if (e.data.eco === 'go' && onGo) onGo(String(e.data.href));
    });
    f.srcdoc = this.html(code, v);
    box.append(f);
    return f;
  }
};
