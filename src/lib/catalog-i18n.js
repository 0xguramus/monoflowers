import { localizeOptions } from './options.js';

// Search words and translated descriptions for products.
// The name itself is never translated: every language shows the name from the admin panel.
// `ka`, `en` and `ru` only help the catalogue search, as long as the product still has the name in `was`.
// `d` is [Georgian description it translates, English, Russian]; an edited description falls back to Georgian.
export const PRODUCT_I18N = {
  '101-black-magic': { was: '101 Black Magic', ka: 'შავი მაგია, 101 ვარდი', en: 'Black Magic, 101 Roses', ru: 'Чёрная магия, 101 роза', d: ['101 წითელი ვარდი შავ შეფუთვაში.', '101 red roses in black wrapping.', '101 красная роза в чёрной упаковке.'] },
  '101-red-basket': { was: '101 Red Basket', ka: '101 წითელი ვარდი კალათაში', en: '101 Red Roses in a Basket', ru: '101 красная роза в корзине', d: ['101 წითელი ვარდი წნულ კალათაში.', '101 red roses in a wicker basket.', '101 красная роза в плетёной корзине.'] },
  '101-red-kiss': { was: '101 Red Kiss', ka: '101 წითელი ვარდი', en: '101 Red Roses', ru: '101 красная роза', d: ['101 წითელი ვარდი, შეფუთვის გარეშე.', '101 red roses, no wrapping.', '101 красная роза без упаковки.'] },
  'autumn-vibes': { was: 'Autumn Vibes', ka: 'შემოდგომის განწყობა', en: 'Autumn Vibes', ru: 'Осеннее настроение', d: ['ნარინჯისფერი ვარდები კრაფტის ქაღალდში.', 'Orange roses in kraft paper.', 'Оранжевые розы в крафтовой бумаге.'] },
  'blush-dream': { was: 'Blush Dream', ka: 'ნაზი ოცნება', en: 'Blush Dream', ru: 'Нежная мечта', d: ['ღია ვარდისფერი სპრეი ვარდები კრემისფერ შეფუთვაში.', 'Light pink spray roses in cream wrapping.', 'Светло-розовые кустовые розы в кремовой упаковке.'] },
  'classic-red-5': { was: 'Classic Red (5)', ka: '5 წითელი ვარდი', en: '5 Red Roses', ru: '5 красных роз', d: ['5 წითელი ვარდი კრაფტის ქაღალდში.', '5 red roses in kraft paper.', '5 красных роз в крафтовой бумаге.'] },
  'classic-red-10': { was: 'Classic Red (10)', ka: '10 წითელი ვარდი', en: '10 Red Roses', ru: '10 красных роз', d: ['10 წითელი ვარდი კრაფტის ქაღალდში.', '10 red roses in kraft paper.', '10 красных роз в крафтовой бумаге.'] },
  'classic-red-15': { was: 'Classic Red (15)', ka: '15 წითელი ვარდი', en: '15 Red Roses', ru: '15 красных роз', d: ['15 წითელი ვარდი კრაფტის ქაღალდში.', '15 red roses in kraft paper.', '15 красных роз в крафтовой бумаге.'] },
  'classic-red-20': { was: 'Classic Red (20)', ka: '20 წითელი ვარდი', en: '20 Red Roses', ru: '20 красных роз', d: ['20 წითელი ვარდი კრაფტის ქაღალდში.', '20 red roses in kraft paper.', '20 красных роз в крафтовой бумаге.'] },
  'classic-spray-s': { was: 'Classic Spray (S)', ka: 'კლასიკური სპრეი ვარდები', en: 'Classic Spray Roses', ru: 'Классические кустовые розы', d: ['ვარდისფერი და თეთრი სპრეი ვარდები ნარინჯისფერ შეფუთვაში.', 'Pink and white spray roses in orange wrapping.', 'Розовые и белые кустовые розы в оранжевой упаковке.'] },
  'colorful-bloom': { was: 'Colorful Bloom', ka: 'ნათელი ყვავილობა', en: 'Soft Bloom', ru: 'Светлое цветение', d: ['ღია ფერის ყვავილები მუქ ნაცრისფერ შეფუთვაში.', 'Light-coloured flowers in dark grey wrapping.', 'Светлые цветы в тёмно-серой упаковке.'] },
  'feradi-vardebi-01': { was: 'ფერადი ვარდები 01', ka: 'ფერადი ვარდები კრაფტში', en: 'Colourful Roses in Kraft', ru: 'Яркие розы в крафте', d: ['წითელი, ყვითელი და ვარდისფერი ვარდები კრაფტის ქაღალდში.', 'Red, yellow and pink roses in kraft paper.', 'Красные, жёлтые и розовые розы в крафтовой бумаге.'] },
  'feradi-vardebi-02': { was: 'ფერადი ვარდები 02', ka: 'ფერადი ვარდები ვარდისფერში', en: 'Colourful Roses in Pink', ru: 'Яркие розы в розовом', d: ['წითელი, ყვითელი და ვარდისფერი ვარდები ღია ვარდისფერ შეფუთვაში.', 'Red, yellow and pink roses in light pink wrapping.', 'Красные, жёлтые и розовые розы в светло-розовой упаковке.'] },
  'feradi-vardebi-03': { was: 'ფერადი ვარდები 03', ka: 'ვარდისფერი ღრუბელი', en: 'Pink Cloud', ru: 'Розовое облако', d: ['ვარდისფერი და თეთრი ყვავილები თეთრ შეფუთვაში.', 'Pink and white flowers in white wrapping.', 'Розовые и белые цветы в белой упаковке.'] },
  'feradi-vardebi-04': { was: 'ფერადი ვარდები 04', ka: 'ჟოლოსფერი ვარდები', en: 'Raspberry Roses', ru: 'Малиновые розы', d: ['ვარდისფერი და მუქი ვარდისფერი ვარდები ღია შეფუთვაში.', 'Pink and deep pink roses in light wrapping.', 'Розовые и тёмно-розовые розы в светлой упаковке.'] },
  'feradi-vardebi-05': { was: 'ფერადი ვარდები 05', ka: 'ფერადი ვარდები ცისფერში', en: 'Colourful Roses in Blue', ru: 'Яркие розы в голубом', d: ['წითელი, ყვითელი და ვარდისფერი ვარდები ცისფერ შეფუთვაში.', 'Red, yellow and pink roses in light blue wrapping.', 'Красные, жёлтые и розовые розы в голубой упаковке.'] },
  'feradi-vardebi-06': { was: 'ფერადი ვარდები 06', ka: 'ფერების ზეიმი', en: 'Festival of Colour', ru: 'Праздник красок', d: ['ყვითელი, ვარდისფერი და მუქი ვარდისფერი ყვავილები ვარდისფერ შეფუთვაში.', 'Yellow, pink and deep pink flowers in pink wrapping.', 'Жёлтые, розовые и тёмно-розовые цветы в розовой упаковке.'] },
  'feradi-vardebi-07': { was: 'ფერადი ვარდები 07', ka: 'ნათელი დღე', en: 'Bright Day', ru: 'Ясный день', d: ['ფერადი ვარდები კრაფტის ქაღალდში.', 'Colourful roses in kraft paper.', 'Разноцветные розы в крафтовой бумаге.'] },
  'for-her': { was: 'For Her', ka: 'მისთვის', en: 'For Her', ru: 'Для неё', d: ['ვარდისფერი სპრეი ვარდები ცისფერ შეფუთვაში.', 'Pink spray roses in blue wrapping.', 'Розовые кустовые розы в голубой упаковке.'] },
  'full-of-pink': { was: 'Full of Pink', ka: 'სულ ვარდისფერი', en: 'Full of Pink', ru: 'Всё в розовом', d: ['ვარდისფერი და თეთრი ყვავილები გამჭვირვალე შეფუთვაში.', 'Pink and white flowers in clear wrapping.', 'Розовые и белые цветы в прозрачной упаковке.'] },
  'heart-of-red': { was: 'Heart of Red', ka: 'წითელი ვნება', en: 'Red Passion', ru: 'Красная страсть', d: ['წითელი ვარდების დიდი თაიგული ვარდისფერ შეფუთვაში, ლენტებით.', 'A large bouquet of red roses in pink wrapping with ribbons.', 'Большой букет красных роз в розовой упаковке с лентами.'] },
  jumeliebi: { was: 'ჯუმელიები', ka: 'ჯუმელიები', en: 'Jumilia Roses', ru: 'Розы Джумилия', d: ['ვარდისფერი ვარდები მწვანე ფოთლებით, შეფუთვის გარეშე.', 'Pink roses with green leaves, no wrapping.', 'Розовые розы с зелёными листьями, без упаковки.'] },
  'jumeliebi-2': { was: 'ჯუმელიები 2', ka: 'ჯუმელიები შეფუთვაში', en: 'Jumilia Roses, Wrapped', ru: 'Розы Джумилия в упаковке', d: ['ვარდისფერი ვარდები ღია ვარდისფერ შეფუთვაში.', 'Pink roses in light pink wrapping.', 'Розовые розы в светло-розовой упаковке.'] },
  'krizantemebis-morevi': { was: 'ქრიზანთემების მორევი', ka: 'ქრიზანთემების მორევი', en: 'Chrysanthemum Swirl', ru: 'Вихрь хризантем', d: ['ვარდისფერი და თეთრი ქრიზანთემები ვარდისფერ შეფუთვაში.', 'Pink and white chrysanthemums in pink wrapping.', 'Розовые и белые хризантемы в розовой упаковке.'] },
  'small-size-spray': { was: 'Small Size Spray', ka: 'სპრეი ვარდები S', en: 'Spray Roses S', ru: 'Кустовые розы S', d: ['ვარდისფერი სპრეი ვარდების პატარა თაიგული ლენტებით.', 'A small bouquet of pink spray roses with ribbons.', 'Маленький букет розовых кустовых роз с лентами.'] },
  'medium-size-spray': { was: 'Medium Size Spray', ka: 'სპრეი ვარდები M', en: 'Spray Roses M', ru: 'Кустовые розы M', d: ['თეთრი და ვარდისფერი სპრეი ვარდების საშუალო ზომის თაიგული.', 'A medium bouquet of white and pink spray roses.', 'Средний букет белых и розовых кустовых роз.'] },
  'large-size-spray': { was: 'Large Size Spray', ka: 'სპრეი ვარდები L', en: 'Spray Roses L', ru: 'Кустовые розы L', d: ['ვარდისფერი სპრეი ვარდების დიდი თაიგული ლენტებით.', 'A large bouquet of pink spray roses with ribbons.', 'Большой букет розовых кустовых роз с лентами.'] },
  'max-size-spray': { was: 'Max Size Spray', ka: 'სპრეი ვარდები XL', en: 'Spray Roses XL', ru: 'Кустовые розы XL', d: ['ღია ვარდისფერი სპრეი ვარდების ძალიან დიდი თაიგული.', 'A very large bouquet of light pink spray roses.', 'Очень большой букет светло-розовых кустовых роз.'] },
  'lemon-kiss': { was: 'Lemon Kiss', ka: 'ლიმონის კოცნა', en: 'Lemon Kiss', ru: 'Лимонный поцелуй', d: ['ღია ფერის ვარდები კრემისფერ შეფუთვაში.', 'Light-coloured roses in cream wrapping.', 'Светлые розы в кремовой упаковке.'] },
  'like-peonies': { was: 'Like Peonies', ka: 'პიონისებრი ვარდები', en: 'Peony-Style Roses', ru: 'Пионовидные розы', d: ['პიონისებრი ვარდისფერი ვარდები ევკალიპტით.', 'Peony-style pink roses with eucalyptus.', 'Пионовидные розовые розы с эвкалиптом.'] },
  'lite-pink': { was: 'Lite Pink', ka: 'ღია ვარდისფერი ვარდები', en: 'Light Pink Roses', ru: 'Нежно-розовые розы', d: ['ღია ვარდისფერი ვარდები თეთრ შეფუთვაში.', 'Light pink roses in white wrapping.', 'Светло-розовые розы в белой упаковке.'] },
  'lovely-roses': { was: 'Lovely Roses', ka: 'მშვენიერი ვარდები', en: 'Lovely Roses', ru: 'Прекрасные розы', d: ['ფერადი ვარდები წითელ შეფუთვაში, ლენტით.', 'Colourful roses in red wrapping with a ribbon.', 'Разноцветные розы в красной упаковке с лентой.'] },
  'madam-bombastic': { was: 'Madam Bombastic', ka: 'მადამ ბომბასტიკი', en: 'Madam Bombastic', ru: 'Мадам Бомбастик', d: ['ვარდისფერი სპრეი ვარდები ევკალიპტით, თეთრ შეფუთვაში.', 'Pink spray roses with eucalyptus in white wrapping.', 'Розовые кустовые розы с эвкалиптом в белой упаковке.'] },
  'midnight-red': { was: 'Midnight Red', ka: 'შუაღამის წითელი', en: 'Midnight Red', ru: 'Полуночный красный', d: ['წითელი ვარდები მუქ ბორდოსფერ შეფუთვაში.', 'Red roses in dark burgundy wrapping.', 'Красные розы в тёмно-бордовой упаковке.'] },
  'midnight-roses': { was: 'Midnight Roses', ka: 'შუაღამის ვარდები', en: 'Midnight Roses', ru: 'Полуночные розы', d: ['წითელი ვარდების თაიგული ბორდოსფერ შეფუთვაში.', 'A bouquet of red roses in burgundy wrapping.', 'Букет красных роз в бордовой упаковке.'] },
  'midnight-white': { was: 'Midnight White', ka: 'შუაღამის თეთრი', en: 'Midnight White', ru: 'Полуночный белый', d: ['თეთრი ვარდები ვარდისფერ შეფუთვაში, ლენტით.', 'White roses in pink wrapping with a ribbon.', 'Белые розы в розовой упаковке с лентой.'] },
  'mixed-fillings': { was: 'Mixed Fillings', ka: 'შერეული გრძნობები', en: 'Mixed Feelings', ru: 'Смешанные чувства', d: ['სხვადასხვა ფერის ვარდები ვარდისფერ შეფუთვაში.', 'Roses in different colours in pink wrapping.', 'Розы разных цветов в розовой упаковке.'] },
  'mixed-spray': { was: 'Mixed Spray', ka: 'შერეული სპრეი ვარდები', en: 'Mixed Spray Roses', ru: 'Микс кустовых роз', d: ['სხვადასხვა ფერის სპრეი ვარდები ვარდისფერ შეფუთვაში.', 'Spray roses in different colours in pink wrapping.', 'Кустовые розы разных цветов в розовой упаковке.'] },
  'mono-classic': { was: 'Mono Classic', ka: 'მონო კლასიკა', en: 'Mono Classic', ru: 'Моно классика', d: ['წითელი ვარდები შავ შეფუთვაში, წითელი ლენტით.', 'Red roses in black wrapping with a red ribbon.', 'Красные розы в чёрной упаковке с красной лентой.'] },
  mzesumzira: { was: 'მზესუმზირა', ka: 'მზესუმზირა', en: 'Single Sunflower', ru: 'Подсолнух', d: ['ერთი მზესუმზირა კრაფტის ქაღალდსა და იისფერ შეფუთვაში.', 'One sunflower in kraft paper and lilac wrapping.', 'Один подсолнух в крафтовой бумаге и сиреневой упаковке.'] },
  'pastel-symphony': { was: 'Pastel Symphony', ka: 'პასტელის სიმფონია', en: 'Pastel Symphony', ru: 'Пастельная симфония', d: ['პასტელის ფერის ყვავილები ღია შეფუთვაში.', 'Pastel flowers in light wrapping.', 'Цветы пастельных тонов в светлой упаковке.'] },
  peachy: { was: 'Peachy', ka: 'ატმისფერი', en: 'Peachy', ru: 'Персиковый', d: ['თეთრი და ღია ვარდისფერი სპრეი ვარდები ღია შეფუთვაში.', 'White and light pink spray roses in light wrapping.', 'Белые и светло-розовые кустовые розы в светлой упаковке.'] },
  'peony-spray-roses': { was: 'Peony Spray roses', ka: 'პიონისებრი სპრეი ვარდები', en: 'Peony Spray Roses', ru: 'Пионовидные кустовые розы', d: ['პიონისებრი ვარდისფერი სპრეი ვარდები კრაფტის ქაღალდში.', 'Peony-style pink spray roses in kraft paper.', 'Пионовидные розовые кустовые розы в крафтовой бумаге.'] },
  'pink-floyd': { was: 'Pink Floyd', ka: 'პინკ ფლოიდი', en: 'Pink Floyd', ru: 'Пинк Флойд', d: ['ვარდისფერი ყვავილები თეთრ შეფუთვაში, ლენტით.', 'Pink flowers in white wrapping with a ribbon.', 'Розовые цветы в белой упаковке с лентой.'] },
  'pink-love': { was: 'Pink Love', ka: 'ვარდისფერი სიყვარული', en: 'Pink Love', ru: 'Розовая любовь', d: ['ვარდისფერი სპრეი ვარდები თეთრ შეფუთვაში.', 'Pink spray roses in white wrapping.', 'Розовые кустовые розы в белой упаковке.'] },
  'pink-panther': { was: 'Pink Panther', ka: 'ვარდისფერი პანტერა', en: 'Pink Panther', ru: 'Розовая пантера', d: ['თეთრი ვარდები ვარდისფერ შეფუთვაში.', 'White roses in pink wrapping.', 'Белые розы в розовой упаковке.'] },
  pinkypinky: { was: 'PinkyPinky', ka: 'პინკი-პინკი', en: 'PinkyPinky', ru: 'Пинки-Пинки', d: ['ვარდისფერი და თეთრი სპრეი ვარდების დიდი თაიგული.', 'A large bouquet of pink and white spray roses.', 'Большой букет розовых и белых кустовых роз.'] },
  'pure-red': { was: 'Pure Red', ka: 'ხასხასა წითელი', en: 'Pure Red', ru: 'Чистый красный', d: ['წითელი ვარდების დიდი თაიგული კრემისფერ შეფუთვაში.', 'A large bouquet of red roses in cream wrapping.', 'Большой букет красных роз в кремовой упаковке.'] },
  r5: { was: 'R5', ka: '5 წითელი ვარდი ბორდოში', en: '5 Red Roses in Burgundy', ru: '5 красных роз в бордовом', d: ['5 წითელი ვარდი ბორდოსფერ შეფუთვაში.', '5 red roses in burgundy wrapping.', '5 красных роз в бордовой упаковке.'] },
  r9: { was: 'R9', ka: '9 წითელი ვარდი ლენტით', en: '9 Red Roses with a Ribbon', ru: '9 красных роз с лентой', d: ['9 წითელი ვარდი წითელი ლენტით.', '9 red roses with a red ribbon.', '9 красных роз с красной лентой.'] },
  r15: { was: 'R15', ka: '15 წითელი ვარდი ლენტით', en: '15 Red Roses with a Ribbon', ru: '15 красных роз с лентой', d: ['15 წითელი ვარდი წითელი ლენტით.', '15 red roses with a red ribbon.', '15 красных роз с красной лентой.'] },
  raffaello: { was: 'Raffaello', ka: 'რაფაელო', en: 'Raffaello', ru: 'Рафаэлло', d: ['წითელი ვარდების გრძელი თაიგული თეთრ შეფუთვაში.', 'A long bouquet of red roses in white wrapping.', 'Длинный букет красных роз в белой упаковке.'] },
  'red-in-black': { was: 'Red in black', ka: 'წითელი შავში', en: 'Red in Black', ru: 'Красное в чёрном', d: ['წითელი ვარდები ევკალიპტით, შავ შეფუთვაში.', 'Red roses with eucalyptus in black wrapping.', 'Красные розы с эвкалиптом в чёрной упаковке.'] },
  'red-in-cream': { was: 'Red in Cream', ka: 'წითელი კრემისფერში', en: 'Red in Cream', ru: 'Красное в кремовом', d: ['წითელი ვარდები კრემისფერ შეფუთვაში, ბორდოსფერი ლენტით.', 'Red roses in cream wrapping with a burgundy ribbon.', 'Красные розы в кремовой упаковке с бордовой лентой.'] },
  'red-in-white': { was: 'Red in White', ka: 'წითელი თეთრში', en: 'Red in White', ru: 'Красное в белом', d: ['წითელი ვარდები თეთრ შეფუთვაში.', 'Red roses in white wrapping.', 'Красные розы в белой упаковке.'] },
  'rose-symphony': { was: 'Rose Symphony', ka: 'ვარდების სიმფონია', en: 'Rose Symphony', ru: 'Симфония роз', d: ['წითელი, თეთრი, ყვითელი და ვარდისფერი ვარდების დიდი თაიგული მწვანე შეფუთვაში.', 'A large bouquet of red, white, yellow and pink roses in green wrapping.', 'Большой букет красных, белых, жёлтых и розовых роз в зелёной упаковке.'] },
  'royal-red': { was: 'Royal Red', ka: 'სამეფო წითელი', en: 'Royal Red', ru: 'Королевский красный', d: ['წითელი ვარდები ევკალიპტით, ღია ფერის შეფუთვაში.', 'Red roses with eucalyptus in light wrapping.', 'Красные розы с эвкалиптом в светлой упаковке.'] },
  'snow-white': { was: 'Snow White', ka: 'ფიფქია', en: 'Snow White', ru: 'Белоснежка', d: ['ვარდისფერი და თეთრი ყვავილები ვარდისფერ და ცისფერ შეფუთვაში.', 'Pink and white flowers in pink and blue wrapping.', 'Розовые и белые цветы в розово-голубой упаковке.'] },
  sunflowers: { was: 'Sunflowers', ka: 'მზესუმზირები', en: 'Sunflowers', ru: 'Подсолнухи', d: ['მზესუმზირები კრაფტის ქაღალდში.', 'Sunflowers in kraft paper.', 'Подсолнухи в крафтовой бумаге.'] },
  'van-gogh': { was: 'Van Gogh', ka: 'ვან გოგი', en: 'Van Gogh', ru: 'Ван Гог', d: ['მზესუმზირები მწვანე ფოთლებით, კრაფტის ქაღალდში.', 'Sunflowers with green leaves in kraft paper.', 'Подсолнухи с зелёными листьями в крафтовой бумаге.'] },
  'vardisferi-krizantemebi': { was: 'ვარდისფერი ქრიზანთემები', ka: 'ვარდისფერი ქრიზანთემები', en: 'Pink Chrysanthemums', ru: 'Розовые хризантемы', d: ['ვარდისფერი ქრიზანთემები კრაფტის ქაღალდში, თეთრი ლენტით.', 'Pink chrysanthemums in kraft paper with a white ribbon.', 'Розовые хризантемы в крафтовой бумаге с белой лентой.'] },
  'vintage-style': { was: 'Vintage Style', ka: 'ვინტაჟური სტილი', en: 'Vintage Style', ru: 'Винтажный стиль', d: ['წითელი ვარდები კრაფტისა და გაზეთის ქაღალდის შეფუთვაში.', 'Red roses wrapped in kraft and newspaper.', 'Красные розы в упаковке из крафта и газеты.'] },
  'vintage-white': { was: 'Vintage White', ka: 'ვინტაჟური თეთრი', en: 'Vintage White', ru: 'Винтажный белый', d: ['თეთრი ვარდები კრაფტის ქაღალდში.', 'White roses in kraft paper.', 'Белые розы в крафтовой бумаге.'] },
  'white-symphony': { was: 'White symphony', ka: 'თეთრი სიმფონია', en: 'White Symphony', ru: 'Белая симфония', d: ['თეთრი ვარდები თეთრ შეფუთვაში, ლურჯი ლენტით.', 'White roses in white wrapping with a blue ribbon.', 'Белые розы в белой упаковке с синей лентой.'] },
  'you-are-best': { was: 'You are Best', ka: 'შენ საუკეთესო ხარ', en: 'You Are the Best', ru: 'Ты лучшая', d: ['ვარდისფერი სპრეი ვარდები ღია ყვითელ შეფუთვაში.', 'Pink spray roses in light yellow wrapping.', 'Розовые кустовые розы в светло-жёлтой упаковке.'] },
  'you-are-miracle': { was: 'You are Miracle', ka: 'შენ სასწაული ხარ', en: 'You Are a Miracle', ru: 'Ты чудо', d: ['ვარდისფერი და თეთრი ყვავილების დიდი თაიგული.', 'A large bouquet of pink and white flowers.', 'Большой букет розовых и белых цветов.'] },
  'you-are-my-love': { was: 'You are my LOVE', ka: 'შენ ჩემი სიყვარული ხარ', en: 'You Are My Love', ru: 'Ты моя любовь', d: ['წითელი ვარდების დიდი თაიგული, შუაში ვარდისფერი ვარდებით.', 'A large bouquet of red roses with pink roses in the centre.', 'Большой букет красных роз с розовыми розами в центре.'] },
  'you-are-special': { was: 'You are Special', ka: 'შენ განსაკუთრებული ხარ', en: 'You Are Special', ru: 'Ты особенная', d: ['მუქი ვარდისფერი სპრეი ვარდები თეთრ შეფუთვაში.', 'Deep pink spray roses in white wrapping.', 'Тёмно-розовые кустовые розы в белой упаковке.'] },
};

// Bouquets that are the same thing in different sizes: the product page links them to each other.
export const SIZES = [
  { label: 'ვარდების რაოდენობა', items: [['classic-red-5', '5'], ['classic-red-10', '10'], ['classic-red-15', '15'], ['classic-red-20', '20']] },
  { label: 'ზომა', items: [['small-size-spray', 'S'], ['medium-size-spray', 'M'], ['large-size-spray', 'L'], ['max-size-spray', 'XL']] },
];

// Flower colour, read from the Georgian description up to the flower's name (so wrapping and ribbons do not count).
export const COLORS = { red: 'წითელი', pink: 'ვარდისფერი', white: 'თეთრი', yellow: 'ყვითელი', mixed: 'ფერადი' };
export function colorsOf(description) {
  const text = String(description || '');
  if (/^[^.]*მზესუმზირ/.test(text)) return ['yellow'];
  const head = text.split(/ვარდ(?!ისფერ)|ყვავილ|ქრიზანთემ/)[0];
  if (/ფერადი|სხვადასხვა ფერის|პასტელ/.test(head)) return ['mixed'];
  const found = [['red', /წითელ/], ['pink', /ვარდისფერ/], ['white', /თეთრ/], ['yellow', /ყვითელ|ნარინჯისფერ/]].filter(([, re]) => re.test(head)).map(([k]) => k);
  return found.length > 2 ? [...found, 'mixed'] : found;
}

// The flower part of a description, without the wrapping: "ვარდისფერი და თეთრი ყვავილები". It follows the name in the page title.
const FLOWERS = {
  ka: /^[^.]*?(?:თაიგული|ვარდები|ვარდი|ყვავილები|ქრიზანთემები|მზესუმზირები|მზესუმზირა)(?![ა-ჰ])/,
  en: /^[^.]*?\b(?:roses?|flowers|chrysanthemums|sunflowers?)\b(?: in different colours)?/i,
  ru: /^[^.]*?(?:роз[аы]?|цветы|цветов|хризантем[аы]?|подсолнух(?:и|ов)?)(?![а-яё])(?: (?:разных цветов|пастельных тонов))?/i,
};
const flowersOf = (description, lang) => (String(description || '').match(FLOWERS[lang]) || [''])[0].trim();
const lowerFirst = (x) => x.charAt(0).toLowerCase() + x.slice(1);

// "Snow White: ვარდისფერი და თეთრი ყვავილები" for the title. The name stays as it is in the admin panel.
export function titleWith(p, lang) {
  const what = flowersOf(p.description, lang);
  return !what || p.name.toLowerCase().includes(what.toLowerCase()) ? p.name : `${p.name}: ${lowerFirst(what)}`;
}

// Words for a photo: the name and the description, as they are on the page.
export const altText = (p) => (p.description ? `${p.name}: ${lowerFirst(p.description.trim().replace(/\.$/, ''))}` : p.name);

const IDX = { en: 1, ru: 2 };
export function localizeProduct(p, lang) {
  const x = PRODUCT_I18N[p.slug];
  const out = { ...p, name_ka: p.name, search: x && p.name === x.was ? [x.ka, x.en, x.ru] : [], colors: colorsOf(p.description) };
  if (x && IDX[lang] && p.description === x.d[0]) out.description = x.d[IDX[lang]];
  out.options = localizeOptions(p.options, out, lang);
  return out;
}
