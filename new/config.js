// Начальные настройки сайта. После первого сохранения в админке (new/admin)
// главным становится файл new/data/config.js, а этот остаётся запасным.
window.ECO = {
  metrika: 33006284,
  gtm: 'GTM-PFQ357Q5',
  phone: '+998935051455',
  address: 'Ташкент, улица Сагбан, 186',
  hours: '',
  map: {lat: 41.342447, lon: 69.230793, zoom: 16},
  // Цифры в разделе «Почему выбирают Ecomatras»
  facts: {years: 10, happy: 99, delivery: 3, warranty: 10},
  form: '/index.php', // старый обработчик заявок

  // Таймер акции. Считает до этой даты и времени (Ташкент, +05:00), потом исчезает сам.
  // Поставьте дату, когда скидки действительно закончатся, и не забудьте после неё поменять цены.
  sale: {end:'2026-12-31T23:59:59+05:00', label:'До конца скидок осталось', bar:'Скидки до 40%, осталось'},

  // Что на главном экране: 'standard' — баннеры из списка banners, 'code' — баннеры из кода (codes)
  heroMode: 'standard',
  codes: [], // {on, name, code, from, to}

  // Оформление обычных баннеров: 'newyear' — ёлка, снег, подарки; '' — без украшений
  season: 'newyear',
  bannerSeconds: 7,
  // Баннеры главного экрана, по порядку. on:false — выключить.
  // from/to — даты показа 'ГГГГ-ММ-ДД', можно не указывать. photo:true — обычное фото в рамке.
  banners: [
    {on:true, title:'Новогодние скидки до 40%', text:'Обновите спальню к празднику. Доставим матрас до 3 дней.', button:'Выбрать матрас', link:'#catalog', image:'img/banner-latex.webp', alt:'Матрас Bio-Latex в разрезе', tag:'−40%', timer:true, from:'', to:'2026-12-31'},
    {on:true, title:'Матрас сейчас, оплата частями', text:'Рассрочка через Uzum Nasiya и Zoodpay. Подскажем условия по телефону.', button:'Узнать условия', link:'#contacts', image:'img/banner-visco.webp', alt:'Матрас Visco Memory в разрезе', tag:'', from:'', to:''},
    {on:true, title:'Полежите на матрасе до покупки', text:'Шоурум на улице Сагбан, 186. Поможем сравнить модели и подобрать жёсткость.', button:'Как нас найти', link:'#shop', image:'img/showroom.jpg', alt:'Шоурум Ecomatras', photo:true, tag:'', from:'', to:''}
  ],
  // from — цена «от» для размера. 0 — посчитать самую низкую по каталогу.
  sizes: [{w:80, l:190, from:0}, {w:90, l:200, from:0}, {w:120, l:200, from:0}, {w:140, l:200, from:0}, {w:160, l:200, from:0}, {w:180, l:200, from:0}, {w:200, l:200, from:0}],

  // old/now — цены за м². prices — своя цена для размера: {'160x200': {old:…, now:…}}
  // badge: 'discount' — процент скидки, 'hit' — хит продаж, 'new' — новинка, 'text' — свой текст, '' — без метки
  // novelty: 'lead' — крупно в «Новинках», 'yes' — обычной карточкой, '' — не показывать
  models: [
    {on:true, name:'Medium Econom', img:'img/medium-mf2.jpg', big:'', badge:'discount', badgeText:'', novelty:'', noveltyTag:'', prices:{}, type:['spring'], old:640000, now:550000, about:'Независимые пружины по цене эконом', spec:['Немецкий поролон 2 см','Синтетический чехол','Гарантия 5 лет']},
    {on:true, name:'Strong', img:'img/strong.jpg', big:'', badge:'discount', badgeText:'', novelty:'yes', noveltyTag:'Хит продаж', prices:{}, type:['spring'], old:770000, now:530000, about:'Классический блок пружин с войлоком', spec:['Нагрузка до 100 кг','Жаккардовый чехол','Гарантия 3 года']},
    // ↓ на старом сайте у Baby Soft, Visco Memory и Cloud Memory нет пометки «/м²» — подтвердить у владельца
    {on:true, name:'Baby Soft', img:'img/baby-soft.jpg', big:'', badge:'discount', badgeText:'', novelty:'', noveltyTag:'', prices:{}, type:['spring'], old:1250000, now:800000, about:'Независимые пружины и мягкий слой', spec:['Немецкий поролон 2 см','Усиленный край','Гарантия 5 лет']},
    {on:true, name:'Medium MF2', img:'img/medium-mf2.jpg', big:'', badge:'discount', badgeText:'', novelty:'yes', noveltyTag:'Хит продаж', prices:{}, type:['spring'], old:1220000, now:900000, about:'Независимые пружины, жаккард', spec:['Немецкий поролон 2 см','Жаккардовый чехол','Гарантия 5 лет']},
    {on:true, name:'Visco Memory', img:'img/visco.jpg', big:'img/banner-visco.webp', badge:'discount', badgeText:'', novelty:'lead', noveltyTag:'Хит продаж', prices:{}, type:['spring','memory'], old:2850000, now:1700000, about:'Пружины и слой с эффектом памяти', spec:['Мемориформ 5 см','Жаккардовый чехол','Гарантия 7 лет']},
    {on:true, name:'Bio-Latex MF4', img:'img/bio-latex.jpg', big:'img/banner-latex.webp', badge:'discount', badgeText:'', novelty:'', noveltyTag:'', prices:{}, type:['spring','latex'], old:3000000, now:1800000, about:'Пружины и натуральный латекс', spec:['Латекс 4 см','Жаккардовый чехол','Гарантия 7 лет']},
    {on:true, name:'Cloud Memory', img:'img/cloud-memory.jpg', big:'', badge:'discount', badgeText:'', novelty:'', noveltyTag:'', prices:{}, type:['foam','memory'], old:3200000, now:1900000, about:'Без пружин, средняя жёсткость', spec:['Два слоя поролона','Нагрузка до 130 кг','Гарантия 5 лет']},
    {on:true, name:'Cloud Latex', img:'img/cloud-latex.jpg', big:'', badge:'discount', badgeText:'', novelty:'', noveltyTag:'', prices:{}, type:['spring','latex'], old:3500000, now:2100000, about:'Два блока независимых пружин', spec:['Дополнительный блок Pocket Mini 4 см','Жаккардовый чехол','Гарантия 7 лет']},
    {on:true, name:'Cloud', img:'img/cloud.jpg', big:'', badge:'discount', badgeText:'', novelty:'', noveltyTag:'', prices:{}, type:['foam'], old:0, now:0, about:'Без пружин, средняя жёсткость', spec:['Два слоя поролона','Нагрузка до 120 кг','Гарантия 5 лет']}
  ],
  // Подушки и бельё в «Новинках сезона». price — цена в сумах, 0 — «Узнать цену»
  extras: [
    {on:true, name:'Постельное бельё и наматрасники', img:'img/cover.jpg', price:0, about:'Ткань супер-сатин'},
    {on:true, name:'Ортопедическая подушка Visco', img:'img/pillow-visco.jpg', price:0, about:'Чехол из бамбука, сделано в Турции'},
    {on:true, name:'Подушка Latex', img:'img/pillow-latex.jpg', price:0, about:'Чехол супер-сатин, 65 × 45 см'},
    {on:true, name:'Подушка Холофайбер', img:'img/pillow-hollow.jpg', price:0, about:'Чехол супер-сатин, 65 × 45 см'}
  ],
  // Видео и фото в разделе про шоурум. reel:true — вертикальное, включается само без звука.
  media: [
    {reel:true, video:'https://www.ecomatras.uz/pere-syomka_36j6pgLo.mp4', poster:'img/video-reel.jpg', text:'Ecomatras о матрасах'},
    {image:'img/showroom.jpg', text:'Кровати с матрасами в шоуруме'},
    {video:'https://www.ecomatras.uz/IMG_9087.MP4', poster:'img/video-shop.jpg', text:'Видео из магазина'},
    {image:'img/showroom2.jpg', text:'Зал магазина Ecomatras'},
    {video:'https://www.ecomatras.uz/IMG_9014.MP4', poster:'img/video-range.jpg', text:'Модели и подушки'}
  ]
};
