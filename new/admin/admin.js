{
const A = window.ADMIN, D = JSON.parse(JSON.stringify(window.ECO)), app = document.getElementById('app');
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const nf = n => Math.round(n || 0).toLocaleString('ru-RU');
let tab = 'banner', dirty = false, version = A.version, open = new Set(), pvWidth = 'desk';
const TABS = [['banner', 'Баннер'], ['models', 'Матрасы'], ['sizes', 'Размеры и цены «от»'], ['extras', 'Подушки и бельё'], ['sale', 'Таймер скидок'], ['contacts', 'Контакты и цифры'], ['safe', 'Копии и пароль']];
const TYPES = [['spring', 'Пружинный'], ['latex', 'Латекс'], ['memory', 'Мемориформ'], ['foam', 'Без пружин']];

// ---------- поля: data-p — путь к значению в настройках ----------
const get = p => p.split('.').reduce((o, k) => o?.[k], D);
const set = (p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((o, x) => o[x] ??= {}, D)[l] = v; };
let uid = 0;
const F = (label, p, o = {}) => { const id = 'f' + (++uid); return `<div class="${o.wide ? 'wide' : ''}"><label for="${id}">${label}</label><input id="${id}" data-p="${p}" ${o.num ? 'type="number" inputmode="numeric" min="0" data-num' : `type="${o.type || 'text'}"`} ${o.float ? 'data-float step="any"' : ''} value="${esc(o.num && !get(p) ? '' : get(p))}" placeholder="${esc(o.ph || '')}" ${o.attr || ''}></div>`; };
const T = (label, p, o = {}) => { const id = 'f' + (++uid), v = get(p); return `<div class="wide"><label for="${id}">${label}</label><textarea id="${id}" data-p="${p}" rows="${o.rows || 3}" ${o.lines ? 'data-lines' : ''}>${esc(o.lines ? (v || []).join('\n') : v)}</textarea></div>`; };
const S = (label, p, list, o = {}) => { const id = 'f' + (++uid); return `<div class="${o.wide ? 'wide' : ''}"><label for="${id}">${label}</label><select id="${id}" data-p="${p}" ${o.redraw ? 'data-redraw' : ''}>${list.map(x => `<option value="${esc(x[0])}" ${String(get(p) ?? '') === x[0] ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select></div>`; };
const K = (label, p, o = {}) => `<label class="ck"><input type="checkbox" data-p="${p}" ${get(p) ? 'checked' : ''} ${o.redraw ? 'data-redraw' : ''}>${label}</label>`;
const P = (label, p, dark) => `<div class="wide"><label>${label}</label><div class="photo ${dark ? 'dark' : ''}">${get(p) ? `<img src="../${esc(get(p))}" alt="">` : '<span class="none">Фото нет</span>'}<label class="up">Загрузить фото<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-up="${p}"></label>${get(p) ? `<button type="button" class="del" data-do="nopic" data-a="${p}">Убрать</button>` : ''}</div></div>`;
const tools = (list, i, what) => `<div class="line"><button type="button" data-do="move" data-a="${list}" data-i="${i}" data-n="-1" ${i ? '' : 'disabled'}>Выше</button><button type="button" data-do="move" data-a="${list}" data-i="${i}" data-n="1" ${i < D[list].length - 1 ? '' : 'disabled'}>Ниже</button><button type="button" class="del sp" data-do="del" data-a="${list}" data-i="${i}">Удалить ${what}</button></div>`;
const item = (key, on, img, title, sub, body) => `<details class="item ${on ? '' : 'off'}" data-key="${key}" ${open.has(key) ? 'open' : ''}><summary>${img ? `<img src="../${esc(img)}" alt="">` : ''}<span><b>${esc(title)}</b><small>${sub}</small></span></summary><div class="in">${body}</div></details>`;

// ---------- расчёты ----------
const cost = (m, s) => { const o = m.prices?.[s.w + 'x' + s.l]; return o?.now ? o.now : Math.round(m.now * s.w * s.l / 1e7) * 1000; };
const auto = s => { const l = D.models.filter(m => m.on !== false).map(m => cost(m, s)).filter(Boolean); return l.length ? Math.min(...l) : 0; };
const pct = m => m.old > m.now && m.now ? Math.floor(100 - m.now / m.old * 100 + 1e-9) : 0;
const dates = b => { const t = new Date().toLocaleDateString('sv'); return b.on === false ? 'Выключен' : b.to && b.to < t ? 'Срок показа закончился ' + b.to.split('-').reverse().join('.') : b.from && b.from > t ? 'Появится ' + b.from.split('-').reverse().join('.') : b.to ? 'Показывается до ' + b.to.split('-').reverse().join('.') : 'Показывается'; };
const live = () => D.codes.some(b => b.code && dates(b).startsWith('Показ'));
const frameVars = () => { const s = D.sizes.find(s => s.w === 160) || D.sizes[0], n = s ? s.from || auto(s) : 0; return { base: new URL('../', location.href).href, phone: D.phone, price: n ? nf(n) + '\u00a0сум' : '', end: Date.parse(D.sale.end || '') }; };

// ---------- задание для ИИ ----------
let wish = '';
const task = () => {
  const base = new URL('../', location.href).href, v = frameVars(), pics = [...new Set(['img/banner-latex.webp', 'img/banner-visco.webp', 'img/showroom.jpg', 'img/showroom2.jpg', ...D.models.map(m => m.img), ...D.models.map(m => m.big), ...D.banners.map(b => b.image)])].filter(Boolean);
  return `Сделай рекламный баннер для главного экрана сайта. Ниже правила, соблюдай их все: код вставят на сайт без правок.

ЧТО НУЖНО
${wish.trim() || '(опишите здесь тему, сезон, акцию и текст баннера)'}

О МАГАЗИНЕ
Ecomatras, матрасы от производителя в Ташкенте. Покупатели в основном старше 30 лет, больше половины смотрят с телефона. Язык баннера русский, если выше не сказано другое.
Не придумывай скидки, цены, подарки, сроки и отзывы, которых нет в этом задании.

ФОРМАТ ОТВЕТА
- Один блок кода и ничего больше: сначала <style>, потом один <section class="b">…</section>, при необходимости в конце <script>.
- Без <html>, <head>, <body>, без внешних библиотек и без подключения файлов. Только HTML, CSS и, если очень нужно, простой JavaScript.
- Весь код короче 30 000 символов. Картинки не вставляй внутрь кода (base64).

РАЗМЕРЫ
- Баннер на всю ширину экрана, от 360 до 1920 px, без горизонтальной прокрутки. Содержимое по центру, не шире 1200 px, поля по бокам от 16 px.
- Высота: на компьютере 560–640 px, на телефоне 560–700 px. Задавай её через min-height в px. Не используй vh, dvh, height:100% и position:fixed.
- Для телефона обязательно сделай @media (max-width: 760px): всё в одну колонку, кнопка на всю ширину.
- Снизу оставь 60 px без текста и кнопок: там переключатель баннеров.

ТЕКСТ И КНОПКИ
- Заголовок 40–64 px на компьютере и 32–40 px на телефоне, не длиннее 6 слов. Обычный текст не мельче 18 px. Высокий контраст с фоном.
- Шрифты уже подключены: заголовки font-family: Geologica, Arial, sans-serif; текст "Golos Text", Arial, sans-serif.
- Одна главная кнопка, высота от 56 px. Все ссылки обычные <a href="…">. Разрешены только адреса:
  #catalog каталог, #new новинки, #shop шоурум, #tech технологии, #contacts форма заявки, #map карта, tel: позвонить.
- Не делай формы и поля ввода, они не будут работать.

ЧТО САЙТ ПОДСТАВИТ САМ
- {{phone}} номер телефона магазина
- {{price_from}} цена «от» за матрас ${D.sizes.find(s => s.w === 160) ? '160 × 200' : ''} (сейчас ${v.price || 'не задана'})
- <span data-timer></span> живой таймер до конца скидок. Свой таймер не пиши. Весь блок с таймером оберни в элемент с атрибутом data-sale: он сам исчезнет, когда скидки закончатся.

ЦВЕТА МАГАЗИНА
Тёмно-зелёный #12463a, салатовый #a9cf46, белый, акцентный красный #c62f22. Под сезон можно взять другие, но кнопка должна быть самым заметным местом.

КАРТИНКИ
Можно использовать только эти. Первые две вырезаны, без фона, хорошо смотрятся на цветном; у остальных картинок матрасов белый фон:
${pics.map(p => '- ' + base + p).join('\n')}
Украшения (листья, цветы, снег, узоры) рисуй сам в SVG или CSS. Анимация лёгкая, только transform и opacity.`;
};

// ---------- страницы ----------
const V = {
  banner() {
    const code = D.heroMode === 'code';
    return `<h2>Баннер на главном экране</h2>
<div class="box"><div class="mode">
<label><input type="radio" name="hm" value="standard" ${code ? '' : 'checked'}><b>Обычные баннеры</b><span>Меняете текст, фото и кнопку</span></label>
<label><input type="radio" name="hm" value="code" ${code ? 'checked' : ''}><b>Баннер из кода ИИ</b><span>Любой дизайн под сезон или акцию</span></label></div></div>` + (code ? `
${`<p class="warn" id="nocode" ${live() ? 'hidden' : ''}>Сейчас нет ни одного активного баннера из кода, поэтому на сайте показываются обычные.</p>`}
<div class="box"><h3>Как сделать новый баннер</h3><div class="steps">
<div><label for="wish">Напишите, какой баннер нужен</label><textarea id="wish" rows="3" placeholder="Например: осенний баннер с жёлтыми листьями, заголовок «Тёплая осень с Ecomatras», про рассрочку">${esc(wish)}</textarea>
<div class="chips">${['Осень', 'Навруз', '8 марта', 'Лето', 'Скидки с таймером', 'Рассрочка'].map(c => `<button type="button" data-do="chip" data-a="${c}">${c}</button>`).join('')}</div></div>
<div><p><b>Скопируйте задание и отправьте его любому ИИ</b></p><p class="hint">В задании уже есть все правила: размеры, цвета, ссылки и картинки сайта.</p><div class="line"><button type="button" class="main" data-do="copy">Скопировать задание</button></div><details><summary>Посмотреть задание</summary><textarea class="code" id="task" readonly rows="12" style="margin-top:10px">${esc(task())}</textarea></details></div>
<div><p><b>Вставьте ответ ИИ сюда</b></p><p class="hint">Нажмите «Добавить баннер», вставьте код, проверьте его в предпросмотре и сохраните.</p><div class="line"><button type="button" data-do="addcode">Добавить баннер</button></div></div></div></div>
${D.codes.map((b, i) => item('c' + i, b.on !== false, '', b.name || 'Без названия', b.code ? dates(b) : 'Код ещё не вставлен', `
<div class="row">${F('Название для себя', `codes.${i}.name`)}${F('Показывать с', `codes.${i}.from`, { type: 'date' })}${F('Показывать по', `codes.${i}.to`, { type: 'date' })}</div>${K('Включён', `codes.${i}.on`)}
<div class="wide"><label for="code${i}">Код от ИИ</label><textarea class="code" id="code${i}" data-p="codes.${i}.code" data-code="${i}" spellcheck="false" placeholder="Вставьте сюда весь ответ ИИ">${esc(b.code)}</textarea></div>
<div class="line"><b>Предпросмотр</b><button type="button" data-do="pv" data-a="desk" aria-pressed="${pvWidth === 'desk'}">Компьютер</button><button type="button" data-do="pv" data-a="phone" aria-pressed="${pvWidth === 'phone'}">Телефон</button></div>
<div class="pv" data-pv="${i}"></div><p class="hint">Код работает в отдельном окне и не может изменить остальной сайт. Если что-то не так, опишите это тому же ИИ и вставьте исправленный код.</p>${tools('codes', i, 'баннер')}`)).join('')}` : `
<div class="box"><div class="row">${S('Украшения', 'season', [['newyear', 'Новогодние: ёлка, снег, подарки'], ['', 'Без украшений']])}${F('Секунд на один баннер', 'bannerSeconds', { num: 1 })}</div></div>
${D.banners.map((b, i) => item('b' + i, b.on !== false, b.image, b.title || 'Без заголовка', dates(b), `
${K('Включён', `banners.${i}.on`)}<div class="row">${F('Заголовок', `banners.${i}.title`, { wide: 1 })}${F('Текст', `banners.${i}.text`, { wide: 1 })}${F('Надпись на кнопке', `banners.${i}.button`)}${S('Куда ведёт кнопка', `banners.${i}.link`, [['#catalog', 'Каталог'], ['#contacts', 'Форма заявки'], ['#new', 'Новинки'], ['#shop', 'Шоурум'], ['#map', 'Карта'], ...(/^(#catalog|#contacts|#new|#shop|#map)$/.test(b.link) ? [] : [[b.link, b.link]])])}${F('Красный кружок', `banners.${i}.tag`, { ph: 'например −40%' })}${F('Показывать с', `banners.${i}.from`, { type: 'date' })}${F('Показывать по', `banners.${i}.to`, { type: 'date' })}</div>
<div class="line">${K('Показывать таймер скидок', `banners.${i}.timer`)}${K('Это обычное фото, показать в белой рамке', `banners.${i}.photo`)}</div>${P('Картинка', `banners.${i}.image`, !b.photo)}${tools('banners', i, 'баннер')}`)).join('')}
<div><button type="button" data-do="add" data-a="banners">Добавить баннер</button></div>`);
  },
  models() {
    return `<div class="line"><h2>Матрасы</h2><button type="button" class="main sp" data-do="add" data-a="models">Добавить матрас</button></div>
<p class="hint">Цена указывается за м². Сайт сам умножит её на размер. Если для какого-то размера нужна своя цена, задайте её внизу карточки.</p>
${D.models.map((m, i) => item('m' + i, m.on !== false, m.img, m.name || 'Новый матрас', `<span data-sum="${i}">${sum(m)}</span>`, `
${K('Показывать на сайте', `models.${i}.on`)}
<div class="row">${F('Название', `models.${i}.name`, { wide: 1 })}
${F('Старая цена за м², сум', `models.${i}.old`, { num: 1, attr: `data-calc="old" data-i="${i}"` })}
<div><label for="pc${i}">Скидка, %</label><input id="pc${i}" type="number" inputmode="numeric" min="0" max="95" data-calc="pct" data-i="${i}" value="${pct(m) || ''}"></div>
${F('Цена сейчас за м², сум', `models.${i}.now`, { num: 1, attr: `data-calc="now" data-i="${i}"` })}</div>
<p class="hint">Меняете процент, и цена пересчитается. Меняете цену, и пересчитается процент. Пустая цена покажет «Цена по запросу».</p>
<div class="row">${S('Метка на фото', `models.${i}.badge`, [['discount', 'Процент скидки'], ['hit', 'Хит продаж'], ['new', 'Новинка'], ['text', 'Свой текст'], ['', 'Без метки']], { redraw: 1 })}${m.badge === 'text' ? F('Текст метки', `models.${i}.badgeText`) : ''}
${S('Раздел «Новинки сезона»', `models.${i}.novelty`, [['', 'Не показывать'], ['yes', 'Обычная карточка'], ['lead', 'Крупно, первым']], { redraw: 1 })}${m.novelty ? F('Метка в новинках', `models.${i}.noveltyTag`, { ph: 'например Хит продаж' }) : ''}</div>
<div class="row">${F('Короткое описание', `models.${i}.about`, { wide: 1 })}${T('Характеристики, каждая с новой строки', `models.${i}.spec`, { lines: 1, rows: 4 })}</div>
<div><label>Тип, для фильтра в каталоге</label><div class="line">${TYPES.map(t => `<label class="ck"><input type="checkbox" data-type="${t[0]}" data-i="${i}" ${m.type.includes(t[0]) ? 'checked' : ''}>${t[1]}</label>`).join('')}</div></div>
${P('Фото', `models.${i}.img`)}${m.novelty === 'lead' ? P('Большое фото для новинок, лучше без фона', `models.${i}.big`, 1) : ''}
<details ${Object.keys(m.prices || {}).length ? 'open' : ''}><summary><b>Свои цены для отдельных размеров</b></summary><div class="scroll" style="margin-top:12px"><table><thead><tr><th>Размер</th><th>По площади</th><th>Старая цена, сум</th><th>Цена сейчас, сум</th></tr></thead><tbody>${D.sizes.map(s => { const k = s.w + 'x' + s.l, o = m.prices?.[k] || {}; return `<tr><td>${s.w} × ${s.l}</td><td>${m.now ? nf(Math.round(m.now * s.w * s.l / 1e7) * 1000) : '—'}</td><td><input type="number" inputmode="numeric" min="0" aria-label="Старая цена ${k}" data-sp="old" data-k="${k}" data-i="${i}" value="${o.old || ''}"></td><td><input type="number" inputmode="numeric" min="0" aria-label="Цена сейчас ${k}" data-sp="now" data-k="${k}" data-i="${i}" value="${o.now || ''}"></td></tr>`; }).join('')}</tbody></table></div><p class="hint">Пустое поле: цена считается по площади.</p></details>
${tools('models', i, 'матрас')}`)).join('')}`;
  },
  sizes() {
    return `<h2>Размеры и цены «от»</h2><p class="hint">Эти кнопки покупатель видит в блоке «Выберите размер кровати». Рядом с размером показывается ваша цена «от». Оставьте поле пустым, и сайт сам возьмёт самую низкую цену из каталога.</p>
<div class="box"><div class="scroll"><table class="sz"><thead><tr><th>Ширина, см</th><th>Длина, см</th><th>Цена «от», сум</th><th></th></tr></thead><tbody>${D.sizes.map((s, i) => `<tr><td><input type="number" inputmode="numeric" aria-label="Ширина" data-p="sizes.${i}.w" data-num value="${s.w || ''}"></td><td><input type="number" inputmode="numeric" aria-label="Длина" data-p="sizes.${i}.l" data-num value="${s.l || ''}"></td><td><input type="number" inputmode="numeric" min="0" aria-label="Цена от" data-p="sizes.${i}.from" data-num value="${s.from || ''}" placeholder="сейчас ${nf(auto(s))}"></td><td class="line"><button type="button" data-do="move" data-a="sizes" data-i="${i}" data-n="-1" ${i ? '' : 'disabled'} aria-label="Выше">↑</button><button type="button" data-do="move" data-a="sizes" data-i="${i}" data-n="1" ${i < D.sizes.length - 1 ? '' : 'disabled'} aria-label="Ниже">↓</button><button type="button" class="del" data-do="del" data-a="sizes" data-i="${i}">Удалить</button></td></tr>`).join('')}</tbody></table></div>
<div><button type="button" data-do="add" data-a="sizes">Добавить размер</button></div><div id="low">${low()}</div></div>`;
  },
  extras() {
    return `<div class="line"><h2>Подушки и бельё</h2><button type="button" class="main sp" data-do="add" data-a="extras">Добавить товар</button></div><p class="hint">Показываются в разделе «Новинки сезона» после матрасов.</p>
${D.extras.map((x, i) => item('x' + i, x.on !== false, x.img, x.name || 'Новый товар', x.price ? nf(x.price) + ' сум' : 'Узнать цену', `${K('Показывать на сайте', `extras.${i}.on`)}<div class="row">${F('Название', `extras.${i}.name`, { wide: 1 })}${F('Описание', `extras.${i}.about`, { wide: 1 })}${F('Цена, сум', `extras.${i}.price`, { num: 1, ph: 'пусто: «Узнать цену»' })}</div>${P('Фото', `extras.${i}.img`)}${tools('extras', i, 'товар')}`)).join('')}`;
  },
  sale() {
    return `<h2>Таймер скидок</h2><div class="box"><div class="row"><div><label for="end">Скидки действуют до, время Ташкента</label><input id="end" type="datetime-local" value="${esc((D.sale.end || '').slice(0, 16))}"></div>${F('Текст над таймером в баннере', 'sale.label')}${F('Текст в красной полоске', 'sale.bar')}</div>
<p class="hint">Ставьте дату, когда скидки действительно закончатся. После неё таймер и полоска исчезнут сами, а цены матрасов нужно будет поменять в разделе «Матрасы». Пустая дата выключает таймер.</p></div>`;
  },
  contacts() {
    return `<h2>Контакты и цифры</h2><div class="box"><div class="row">${F('Телефон на всём сайте', 'phone', { type: 'tel', ph: '+998901234567' })}${F('Часы работы', 'hours', { ph: 'Каждый день с 9:00 до 20:00' })}${F('Адрес', 'address', { wide: 1 })}</div>
<h3>Точка на карте</h3><div class="row">${F('Широта', 'map.lat', { float: 1 })}${F('Долгота', 'map.lon', { float: 1 })}</div><p class="hint">В Яндекс Картах нажмите правой кнопкой на дом и выберите «Что здесь?»: первое число широта, второе долгота.</p></div>
<div class="box"><h3>Цифры в разделе «Почему выбирают Ecomatras»</h3><div class="row">${F('Лет на рынке', 'facts.years', { num: 1 })}${F('Довольных покупателей, %', 'facts.happy', { num: 1 })}${F('Доставка до, дней', 'facts.delivery', { num: 1 })}${F('Гарантия до, лет', 'facts.warranty', { num: 1 })}</div></div>`;
  },
  safe() {
    return `<h2>Копии и пароль</h2><div class="box"><h3>Прошлые версии</h3><p class="hint">Перед каждым сохранением старая версия остаётся здесь. Хранятся последние 20.</p>${A.backups.length ? `<div class="line"><select id="bk" aria-label="Версия" style="max-width:300px">${A.backups.map(b => `<option value="${esc(b)}">${b.slice(6, 8)}.${b.slice(4, 6)}.${b.slice(0, 4)}, ${b.slice(9, 11)}:${b.slice(11, 13)}</option>`).join('')}</select><button type="button" data-do="restore">Вернуть эту версию</button></div>` : '<p>Пока нет ни одной.</p>'}</div>
<div class="box"><h3>Сменить пароль</h3><div class="row"><div><label for="p1">Текущий пароль</label><input id="p1" type="password" autocomplete="current-password"></div><div><label for="p2">Новый пароль, от 8 символов</label><input id="p2" type="password" autocomplete="new-password"></div></div><div class="line"><button type="button" data-do="password">Сменить пароль</button><button type="button" class="sp" data-do="logout">Выйти из админки</button></div></div>`;
  }
};
const sum = m => (m.now ? nf(m.now) + ' сум за м²' : 'Цена по запросу') + (pct(m) ? `, скидка ${pct(m)}%` : '') + (m.on === false ? ', скрыт' : '');
const low = () => { const l = D.sizes.filter(s => s.from && auto(s) && s.from < auto(s)); return l.length ? `<p class="warn">Цена «от» ниже самого дешёвого матраса в каталоге: ${l.map(s => `${s.w} × ${s.l} (в каталоге от ${nf(auto(s))})`).join(', ')}. Покупатель не найдёт матрас за эту цену.</p>` : ''; };

// ---------- отрисовка ----------
app.innerHTML = `<div class="top"><strong>Админка Ecomatras</strong><span class="st" id="st"></span><a href="../" target="_blank" rel="noopener">Открыть сайт</a><button type="button" class="main" id="save">Сохранить</button></div><div class="lay"><nav class="menu" id="menu"></nav><div class="page" id="page"></div></div><dialog id="dlg"></dialog>`;
const $ = i => document.getElementById(i);
function draw() {
  uid = 0;
  $('menu').innerHTML = TABS.map(t => `<button type="button" data-tab="${t[0]}" aria-current="${t[0] === tab}">${t[1]}</button>`).join('');
  $('page').innerHTML = V[tab](); previews();
}
function mark(d = true) { dirty = d; $('st').className = 'st' + (d ? ' dirty' : ''); $('st').textContent = d ? 'Есть несохранённые изменения' : ''; }
function toast(t, bad) { document.querySelector('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast' + (bad ? ' bad' : ''); e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), bad ? 7000 : 3200); }
function ask(text, yes) { return new Promise(r => { const d = $('dlg'); d.innerHTML = `<p>${esc(text)}</p><div class="line"><button type="button" value="1" class="main">${esc(yes)}</button><button type="button">Отмена</button></div>`; d.onclick = e => { const b = e.target.closest('button'); if (b) { d.onclose = null; d.close(); r(b.value === '1'); } }; d.onclose = () => r(false); d.showModal(); }); }
function preview(i) {
  const box = document.querySelector(`[data-pv="${i}"]`); if (!box) return;
  const code = ecoFrame.clean(D.codes[i]?.code);
  if (!code || !box.closest('details').open) { box.innerHTML = ''; return; }
  const w = pvWidth === 'phone' ? 390 : 1280, k = Math.min(1, box.clientWidth / w), d = document.createElement('div');
  d.style.cssText = `width:${w}px;zoom:${k}`; box.replaceChildren(d);
  ecoFrame.mount(d, code, frameVars(), h => toast('На сайте эта ссылка откроет: ' + h));
}
const previews = () => { if (tab === 'banner' && D.heroMode === 'code') D.codes.forEach((_, i) => preview(i)); };

// ---------- действия ----------
const NEW = {
  models: () => ({ on: true, name: '', img: '', big: '', badge: 'discount', badgeText: '', novelty: '', noveltyTag: '', prices: {}, type: ['spring'], old: 0, now: 0, about: '', spec: [] }),
  extras: () => ({ on: true, name: '', img: '', price: 0, about: '' }),
  sizes: () => ({ w: 0, l: 200, from: 0 }),
  banners: () => ({ on: true, title: '', text: '', button: 'Выбрать матрас', link: '#catalog', image: 'img/banner-latex.webp', alt: '', photo: false, tag: '', timer: false, from: '', to: '' })
};
const DO = {
  async copy() {
    const t = task(); $('task').value = t;
    try { await navigator.clipboard.writeText(t); } catch { const x = $('task'); x.closest('details').open = true; x.select(); if (!document.execCommand('copy')) return toast('Скопируйте выделенный текст вручную', true); }
    toast(wish.trim() ? 'Задание скопировано. Вставьте его в чат с ИИ' : 'Скопировано, но вы не написали, какой баннер нужен');
  },
  chip(b) { wish = (wish.trim() ? wish.trim() + ', ' : '') + { 'Осень': 'осенний дизайн, тёплые цвета и листья', 'Навруз': 'праздник Навруз, весенние цветы и узоры', '8 марта': '8 марта, нежный весенний дизайн', 'Лето': 'летний дизайн, прохладная ткань ice cold', 'Скидки с таймером': 'про скидки до 40%, с таймером до конца скидок', 'Рассрочка': 'про рассрочку через Uzum Nasiya и Zoodpay' }[b.dataset.a]; $('wish').value = wish; $('task').value = task(); $('wish').focus(); },
  addcode() { D.codes.push({ on: true, name: 'Баннер ' + (D.codes.length + 1), code: '', from: '', to: '' }); const i = D.codes.length - 1; open.add('c' + i); mark(); draw(); $('code' + i).scrollIntoView({ block: 'center' }); $('code' + i).focus({ preventScroll: true }); },
  pv(b) { pvWidth = b.dataset.a; document.querySelectorAll('[data-do=pv]').forEach(x => x.setAttribute('aria-pressed', x.dataset.a === pvWidth)); previews(); },
  add(b) { const l = b.dataset.a; if (l === 'models') D[l].unshift(NEW[l]()); else D[l].push(NEW[l]()); const k = { models: 'm', extras: 'x', banners: 'b' }[l], i = l === 'models' ? 0 : D[l].length - 1; if (l === 'models') open.clear(); if (k) open.add(k + i); mark(); draw(); const f = k ? document.querySelector(`[data-key="${k + i}"] [data-p$=".name"],[data-key="${k + i}"] [data-p$=".title"]`) : document.querySelector(`[data-p="sizes.${i}.w"]`); f?.scrollIntoView({ block: 'center' }); f?.focus({ preventScroll: true }); },
  move(b) { const l = D[b.dataset.a], i = +b.dataset.i, j = i + +b.dataset.n; [l[i], l[j]] = [l[j], l[i]]; const p = { models: 'm', extras: 'x', banners: 'b', codes: 'c' }[b.dataset.a]; if (p) { const a = open.has(p + i), c = open.has(p + j); open[c ? 'add' : 'delete'](p + i); open[a ? 'add' : 'delete'](p + j); } mark(); draw(); },
  async del(b) { const l = b.dataset.a, x = D[l][+b.dataset.i]; if (!await ask(`Удалить «${x.name || x.title || (x.w ? x.w + ' × ' + x.l : 'без названия')}»? Если просто скрыть, данные останутся.`.replace(l === 'sizes' ? / Если.*/ : /^$/, ''), 'Удалить')) return; D[l].splice(+b.dataset.i, 1); open.clear(); mark(); draw(); },
  nopic(b) { set(b.dataset.a, ''); mark(); draw(); },
  async restore() { if (!await ask('Вернуть выбранную версию? Текущая сохранится в списке копий.', 'Вернуть')) return; const f = new FormData(); f.append('name', $('bk').value); const r = await send('restore', f); if (r) { dirty = false; location.reload(); } },
  async password() { const f = new FormData(); f.append('old', $('p1').value); f.append('new', $('p2').value); const r = await send('password', f); if (r) { A.csrf = r.csrf; $('p1').value = $('p2').value = ''; toast('Пароль изменён'); } },
  async logout() { if (dirty && !await ask('Есть несохранённые изменения. Выйти без сохранения?', 'Выйти')) return; if (await send('logout', '')) { dirty = false; location.reload(); } }
};
async function send(what, body) {
  if (A.demo) { toast('Это макет админки: здесь ничего не сохраняется', true); return null; }
  try {
    const r = await fetch('?do=' + what, { method: 'POST', body, headers: { 'X-CSRF': A.csrf, ...(typeof body === 'string' ? { 'Content-Type': 'text/plain' } : {}) } });
    const j = await r.json().catch(() => ({ error: `Хостинг ответил ошибкой ${r.status}. Попробуйте ещё раз.` }));
    if (r.ok && j.ok) return j;
    if (j.error === 'conflict') return { conflict: true };
    toast(j.error || 'Не получилось', true);
  } catch { toast('Нет связи с сайтом. Изменения не сохранены, попробуйте ещё раз', true); }
  return null;
}
async function save(force) {
  $('save').disabled = true;
  const bytes = new TextEncoder().encode(JSON.stringify({ version, force: force === true, data: D })); let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  const r = await send('save', btoa(s)); $('save').disabled = false;
  if (r?.conflict) { if (await ask('Пока вы работали, настройки изменили в другой вкладке или на другом устройстве. Записать ваши поверх?', 'Записать мои')) return save(true); return; }
  if (r) { version = r.version; mark(false); toast('Сохранено. На сайте появится в течение минуты'); }
}
// большие фото уменьшаем прямо в браузере
async function shrink(f) {
  if (f.type === 'image/gif') return f;
  try { const b = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); const o = await new Promise(r => c.toBlob(r, 'image/webp', .86)); return o && o.size < f.size ? o : f; } catch { return f; }
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-tab]'); if (t) { tab = t.dataset.tab; draw(); scrollTo(0, 0); return; }
  const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do](b);
});
$('save').onclick = save;
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') { e.preventDefault(); save(); } });
$('page').addEventListener('toggle', e => { const k = e.target.dataset?.key; if (!k) return; open[e.target.open ? 'add' : 'delete'](k); if (k[0] === 'c') preview(+k.slice(1)); }, true);
let pvt;
$('page').addEventListener('input', e => {
  const x = e.target, d = x.dataset;
  if (x.id === 'wish') { wish = x.value; $('task').value = task(); return; }
  if (x.id === 'end') { D.sale.end = x.value ? x.value.slice(0, 16) + ':00+05:00' : ''; return mark(); }
  if (x.name === 'hm') { D.heroMode = x.value; mark(); return draw(); }
  if (d.type) { const m = D.models[d.i]; m.type = x.checked ? [...m.type, d.type] : m.type.filter(t => t !== d.type); return mark(); }
  if (d.sp) { const m = D.models[d.i]; if (!m.prices || Array.isArray(m.prices)) m.prices = {}; const o = m.prices[d.k] ??= { old: 0, now: 0 }; o[d.sp] = +x.value || 0; if (!o.now && !o.old) delete m.prices[d.k]; return mark(); }
  if (d.p) { set(d.p, x.type === 'checkbox' ? x.checked : 'float' in d ? parseFloat(x.value.replace(',', '.')) || 0 : 'num' in d ? +x.value || 0 : 'lines' in d ? x.value.split('\n').map(s => s.trim()).filter(Boolean) : x.value); mark(); }
  if (d.calc) {
    const m = D.models[d.i], q = c => document.querySelector(`[data-calc="${c}"][data-i="${d.i}"]`);
    if (d.calc === 'pct') { const p = Math.min(95, +x.value || 0); if (m.old) { m.now = Math.floor(m.old * (100 - p) / 100000) * 1000; q('now').value = m.now; } mark(); } else q('pct').value = pct(m) || '';
    document.querySelector(`[data-sum="${d.i}"]`).textContent = sum(m);
  }
  if (d.p?.startsWith('sizes.')) $('low').innerHTML = low();
  if ('code' in d) { const b = D.codes[+d.code]; x.closest('details').querySelector('small').textContent = b.code ? dates(b) : 'Код ещё не вставлен'; $('nocode').hidden = live(); clearTimeout(pvt); pvt = setTimeout(() => preview(+d.code), 500); }
  if ('redraw' in d) { if (d.p.endsWith('.novelty') && x.value === 'lead') { const i = +d.p.split('.')[1]; D.models.forEach((m, j) => { if (j !== i && m.novelty === 'lead') m.novelty = 'yes'; }); } draw(); }
});
$('page').addEventListener('change', async e => {
  const x = e.target, p = x.dataset.up; if (!p || !x.files[0]) return;
  toast('Загружаем фото…'); const f = new FormData(), o = await shrink(x.files[0]); f.append('file', o, 'photo.' + (o.type.split('/')[1] || 'jpg'));
  const r = await send('upload', f); x.value = ''; if (r) { set(p, r.path); mark(); draw(); toast('Фото загружено. Не забудьте сохранить'); }
});
addEventListener('beforeunload', e => { if (dirty) e.preventDefault(); });
for (const k of ['codes', 'banners', 'extras', 'models', 'sizes']) D[k] ??= [];
draw();
}
