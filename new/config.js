// Всё, что меняется на сайте: цены за м², модели, размеры, счётчики.
window.ECO = {
  metrika: 33006284,
  gtm: 'GTM-PFQ357Q5',
  map: {lat: 41.342447, lon: 69.230793, zoom: 16}, // улица Сагбан, 186
  form: '/index.php', // старый обработчик заявок

  // Таймер акции. Считает до этой даты и времени (Ташкент, +05:00), потом исчезает сам.
  // Поставьте дату, когда скидки действительно закончатся, и не забудьте после неё поменять цены.
  sale: {end:'2026-12-31T23:59:59+05:00', label:'До конца скидок осталось', bar:'Скидки до 40%, осталось'},

  // Оформление главного экрана: 'newyear' — ёлка, снег, подарки; '' — без украшений
  season: 'newyear',
  bannerSeconds: 7,
  // Баннеры главного экрана, по порядку. on:false — выключить.
  // from/to — даты показа 'ГГГГ-ММ-ДД', можно не указывать. photo:true — обычное фото в рамке.
  banners: [
    {on:true, title:'Новогодние скидки до 40%', text:'Обновите спальню к празднику. Доставим матрас до 3 дней.', button:'Выбрать матрас', link:'#catalog', image:'img/banner-latex.webp', alt:'Матрас Bio-Latex в разрезе', tag:'−40%', timer:true, from:'', to:'2026-12-31'},
    {on:true, title:'Матрас сейчас, оплата частями', text:'Рассрочка через Uzum Nasiya и Zoodpay. Подскажем условия по телефону.', button:'Узнать условия', link:'#contacts', image:'img/banner-visco.webp', alt:'Матрас Visco Memory в разрезе', tag:'', from:'', to:''},
    {on:true, title:'Полежите на матрасе до покупки', text:'Шоурум на улице Сагбан, 186. Поможем сравнить модели и подобрать жёсткость.', button:'Как нас найти', link:'#shop', image:'img/showroom.jpg', alt:'Шоурум Ecomatras', photo:true, tag:'', from:'', to:''}
  ],
  sizes: [[80,190],[90,200],[120,200],[140,200],[160,200],[180,200],[200,200]],
  models: [
    {name:'Medium Econom', img:'medium-mf2', type:['spring'], old:640000, now:550000, about:'Независимые пружины по цене эконом', spec:['Немецкий поролон 2 см','Синтетический чехол','Гарантия 5 лет']},
    {name:'Strong', img:'strong', type:['spring'], old:770000, now:530000, about:'Классический блок пружин с войлоком', spec:['Нагрузка до 100 кг','Жаккардовый чехол','Гарантия 3 года']},
    // ↓ на старом сайте у Baby Soft, Visco Memory и Cloud Memory нет пометки «/м²» — подтвердить у владельца
    {name:'Baby Soft', img:'baby-soft', type:['spring'], old:1250000, now:800000, about:'Независимые пружины и мягкий слой', spec:['Немецкий поролон 2 см','Усиленный край','Гарантия 5 лет']},
    {name:'Medium MF2', img:'medium-mf2', type:['spring'], old:1220000, now:900000, about:'Независимые пружины, жаккард', spec:['Немецкий поролон 2 см','Жаккардовый чехол','Гарантия 5 лет']},
    {name:'Visco Memory', img:'visco', type:['spring','memory'], old:2850000, now:1700000, about:'Пружины и слой с эффектом памяти', spec:['Мемориформ 5 см','Жаккардовый чехол','Гарантия 7 лет']},
    {name:'Bio-Latex MF4', img:'bio-latex', type:['spring','latex'], old:3000000, now:1800000, about:'Пружины и натуральный латекс', spec:['Латекс 4 см','Жаккардовый чехол','Гарантия 7 лет']},
    {name:'Cloud Memory', img:'cloud-memory', type:['foam','memory'], old:3200000, now:1900000, about:'Без пружин, средняя жёсткость', spec:['Два слоя поролона','Нагрузка до 130 кг','Гарантия 5 лет']},
    {name:'Cloud Latex', img:'cloud-latex', type:['spring','latex'], old:3500000, now:2100000, about:'Два блока независимых пружин', spec:['Дополнительный блок Pocket Mini 4 см','Жаккардовый чехол','Гарантия 7 лет']},
    {name:'Cloud', img:'cloud', type:['foam'], about:'Без пружин, средняя жёсткость', spec:['Два слоя поролона','Нагрузка до 120 кг','Гарантия 5 лет']}
  ],
  // Новинки сезона: первая показывается крупно (для неё нужна картинка big)
  novelty: [{name:'Visco Memory', big:'img/banner-visco.webp', hit:true}, {name:'Strong', hit:true}, {name:'Medium MF2', hit:true}],
  extras: [
    {name:'Постельное бельё и наматрасники', img:'cover', about:'Ткань супер-сатин'},
    {name:'Ортопедическая подушка Visco', img:'pillow-visco', about:'Чехол из бамбука, сделано в Турции'},
    {name:'Подушка Latex', img:'pillow-latex', about:'Чехол супер-сатин, 65 × 45 см'},
    {name:'Подушка Холофайбер', img:'pillow-hollow', about:'Чехол супер-сатин, 65 × 45 см'}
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
