// Interface language. Georgian is the source text and the default; /en/ and /ru/ are translations.
import { COPY } from './copy.js';
import { SLOTS, slotText } from './slots.js';
import { gel } from './util.js';

export const LANGS = { ka: 'KA', en: 'EN', ru: 'RU' };
export const LANG_NAMES = { ka: 'ქართული', en: 'English', ru: 'Русский' };
export const OG_LOCALE = { ka: 'ka_GE', en: 'en_US', ru: 'ru_RU' };

const D = {
  "ჩემი ანგარიში": ["My account", "Мой аккаунт"],
  "იტვირთება…": ["Loading…", "Загрузка…"],
  "კონფიდენციალურობა": ["Privacy", "Конфиденциальность"],
  "მისამართის შენახვა ანგარიშში": ["Save this address to my account", "Сохранить адрес в аккаунте"],
  "ბმული აღარ მოქმედებს.": ["This link no longer works.", "Ссылка больше не действует."],
  "შეხსენებები გამორთულია.": ["Reminders are off.", "Напоминания отключены."],
  "შეხსენებების გამორთვა": ["Turn reminders off", "Отключить напоминания"],
  // header, footer, navigation
  'მთავარ შინაარსზე გადასვლა': ['Skip to main content', 'Перейти к содержимому'],
  'მიტანა თბილისის მასშტაბით': ['Delivery across Tbilisi', 'Доставка по Тбилиси'],
  'მენიუ': ['Menu', 'Меню'],
  'ენა': ['Language', 'Язык'],
  'მთავარი': ['Home', 'Главная'],
  'ნავიგაცია': ['Breadcrumbs', 'Навигация'],
  'კატალოგი': ['Catalogue', 'Каталог'],
  'ბლოგი': ['Blog', 'Блог'],
  'ჩვენ შესახებ': ['About us', 'О нас'],
  'კონტაქტი': ['Contact', 'Контакты'],
  'რჩეულები': ['Favourites', 'Избранное'],
  'კალათა': ['Cart', 'Корзина'],
  'მუქი რეჟიმი': ['Dark mode', 'Тёмная тема'],
  'ღია რეჟიმი': ['Light mode', 'Светлая тема'],
  'მაღაზია': ['Shop', 'Магазин'],
  'ინფორმაცია': ['Information', 'Информация'],
  'თბილისი, საქართველო': ['Tbilisi, Georgia', 'Тбилиси, Грузия'],
  'შეკვეთის გაფორმება': ['Checkout', 'Оформить заказ'],
  // categories
  'წითელი ვარდები': ['Red roses', 'Красные розы'],
  'სპრეი ვარდები': ['Spray roses', 'Кустовые розы'],
  'ვარდები': ['Roses', 'Розы'],
  'შერეული ყვავილები': ['Mixed flowers', 'Смешанные букеты'],
  'ყველა': ['All', 'Все'],
  'ყველა თაიგული': ['All bouquets', 'Все букеты'],
  // cards
  'ამოწურულია': ['Sold out', 'Нет в наличии'],
  'ახალი': ['New', 'Новинка'],
  'რჩეულებში დამატება': ['Add to favourites', 'Добавить в избранное'],
  'რჩეულებიდან ამოღება': ['Remove from favourites', 'Убрать из избранного'],
  'კალათაში დამატება': ['Add to cart', 'В корзину'],
  // home + catalogue
  'ცოცხალი ყვავილები და თაიგულები თბილისში': ['Fresh flowers and bouquets in Tbilisi', 'Живые цветы и букеты в Тбилиси'],
  'შეთავაზებები': ['Highlights', 'Предложения'],
  'კატეგორიები': ['Categories', 'Категории'],
  'ნახვა': ['View', 'Смотреть'],
  'ყველას ნახვა': ['See all', 'Смотреть все'],
  'ყველა თაიგულის ნახვა': ['See all bouquets', 'Смотреть все букеты'],
  'ძებნა': ['Search', 'Поиск'],
  'მოძებნე თაიგული ან ყვავილი': ['Search for a bouquet or flower', 'Найти букет или цветок'],
  'ახალი წელი ყვავილებით': ['New Year in flowers', 'Новый год с цветами'],
  'აჩუქე საყვარელ ადამიანს ხელით შეკრული თაიგული.': ['Give someone you love a hand-tied bouquet.', 'Подарите близким букет, собранный вручную.'],
  '31 დეკემბერსა და 1 იანვარსაც ვმუშაობთ': ['We are open on 31 December and 1 January too', 'Работаем и 31 декабря, и 1 января'],
  'გილოცავთ ახალ წელს': ['Happy New Year', 'С Новым годом'],
  'ფერი': ['Colour', 'Цвет'],
  'წითელი': ['Red', 'Красный'],
  'ვარდისფერი': ['Pink', 'Розовый'],
  'თეთრი': ['White', 'Белый'],
  'ყვითელი': ['Yellow', 'Жёлтый'],
  'ფერადი': ['Mixed', 'Разноцветный'],
  'ვარდების რაოდენობა': ['Number of roses', 'Количество роз'],
  'ზომა': ['Size', 'Размер'],
  'ყვავილების რაოდენობა': ['Number of flowers', 'Количество цветов'],
  'პატარა': ['Small', 'Маленький'],
  'საშუალო': ['Medium', 'Средний'],
  'დიდი': ['Large', 'Большой'],
  '{p}-დან': ['from {p}', 'от {p}'],
  'აირჩიე ვარიანტი': ['Choose an option', 'Выберите вариант'],
  'გილოცავთ დამდეგს': ['Season’s greetings', 'С наступающим'],
  'საახალწლო თაიგულები': ['New Year bouquets', 'Новогодние букеты'],
  'ჩვენი რჩევა': ['Our picks', 'Мы рекомендуем'],
  '100 ₾-მდე': ['Under 100 ₾', 'До 100 ₾'],
  'ფილტრები': ['Filters', 'Фильтры'],
  'ფასდაკლება': ['On sale', 'Со скидкой'],
  'დალაგება': ['Sort', 'Сортировка'],
  'რეკომენდებული': ['Recommended', 'Рекомендуемые'],
  'ჯერ იაფი': ['Price: low to high', 'Сначала дешёвые'],
  'ჯერ ძვირი': ['Price: high to low', 'Сначала дорогие'],
  'ჯერ ახალი': ['Newest first', 'Сначала новые'],
  'მარაგშია': ['In stock', 'В наличии'],
  'ახლა ამოწურულია': ['Currently sold out', 'Сейчас нет в наличии'],
  'მოგვწერე და მსგავსს შეგიკრავთ.': ['Message us and we will make a similar one.', 'Напишите нам, и мы соберём похожий.'],
  'ასეთი თაიგული ვერ ვიპოვეთ.': ['We could not find a bouquet like that.', 'Такой букет не нашёлся.'],
  'მოგვწერე, შეგიკრავთ': ['Message us, we will make it', 'Напишите, мы соберём'],
  'რატომ ჩვენ': ['Why us', 'Почему мы'],
  'ხელით შეკრული': ['Hand-tied', 'Собрано вручную'],
  'ყოველ თაიგულს ვაკის მაღაზიაში ვკრავთ.': ['Every bouquet is made in our Vake shop.', 'Каждый букет собираем в магазине в Ваке.'],
  'მიტანა': ['Delivery', 'Доставка'],
  'თბილისის მასშტაბით': ['Across Tbilisi', 'По всему Тбилиси'],
  'შეკვეთა WhatsApp-ით': ['Order on WhatsApp', 'Заказать в WhatsApp'],
  'კალათიდან ერთი შეხებით.': ['One tap from your cart.', 'Одним нажатием из корзины.'],
  'გინდა, შენთვის ცალკე შევკრათ?': ['Want something made just for you?', 'Хотите букет по своему вкусу?'],
  'მოგვწერე ფერები, ყვავილები და ბიუჯეტი.': ['Tell us the colours, flowers and budget.', 'Напишите цвета, цветы и бюджет.'],
  'მოგვწერე WhatsApp-ზე': ['Message us on WhatsApp', 'Написать в WhatsApp'],
  'გამარჯობა! მინდა თაიგულის შეკვეთა ინდივიდუალურად.': ['Hello! I would like to order a custom bouquet.', 'Здравствуйте! Хочу заказать индивидуальный букет.'],
  'თაიგულები ვაკის მაღაზიიდან, მიტანა თბილისში, შეკვეთა WhatsApp-ით.': ['Bouquets from our Vake shop, delivery in Tbilisi, order on WhatsApp.', 'Букеты из магазина в Ваке, доставка по Тбилиси, заказ в WhatsApp.'],
  'მიტანა თბილისში, შეკვეთა WhatsApp-ით.': ['Delivery in Tbilisi, order on WhatsApp.', 'Доставка по Тбилиси, заказ в WhatsApp.'],
  // product page
  'გაზიარება': ['Share', 'Поделиться'],
  'რაოდენობა': ['Quantity', 'Количество'],
  'შემცირება': ['Decrease', 'Уменьшить'],
  'გაზრდა': ['Increase', 'Увеличить'],
  'ეს თაიგული ახლა ამოწურულია. მოგვწერე და მსგავსს შეგიკრავთ.': ['This bouquet is sold out right now. Message us and we will make a similar one.', 'Этого букета сейчас нет. Напишите нам, и мы соберём похожий.'],
  'მიტანა თბილისში': ['Delivery in Tbilisi', 'Доставка по Тбилиси'],
  'გატანა მაღაზიიდან': ['Pick-up from the shop', 'Самовывоз из магазина'],
  'შეიძლება მოგეწონოს': ['You may also like', 'Вам может понравиться'],
  'ფოტო': ['photo', 'фото'],
  'გამარჯობა! მაინტერესებს მსგავსი თაიგული:': ['Hello! I am interested in a bouquet like', 'Здравствуйте! Интересует похожий букет:'],
  // cart
  'კალათა და შეკვეთა': ['Cart and checkout', 'Корзина и заказ'],
  'ყიდვების გაგრძელება': ['Continue shopping', 'Продолжить покупки'],
  'კალათა ცარიელია.': ['Your cart is empty.', 'Корзина пуста.'],
  'კატალოგის ნახვა': ['View catalogue', 'Смотреть каталог'],
  'შენი მონაცემები': ['Your details', 'Ваши данные'],
  'სახელი': ['Name', 'Имя'],
  'ტელეფონის ნომერი *': ['Phone number *', 'Номер телефона *'],
  'მიტანა თუ გატანა': ['Delivery or pick-up', 'Доставка или самовывоз'],
  'მაღაზიიდან გატანა': ['Pick up from the shop', 'Забрать из магазина'],
  'მიტანის მისამართი *': ['Delivery address *', 'Адрес доставки *'],
  'მიმღების ტელეფონი (თუ სხვაა)': ['Recipient’s phone (if different)', 'Телефон получателя (если другой)'],
  'თარიღი *': ['Date *', 'Дата *'],
  'დრო *': ['Time *', 'Время *'],
  'აირჩიე დრო': ['Choose a time', 'Выберите время'],
  'დაამატე საჩუქარი': ['Add a gift', 'Добавьте подарок'],
  'დამატებით': ['Extras', 'Дополнительно'],
  'ბარათის ტექსტი (არასავალდებულო)': ['Card message (optional)', 'Текст открытки (необязательно)'],
  'შენიშვნა (არასავალდებულო)': ['Note (optional)', 'Примечание (необязательно)'],
  'შენი შეკვეთა': ['Your order', 'Ваш заказ'],
  'შეკვეთა WhatsApp-ში მზა შეტყობინების სახით გაიხსნება. მარაგსა და გადახდას იქ დაგიდასტურებთ.': ['Your order opens in WhatsApp as a ready message. We confirm stock and payment there.', 'Заказ откроется в WhatsApp готовым сообщением. Наличие и оплату подтвердим там.'],
  'კალათის გასუფთავება': ['Empty the cart', 'Очистить корзину'],
  'შეკვეთა WhatsApp-ში გაიხსნა': ['Your order is open in WhatsApp', 'Заказ открыт в WhatsApp'],
  'გაგზავნე შეტყობინება და მალე დაგიკავშირდებით. თუ WhatsApp არ გაიხსნა, დაგვირეკე:': ['Send the message and we will get back to you soon. If WhatsApp did not open, call us:', 'Отправьте сообщение, и мы скоро свяжемся с вами. Если WhatsApp не открылся, позвоните:'],
  'WhatsApp-ის ხელახლა გახსნა': ['Open WhatsApp again', 'Открыть WhatsApp ещё раз'],
  // favourites, about, contact, 404
  'რჩეულები ჯერ ცარიელია. გულის ნიშანზე შეხებით შეინახე თაიგულები, რომლებიც მოგეწონა.': ['No favourites yet. Tap the heart to save the bouquets you like.', 'Здесь пока пусто. Нажмите на сердечко, чтобы сохранить понравившиеся букеты.'],
  'ყოველ თაიგულს ახალი ყვავილებისგან ვკრავთ.': ['We make every bouquet from fresh flowers.', 'Каждый букет собираем из свежих цветов.'],
  'ყველაზე სწრაფი გზა შეკვეთისთვის': ['The fastest way to order', 'Самый быстрый способ заказать'],
  'მისამართი': ['Address', 'Адрес'],
  'ელფოსტა': ['Email', 'Эл. почта'],
  'გამარჯობა!': ['Hello!', 'Здравствуйте!'],
  'გვერდი ვერ მოიძებნა': ['Page not found', 'Страница не найдена'],
  'შეიძლება ბმული შეიცვალა ან თაიგული აღარ არის კატალოგში.': ['The link may have changed, or the bouquet is no longer in the catalogue.', 'Возможно, ссылка изменилась или букета больше нет в каталоге.'],
  // texts that live in the admin settings (translated while they stay as they are)
  'ცოცხალი ყვავილები სიყვარულით შეკრული': ['Fresh flowers, tied with love', 'Живые цветы, собранные с любовью'],
  'თბილისი, ვაკე, ი. აბაშიძის ქ. 22': ['22 I. Abashidze St., Vake, Tbilisi', 'Тбилиси, Ваке, ул. И. Абашидзе, 22'],
  'monoflowers თბილისის ყვავილების მაღაზიაა. ყოველ თაიგულს ხელით ვკრავთ ახალი, ხარისხიანი ყვავილებისგან. მიწოდება თბილისის მასშტაბით.': ['monoflowers is a flower shop in Tbilisi. We tie every bouquet by hand from fresh, quality flowers. Delivery across Tbilisi.', 'monoflowers — цветочный магазин в Тбилиси. Каждый букет собираем вручную из свежих, качественных цветов. Доставка по всему Тбилиси.'],
  'მინის ვაზა': ['Glass vase', 'Стеклянная ваза'],
  'შოკოლადის ყუთი': ['Box of chocolates', 'Коробка шоколада'],
  'სათამაშო დათუნი': ['Teddy bear', 'Плюшевый мишка'],
  'ბუშტი': ['Balloon', 'Воздушный шар'],
  'სიყვარული ყვავილების ენით': ['Love in the language of flowers', 'Любовь на языке цветов'],
  'ყოველ თაიგულს ხელით ვკრავთ ჩვენს მაღაზიაში, ვაკეში.': ['We tie every bouquet by hand in our Vake shop.', 'Каждый букет собираем вручную в магазине в Ваке.'],
  'კლასიკური თაიგულები ნებისმიერი განსაკუთრებული დღისთვის.': ['Classic bouquets for any special day.', 'Классические букеты для любого особенного дня.'],
  '5 ვარდიდან 101 ვარდამდე': ['From 5 to 101 roses', 'От 5 до 101 розы'],
  'შეუკვეთე მარტივად': ['Order easily', 'Закажите легко'],
  'დაამატე კალათაში და შეკვეთა WhatsApp-ით გაგვიგზავნე.': ['Add to cart and send your order on WhatsApp.', 'Добавьте в корзину и отправьте заказ в WhatsApp.'],
  'მიტანა — 15 ₾ · ვაკე, ი. აბაშიძის ქ. 22': ['Delivery 15 ₾ · 22 I. Abashidze St., Vake', 'Доставка 15 ₾ · Ваке, ул. И. Абашидзе, 22'],
  'შეკვეთა': ['Order', 'Заказать'],
  // home page in the app style
  'მეტი': ['More', 'Ещё'],
  'ახალი წელი': ['New Year', 'Новый год'],
  'წითელი ყვავილები': ['Red flowers', 'Красные цветы'],
  'ვარდისფერი ყვავილები': ['Pink flowers', 'Розовые цветы'],
  'თეთრი ყვავილები': ['White flowers', 'Белые цветы'],
  'ყვითელი ყვავილები': ['Yellow flowers', 'Жёлтые цветы'],
  'ფერადი თაიგულები': ['Colourful bouquets', 'Разноцветные букеты'],
  '{n} ₾-მდე': ['Up to {n} ₾', 'До {n} ₾'],
  '{n} ₾-დან': ['From {n} ₾', 'От {n} ₾'],
  'ბიუჯეტის მიხედვით': ['By budget', 'По бюджету'],
  'ფასდაკლებით': ['On sale', 'Со скидкой'],
  'გირჩევთ': ['We recommend', 'Рекомендуем'],
  'სატესტო ვერსია: შეკვეთები აქედან არ იგზავნება.': ['Test version: orders are not sent from here.', 'Тестовая версия: заказы отсюда не отправляются.'],
};

// Strings used by public/assets/site.js
const CLIENT = [
  'ჩემი ანგარიში', 'კონფიდენციალურობა',
  'რჩეულებიდან ამოღება', 'რჩეულებში დამატება', 'კალათაში დამატება', 'ამოწურულია', 'აირჩიე დრო', 'შემცირება', 'გაზრდა', 'რაოდენობა', 'გატანა მაღაზიიდან', 'მიტანა', 'მუქი რეჟიმი', 'ღია რეჟიმი', '{p}-დან', 'აირჩიე ვარიანტი', '{n} ₾-მდე', '{n} ₾-დან', 'სატესტო ვერსია: შეკვეთები აქედან არ იგზავნება.',
];
const CLIENT_ONLY = {
  "შეკვეთა": ["Order", "Заказ"],
  "შეკვეთის ნომერი": ["Order number", "Номер заказа"],
  "ერთ-ერთი თაიგული ამოიწურა. გადახედე კალათას.": ["One of the bouquets has sold out. Please check your cart.", "Один из букетов закончился. Проверьте корзину."],
  "ეს ვარიანტი შეიცვალა, აირჩიე თავიდან": ["This option has changed, please choose again", "Этот вариант изменился, выберите заново"],
  "ერთ-ერთი ვარიანტი შეიცვალა. გადახედე კალათას.": ["One of the options has changed. Please check your cart.", "Один из вариантов изменился. Проверьте корзину."],
  "შეამოწმე ელფოსტის მისამართი.": ["Check the email address.", "Проверьте адрес эл. почты."],
  "ბევრი მცდელობაა. სცადე ცოტა ხანში.": ["Too many attempts. Try again a little later.", "Слишком много попыток. Попробуйте чуть позже."],
  "წერილი ვერ გაიგზავნა. სცადე ცოტა ხანში.": ["The email could not be sent. Try again a little later.", "Письмо не отправилось. Попробуйте чуть позже."],
  "კოდი არასწორია ან ვადა გაუვიდა.": ["The code is wrong or has expired.", "Код неверный или устарел."],
  "მიუთითე მისამართი.": ["Enter the address.", "Укажите адрес."],
  "მიუთითე დასახელება და თარიღი.": ["Enter a name and a date.", "Укажите название и дату."],
  "შეხსენებისთვის შენი თანხმობა გვჭირდება.": ["We need your consent to send reminders.", "Для напоминаний нужно ваше согласие."],
  "ვერ მოხერხდა. სცადე თავიდან.": ["Something went wrong. Try again.", "Не получилось. Попробуйте ещё раз."],
  "მიღებულია": ["Received", "Получен"],
  "დადასტურებულია": ["Confirmed", "Подтверждён"],
  "იკვრება": ["Being made", "Собираем"],
  "გზაშია": ["On the way", "В пути"],
  "მზადაა გასატანად": ["Ready for pick-up", "Готов к выдаче"],
  "დასრულებულია": ["Completed", "Завершён"],
  "გაუქმებულია": ["Cancelled", "Отменён"],
  "შეკვეთების ისტორია, შენახული მისამართები და მნიშვნელოვანი თარიღები ერთ ადგილას. შეკვეთა ანგარიშის გარეშეც შეგიძლია.": ["Order history, saved addresses and important dates in one place. You can also order without an account.", "История заказов, адреса и важные даты в одном месте. Заказать можно и без аккаунта."],
  "Google-ით შესვლა": ["Continue with Google", "Войти через Google"],
  "ან": ["or", "или"],
  "ელფოსტა": ["Email", "Эл. почта"],
  "კოდის მიღება": ["Get a code", "Получить код"],
  "შესვლა მალე ჩაირთვება.": ["Sign-in is coming soon.", "Вход скоро заработает."],
  "შესვლით ეთანხმები მონაცემების შენახვას ამ წესებით:": ["By signing in you agree to how we store data:", "Входя, вы соглашаетесь с правилами хранения данных:"],
  "Google-ით შესვლა ვერ მოხერხდა. სცადე თავიდან.": ["Google sign-in did not work. Try again.", "Не удалось войти через Google. Попробуйте ещё раз."],
  "კოდი გამოგიგზავნეთ ელფოსტაზე:": ["We sent a code to", "Мы отправили код на"],
  "6-ნიშნა კოდი": ["6-digit code", "Код из 6 цифр"],
  "შესვლა": ["Sign in", "Войти"],
  "თუ წერილი არ ჩანს, სპამის საქაღალდეც ნახე.": ["If you cannot see the email, check your spam folder.", "Если письма нет, проверьте папку «Спам»."],
  "სხვა ელფოსტა ან ახალი კოდი": ["Another email or a new code", "Другая почта или новый код"],
  "ჩემი შეკვეთები": ["My orders", "Мои заказы"],
  "იგივეს შეკვეთა": ["Order again", "Повторить"],
  "შეკვეთა ჯერ არ გაქვს.": ["You have no orders yet.", "Заказов пока нет."],
  "კატალოგის ნახვა": ["View catalogue", "Смотреть каталог"],
  "მნიშვნელოვანი თარიღები": ["Important dates", "Важные даты"],
  "წინასწარ მოგწერთ ელფოსტაზე, რომ თაიგულის შეკვეთა მოასწრო.": ["We will email you in advance so you have time to order.", "Напишем заранее, чтобы вы успели заказать букет."],
  "შეხსენებები გამორთულია. ჩასართავად ახალი თარიღი დაამატე.": ["Reminders are off. Add a new date to turn them on.", "Напоминания отключены. Добавьте новую дату, чтобы включить их."],
  "შეხსენება": ["Reminder", "Напоминание"],
  "1 დღით ადრე": ["1 day before", "за 1 день"],
  "3 დღით ადრე": ["3 days before", "за 3 дня"],
  "7 დღით ადრე": ["7 days before", "за 7 дней"],
  "თარიღის დამატება": ["Add a date", "Добавить дату"],
  "რა დღეა?": ["What is the occasion?", "Что за день?"],
  "დედის დაბადების დღე": ["Mum’s birthday", "День рождения мамы"],
  "დღე": ["Day", "День"],
  "თვე": ["Month", "Месяц"],
  "თანახმა ვარ, მივიღო შეხსენებები ელფოსტაზე": ["I agree to receive reminders by email", "Я согласен получать напоминания по эл. почте"],
  "დამატება": ["Add", "Добавить"],
  "მისამართები": ["Addresses", "Адреса"],
  "მისამართის დამატება": ["Add an address", "Добавить адрес"],
  "ვისი მისამართია?": ["Whose address is it?", "Чей это адрес?"],
  "დედა, ოფისი…": ["Mum, office…", "Мама, офис…"],
  "შენი მონაცემები": ["Your details", "Ваши данные"],
  "შენახვა": ["Save", "Сохранить"],
  "შენახულია": ["Saved", "Сохранено"],
  "გასვლა": ["Sign out", "Выйти"],
  "ანგარიშის წაშლა": ["Delete account", "Удалить аккаунт"],
  "ეს თაიგული ახლა ამოწურულია.": ["This bouquet is sold out right now.", "Этого букета сейчас нет."],
  "ანგარიში, მისამართები და თარიღები სამუდამოდ წაიშლება. გავაგრძელოთ?": ["Your account, addresses and dates will be deleted for good. Continue?", "Аккаунт, адреса и даты будут удалены навсегда. Продолжить?"],
  "ანგარიში წაიშალა": ["Account deleted", "Аккаунт удалён"],
  'კალათაშია': ['is in your cart', 'в корзине'],
  'დაემატა რჩეულებში': ['Added to favourites', 'Добавлено в избранное'],
  'ამოიშალა რჩეულებიდან': ['Removed from favourites', 'Удалено из избранного'],
  'ბმული დაკოპირდა': ['Link copied', 'Ссылка скопирована'],
  'ამ დღეს თავისუფალი დრო აღარ არის': ['No time slots left on this day', 'На этот день времени больше нет'],
  'ამოწურულია, შეკვეთაში არ ჩაიწერება': ['Sold out, will not be included in the order', 'Нет в наличии, в заказ не войдёт'],
  'წაშლა': ['Remove', 'Удалить'],
  'მიტანის საფასური': ['Delivery fee', 'Стоимость доставки'],
  'სულ': ['Total', 'Итого'],
  'კალათა გასუფთავდეს?': ['Empty the cart?', 'Очистить корзину?'],
  'კალათაში შესაკვეთი თაიგული არ არის.': ['There is nothing to order in your cart.', 'В корзине нет букетов для заказа.'],
  'მიუთითე ტელეფონის ნომერი.': ['Enter your phone number.', 'Укажите номер телефона.'],
  'მიუთითე მიტანის მისამართი.': ['Enter the delivery address.', 'Укажите адрес доставки.'],
  'აირჩიე თარიღი.': ['Choose a date.', 'Выберите дату.'],
  'აირჩიე დრო.': ['Choose a time.', 'Выберите время.'],
  'გამარჯობა! მინდა შეკვეთა monoflowers.ge-დან:': ['Hello! I would like to order from monoflowers.ge:', 'Здравствуйте! Хочу сделать заказ на monoflowers.ge:'],
  'სახელი': ['Name', 'Имя'],
  'ტელეფონი': ['Phone', 'Телефон'],
  'მივალ მაღაზიაში': ['I will come to the shop', 'Приду в магазин'],
  'მისამართი': ['Address', 'Адрес'],
  'მიმღების ტელეფონი': ['Recipient’s phone', 'Телефон получателя'],
  'თარიღი და დრო': ['Date and time', 'Дата и время'],
  'ბარათის ტექსტი': ['Card message', 'Текст открытки'],
  'შენიშვნა': ['Note', 'Примечание'],
};

const COL = { en: 0, ru: 1 };
export const missing = new Set();

export function translator(lang) {
  if (!(lang in COL)) return (x) => x;
  const c = COL[lang];
  return (x) => {
    const hit = D[x];
    if (hit) return hit[c];
    missing.add(x);
    return x;
  };
}

export function clientStrings(lang) {
  if (!(lang in COL)) return {};
  const c = COL[lang];
  return Object.fromEntries([...CLIENT.map((k) => [k, D[k][c]]), ...Object.entries(CLIENT_ONLY).map(([k, v]) => [k, v[c]])]);
}

const DAILY = { en: 'Every day', ru: 'Ежедневно' };

// s.c: the longer texts (copy.js) with prices, hours and contacts from the settings filled in.
function withCopy(s) {
  const put = {
    fee: gel(s.delivery_fee),
    hours: s.hours.charAt(0).toLowerCase() + s.hours.slice(1),
    address: s.address,
    phone: s.phone,
    extras: s.extras.map((x) => x.name.toLowerCase()).join(', '),
    slots: SLOTS.map(slotText).join(', '),
  };
  s.c = JSON.parse(JSON.stringify(COPY[s.lang]).replace(/\{(fee|hours|address|phone|extras|slots)\}/g, (_, k) => JSON.stringify(put[k]).slice(1, -1)));
  return s;
}

// Settings with a language attached: s.t(text) translates, s.u(path) adds the /en or /ru prefix.
export function localizeSettings(s, lang) {
  const t = translator(lang);
  const pre = lang === 'ka' ? '' : '/' + lang;
  const out = { ...s, extras: s.extras || [], lang, t, u: (p) => (p.startsWith('/') && !p.startsWith('/img/') ? pre + p : p) };
  if (lang === 'ka') return withCopy(out);
  const tx = (v) => (v ? t(String(v)) : v);
  const hours = (v) => String(v || '').replace('ყოველდღე', DAILY[lang]);
  for (const k of ['tagline', 'address', 'about', 'delivery_note']) out[k] = tx(s[k]);
  out.hours = hours(s.hours);
  out.extras = (s.extras || []).map((x) => ({ ...x, name: tx(x.name) }));
  out.slides = (s.slides || []).map((x) => ({ ...x, title: tx(x.title), subtitle: tx(x.subtitle), note: /ყოველდღე/.test(x.note || '') ? hours(x.note) : tx(x.note), button_text: tx(x.button_text) }));
  return withCopy(out);
}
