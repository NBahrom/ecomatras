/* Подключить в старом index.php перед </body>: <script src="/banner.js"></script>
   Считает звонки и заявки на старом сайте; в варианте "banner" показывает плашку. */
(function(){
  var ID=33006284, m=document.cookie.match(/(?:^|; )eco_ab=(\w+)/), v=m?m[1]:'old';
  if(/[?&]ab=banner/.test(location.search)) v='banner';
  function ymc(){ if(window.ym) window.ym.apply(null,[ID].concat([].slice.call(arguments))); }
  function goal(n){ ymc('reachGoal',n); }
  ymc('params',{ab:v});
  document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('a[href^="tel:"]'); if(a) goal('call'); });
  function watch(d){ d.addEventListener('submit',function(e){ if(!e.defaultPrevented) goal('lead'); }); }
  watch(document);
  document.addEventListener('load',function(e){ // всплывающие формы заказа
    if(e.target.tagName==='IFRAME'){ try{ if(/Forma_/.test(e.target.contentWindow.location.pathname)) watch(e.target.contentDocument); }catch(x){} }
  },true);
  if(v!=='banner') return;

  var P=530000, S=[[80,190],[90,200],[120,200],[140,200],[160,200],[180,200],[200,200]];
  var b=document.createElement('div'); b.id='ecoBar';
  b.innerHTML='<style>#ecoBar{position:fixed;left:0;right:0;bottom:0;z-index:99990;background:#12463a;color:#fff;font:600 1em/1.3 Arial,sans-serif;padding:.75em 1em;display:flex;flex-wrap:wrap;gap:.6em 1.2em;align-items:center;justify-content:center;box-sizing:border-box;box-shadow:0 -.2em 1em #0005}#ecoBar select{font:inherit;height:2.7em;border-radius:.5em;border:0;padding:0 .5em;background:#fff;color:#14231e}#ecoBar b{font-size:1.35em;white-space:nowrap}#ecoBar a{display:inline-block;padding:.8em 1.3em;border-radius:.5em;background:#a9cf46;color:#10261f;text-decoration:none}#ecoBar a+a{background:#fff}#ecoBar i{font-style:normal;color:#c9e67c}</style>'+
    '<i>Скидки до 40%</i><label>Размер <select>'+S.map(function(s){return '<option value="'+s[0]*s[1]/10000+'"'+(s[0]===160?' selected':'')+'>'+s[0]+' × '+s[1]+'</option>';}).join('')+'</select></label><span>от <b></b></span><span><a href="tel:+998935051455">Позвонить</a> <a href="#" data-o>Заказать</a></span>';
  document.body.appendChild(b);
  // у старой страницы нет viewport, на телефоне она уменьшена — плашку увеличиваем обратно
  function fit(){ var k=Math.max(1,document.documentElement.clientWidth/Math.min(screen.width,window.outerWidth||screen.width)); b.style.fontSize=17*k+'px'; document.body.style.paddingBottom=b.offsetHeight+'px'; }
  var s=b.querySelector('select'), out=b.querySelector('b');
  function price(){ out.textContent=(Math.round(P*s.value/1000)*1000).toLocaleString('ru-RU')+' сум'; }
  s.onchange=price; price(); fit(); window.addEventListener('resize',fit);
  b.querySelector('[data-o]').onclick=function(e){ e.preventDefault(); var f=document.forms.FormUp; window.scrollTo(0,0); f.Name.focus(); };
})();
