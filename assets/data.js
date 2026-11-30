/* =====================================================================
   ДАННЫЕ САЙТА — редактируйте этот файл
   =====================================================================

   1. RESTAURANT — контакты, часы работы, соцсети, фото первого экрана.
   2. MENU — разделы и блюда.

   Как добавить фото блюда:
   • положите файл в папку assets/dishes/ (например, assets/dishes/plov.jpg)
   • у блюда укажите  image: 'assets/dishes/plov.jpg'
   • если image не указан, показывается заглушка assets/placeholder.svg

   Фото первого экрана: положите картинку в assets/hero.jpg и укажите
   heroImage: 'assets/hero.jpg'. Рекомендуемый размер: 1600×900 и больше.

   Цены указывайте числом (без «₽»): price: 650
   ===================================================================== */

window.RESTAURANT = {
  name: 'Семейное пространство - Мост',
  city: '',                       // например: г. Махачкала
  address: 'Степной 30/10, 2 этаж', // адрес ресторана
  mapUrl: '',                     // ссылка на 2ГИС / Яндекс.Карты (если есть)
  phone: '79289875801',           // только цифры, например: 79880000000
  phoneText: '+7 928 987-58-01',  // как показан в шапке
  hours: 'Ежедневно, 11:00–22:30',
  instagram: '',                  // полная ссылка на Instagram
  whatsapp: 'https://wa.me/79289875801', // например: https://wa.me/79990000000
  catalogUrl: 'https://wa.me/c/79289875801', // каталог WhatsApp
  telegram: '',                   // например: https://t.me/your_restaurant
  heroImage: '',                  // например: 'assets/hero.jpg'
  heroEyebrow: 'ресторан',
  heroSubtitle: 'Вкус, который соединяет',
  year: new Date().getFullYear(),

  // Доставка: см. текст в интерфейсе; точная такси-сумма уточняется до подтверждения заказа
  delivery: {
    radiusKm: 3,
    freeFromRub: 800,
    freeText: 'Доставка в радиусе 3 км. От 800 ₽ — бесплатно; ниже 800 ₽ — по тарифу такси.',
    belowText: 'Доставка в радиусе 3 км; текущая сумма ниже 800 ₽ — по тарифу такси.',
    freeNowText: 'Сейчас доставка в радиусе 3 км может быть бесплатной; радиус и тариф проверяет ресторан.'
  }
};

/* ================= МЕНЮ =================
   id раздела нужен для якоря и навигации — пишите латиницей без пробелов.
   Порядок разделов и блюд = порядок на сайте.
========================================== */

/* ================= МЕНЮ =================
   Собрано автоматически из публичных wa.me/p-ссылок (проверьте цены/описания).
   Исходные данные: wa-products/products.json. Демо-меню: data.demo.js.
========================================== */

/* ================= МЕНЮ =================
   Собрано автоматически из wa.me/p-ссылок. Разделы выведены по названиям; сверьте.
   Исходные данные: wa-products-all/products.json. Демо: data.demo.js.
========================================== */

/* ================= МЕНЮ =================
   Собрано автоматически из wa.me/p-ссылок. Разделы выведены по названиям; сверьте.
   Исходные данные: wa-products-all/products.json. Демо: data.demo.js.
========================================== */
window.MENU = [
  {
    "id": "rolls",
    "title": "Роллы",
    "items": [
      {
        "title": "Цезарь с курицей",
        "desc": "Рис, нори, сыр моцарелла, куриное филе, помидоры, листья салата, сухари, кляр.",
        "price": 380,
        "image": "assets/dishes/wa/001.jpg",
        "source": "https://wa.me/p/7075039819291536/79289875801",
        "whatsappProductId": "7075039819291536"
      },
      {
        "title": "Филадельфия",
        "desc": "Рис, нори, творожный сыр, лосось.",
        "price": 430,
        "image": "assets/dishes/wa/002.jpg",
        "source": "https://wa.me/p/7487588967975262/79289875801",
        "whatsappProductId": "7487588967975262"
      },
      {
        "title": "Ойси",
        "desc": "Рис, нори, творожный сыр, огурцы, креветка, лосось, икра , лук.",
        "price": 480,
        "image": "assets/dishes/wa/003.jpg",
        "source": "https://wa.me/p/7782699031740251/79289875801",
        "whatsappProductId": "7782699031740251"
      },
      {
        "title": "Филадельфия «Шик»",
        "desc": "Рис, нори, творожный сыр, соус унаги, огурцы, лосось.",
        "price": 430,
        "image": "assets/dishes/wa/004.jpg",
        "source": "https://wa.me/p/7307199706067025/79289875801",
        "whatsappProductId": "7307199706067025"
      },
      {
        "title": "Стамбульская ночь",
        "desc": "Рис, нори, творожный сыр, лосось, огурцы, икра(красная), соус спайси, икра(черная).",
        "price": 430,
        "image": "assets/dishes/wa/005.jpg",
        "source": "https://wa.me/p/7319014004881856/79289875801",
        "whatsappProductId": "7319014004881856"
      },
      {
        "title": "Фуджи",
        "desc": "Рис,нори, творожный сыр, огурцы, угорь, лосось, соус унаги, соус кимчи, кунжут.",
        "price": 480,
        "image": "assets/dishes/wa/006.jpg",
        "source": "https://wa.me/p/24966758852971578/79289875801",
        "whatsappProductId": "24966758852971578"
      },
      {
        "title": "Аляска",
        "desc": "Рис, нори, творожный сыр, огурцы, лосось, кунжут.",
        "price": 420,
        "image": "assets/dishes/wa/007.jpg",
        "source": "https://wa.me/p/7097997666975922/79289875801",
        "whatsappProductId": "7097997666975922"
      },
      {
        "title": "Бакинский вечер",
        "desc": "Рис, нори, творожный сыр, огурцы, креветки, икра(черная), соус унаги, спайси, икра(красная).",
        "price": 430,
        "image": "assets/dishes/wa/008.jpg",
        "source": "https://wa.me/p/8008865969141866/79289875801",
        "whatsappProductId": "8008865969141866"
      },
      {
        "title": "Осака",
        "desc": "Рис, нори, творожный сыр, огурцы, лосось, снежный краб, соус спайси, кимчи, кунжут.",
        "price": 430,
        "image": "assets/dishes/wa/009.jpg",
        "source": "https://wa.me/p/6607071629395870/79289875801",
        "whatsappProductId": "6607071629395870"
      },
      {
        "title": "Калифорния с лососем",
        "desc": "Рис, нори, майонез, огурцы, лосось, икра.",
        "price": 430,
        "image": "assets/dishes/wa/010.jpg",
        "source": "https://wa.me/p/7510927268960019/79289875801",
        "whatsappProductId": "7510927268960019"
      },
      {
        "title": "Калифорния с креветкой",
        "desc": "Рис, нори, майонез, огурцы, креветки, икра.",
        "price": 430,
        "image": "assets/dishes/wa/011.jpg",
        "source": "https://wa.me/p/7635634249803734/79289875801",
        "whatsappProductId": "7635634249803734"
      },
      {
        "title": "Калифорния с крабом",
        "desc": "Рис, нори, майонез, огурцы, краб, икра.",
        "price": 430,
        "image": "assets/dishes/wa/012.jpg",
        "source": "https://wa.me/p/7036536803124225/79289875801",
        "whatsappProductId": "7036536803124225"
      },
      {
        "title": "Император",
        "desc": "Рис,нори,майонез,огурцы, лосось, икра, творожный сыр.",
        "price": 430,
        "image": "assets/dishes/wa/013.jpg",
        "source": "https://wa.me/p/7870544082956976/79289875801",
        "whatsappProductId": "7870544082956976"
      },
      {
        "title": "Канада",
        "desc": "Рис, нори, творожный сыр, огурцы, лосось, угорь, соус унаги, кунжут.",
        "price": 530,
        "image": "assets/dishes/wa/014.jpg",
        "source": "https://wa.me/p/25008170085494759/79289875801",
        "whatsappProductId": "25008170085494759"
      },
      {
        "title": "Бешеный лосось",
        "desc": "Рис, нори, спайси соус, лосось, огурцы, икра, творожный сыр, унаги, кунжут.",
        "price": 430,
        "image": "assets/dishes/wa/015.jpg",
        "source": "https://wa.me/p/7881647271846048/79289875801",
        "whatsappProductId": "7881647271846048"
      },
      {
        "title": "Панко темпура",
        "desc": "Рис, нори, творожный сыр, лосось , икра, огурцы, сухари, кляр.",
        "price": 430,
        "image": "assets/dishes/wa/016.jpg",
        "source": "https://wa.me/p/7186476091482124/79289875801",
        "whatsappProductId": "7186476091482124"
      },
      {
        "title": "Цезарь с креветкой",
        "desc": "Рис, нори, творожный сыр, креветки, кимчи, огурцы, листья салата, кляр, сухари.",
        "price": 430,
        "image": "assets/dishes/wa/017.jpg",
        "source": "https://wa.me/p/7230462983737436/79289875801",
        "whatsappProductId": "7230462983737436"
      },
      {
        "title": "Япоша",
        "desc": "Рис, нори, творожный сыр, лосось, икра, огурцы, кляр, сухари.",
        "price": 430,
        "image": "assets/dishes/wa/018.jpg",
        "source": "https://wa.me/p/7474261869300757/79289875801",
        "whatsappProductId": "7474261869300757"
      },
      {
        "title": "Бангкок",
        "desc": "Рис, нори, креветки, кляр, сухари, кляр, спайси соус.",
        "price": 430,
        "image": "assets/dishes/wa/019.jpg",
        "source": "https://wa.me/p/25261210756855858/79289875801",
        "whatsappProductId": "25261210756855858"
      },
      {
        "title": "Горячая Филадельфия",
        "desc": "Рис, нори, творожный сыр , лосось , сухари, кляр, спайси соус.",
        "price": 430,
        "image": "assets/dishes/wa/020.jpg",
        "source": "https://wa.me/p/7045459685580028/79289875801",
        "whatsappProductId": "7045459685580028"
      },
      {
        "title": "Горячая калифорния",
        "desc": "Рис, нори, творожный сыр, огурцы,лосось, сухари, кляр, соус унаги, икра.",
        "price": 430,
        "image": "assets/dishes/wa/021.jpg",
        "source": "https://wa.me/p/7938842406145017/79289875801",
        "whatsappProductId": "7938842406145017"
      },
      {
        "title": "Горячий Шик",
        "desc": "Рис, нори, творожный сыр, огурцы, лосось, соус спайси, соус унаги, сухари, кляр, икра.",
        "price": 430,
        "image": "assets/dishes/wa/022.jpg",
        "source": "https://wa.me/p/7203457049707348/79289875801",
        "whatsappProductId": "7203457049707348"
      },
      {
        "title": "Запеченный Цезарь с курицей",
        "desc": "Рис, нори, сыр , куриное филе, помидоры, листья салата, сухари, кляр. Запекается под сыром.",
        "price": 520,
        "image": "assets/dishes/wa/023.jpg",
        "source": "https://wa.me/p/7249946858437441/79289875801",
        "whatsappProductId": "7249946858437441"
      },
      {
        "title": "Горячий Мост",
        "desc": "Рис,икра,нори,творожный сыр,огурцы,креветка,спайси соус.",
        "price": 430,
        "image": "assets/dishes/wa/024.jpg",
        "source": "https://wa.me/p/9036078079809392/79289875801",
        "whatsappProductId": "9036078079809392"
      },
      {
        "title": "Холодный «Цезарь»",
        "desc": "Рис,нори,помидоры,курица,листья салата,сыр творожный,соус унаги ,пармезан",
        "price": 480,
        "image": "assets/dishes/wa/025.jpg",
        "source": "https://wa.me/p/26891494753839675/79289875801",
        "whatsappProductId": "26891494753839675"
      },
      {
        "title": "Запеченный Спайси",
        "desc": "Рис,нори,курица,соус цезарь,помидоры,листья салата,кляр ,сухари,Спайси шапочка",
        "price": 500,
        "image": "assets/dishes/wa/026.jpg",
        "source": "https://wa.me/p/27215391438086561/79289875801",
        "whatsappProductId": "27215391438086561"
      },
      {
        "title": "Запеченная Калифорния",
        "desc": "Рис,нори,майонез,лосось,огурец,икра,запекается под сыром",
        "price": 500,
        "image": "assets/dishes/wa/027.jpg",
        "source": "https://wa.me/p/26554764960886080/79289875801",
        "whatsappProductId": "26554764960886080"
      }
    ]
  },
  {
    "id": "pizza",
    "title": "Пицца",
    "items": [
      {
        "title": "Сицилия",
        "desc": "Томатный соус,сыр моцарелла,колбаса, халапень.",
        "price": 480,
        "image": "assets/dishes/wa/028.jpg",
        "source": "https://wa.me/p/25376627455283989/79289875801",
        "whatsappProductId": "25376627455283989"
      },
      {
        "title": "Ассорти",
        "desc": "Соус , фарш говяжий, куриное филе, грибы , помидоры, колбаса, сыр моцарелла.",
        "price": 480,
        "image": "assets/dishes/wa/029.jpg",
        "source": "https://wa.me/p/7424335210922641/79289875801",
        "whatsappProductId": "7424335210922641"
      },
      {
        "title": "Мясная",
        "desc": "Соус, сыр моцарелла, фарш , помидоры",
        "price": 480,
        "image": "assets/dishes/wa/030.jpg",
        "source": "https://wa.me/p/7092119027576707/79289875801",
        "whatsappProductId": "7092119027576707"
      },
      {
        "title": "Жульен",
        "desc": "Соус, сыр моцарелла , филе куриное, грибы.",
        "price": 480,
        "image": "assets/dishes/wa/031.jpg",
        "source": "https://wa.me/p/7380612588671236/79289875801",
        "whatsappProductId": "7380612588671236"
      },
      {
        "title": "Цезарь",
        "desc": "Соус цезарь, сыр моцарелла, листья салата, филе куриное, помидоры , пармезан.",
        "price": 480,
        "image": "assets/dishes/wa/032.jpg",
        "source": "https://wa.me/p/7844498498893757/79289875801",
        "whatsappProductId": "7844498498893757"
      },
      {
        "title": "Курица с грибами",
        "desc": "Соус, сыр моцарелла, куриное филе, грибы, помидоры.",
        "price": 480,
        "image": "assets/dishes/wa/033.jpg",
        "source": "https://wa.me/p/25692684996985331/79289875801",
        "whatsappProductId": "25692684996985331"
      },
      {
        "title": "4 сыра",
        "desc": "Сырный соус, сыр моцарелла, сыр пармезан, творожный сыр.",
        "price": 480,
        "image": "assets/dishes/wa/034.jpg",
        "source": "https://wa.me/p/7366568210089844/79289875801",
        "whatsappProductId": "7366568210089844"
      },
      {
        "title": "Пепперони",
        "desc": "Соус, сыр моцарелла, колбаса.",
        "price": 480,
        "image": "assets/dishes/wa/035.jpg",
        "source": "https://wa.me/p/6587543784681371/79289875801",
        "whatsappProductId": "6587543784681371"
      },
      {
        "title": "Грибная",
        "desc": "Соус, сыр моцарелла, грибы, помидоры.",
        "price": 480,
        "image": "assets/dishes/wa/036.jpg",
        "source": "https://wa.me/p/8153975257968421/79289875801",
        "whatsappProductId": "8153975257968421"
      },
      {
        "title": "Куриная",
        "desc": "Соус, сыр моцарелла, куриное филе, помидоры.",
        "price": 480,
        "image": "assets/dishes/wa/037.jpg",
        "source": "https://wa.me/p/7120418588067331/79289875801",
        "whatsappProductId": "7120418588067331"
      },
      {
        "title": "Маргарита",
        "desc": "Соус, сыр моцарелла, помидоры.",
        "price": 480,
        "image": "assets/dishes/wa/038.jpg",
        "source": "https://wa.me/p/7713051022038238/79289875801",
        "whatsappProductId": "7713051022038238"
      },
      {
        "title": "Четыре сезона",
        "desc": "Пицца соус,моцарелла,грибы,курица,колбаса,фарш,помидоры.",
        "price": 530,
        "image": "assets/dishes/wa/039.jpg",
        "source": "https://wa.me/p/28442418968690005/79289875801",
        "whatsappProductId": "28442418968690005"
      },
      {
        "title": "Охотничья",
        "desc": "Соус, сыр моцарелла, колбаса, охотничьи колбаски, маринованные огурцы, спайси.",
        "price": 530,
        "image": "assets/dishes/wa/040.jpg",
        "source": "https://wa.me/p/7882783711784724/79289875801",
        "whatsappProductId": "7882783711784724"
      },
      {
        "title": "Барбекю",
        "desc": "Соус, фарш, грибы, красный лук, моцарелла, соус барбекю.",
        "price": 530,
        "image": "assets/dishes/wa/041.jpg",
        "source": "https://wa.me/p/8180532195307144/79289875801",
        "whatsappProductId": "8180532195307144"
      },
      {
        "title": "Ойси",
        "desc": "Соус, моцарелла, лосось, креветки, творожный сыр, лук, икра, соус унаги, соус спайси.",
        "price": 700,
        "image": "assets/dishes/wa/042.jpg",
        "source": "https://wa.me/p/25057966520516146/79289875801",
        "whatsappProductId": "25057966520516146"
      },
      {
        "title": "Пицца с креветками",
        "desc": "Соу Takemura,сыр моцарелла,креветки, соус спайси.",
        "price": 700,
        "image": "assets/dishes/wa/043.jpg",
        "source": "https://wa.me/p/6979407875504381/79289875801",
        "whatsappProductId": "6979407875504381"
      },
      {
        "title": "Пицца с лососем",
        "desc": "Соус Takemura, сыр моцарелла, лосось, соус цезарь.",
        "price": 700,
        "image": "assets/dishes/wa/044.jpg",
        "source": "https://wa.me/p/7953652951311431/79289875801",
        "whatsappProductId": "7953652951311431"
      },
      {
        "title": "Морепродукты",
        "desc": "Соус Takemura, сыр моцарелла, креветки, лосось, соус цезарь.",
        "price": 700,
        "image": "assets/dishes/wa/045.jpg",
        "source": "https://wa.me/p/7814081228610618/79289875801",
        "whatsappProductId": "7814081228610618"
      },
      {
        "title": "Молодежная",
        "desc": "Соус цезарь ,сыр моцарелла,помидоры,наггетсы,фри,сырный соус",
        "price": 500,
        "image": "assets/dishes/wa/046.jpg",
        "source": "https://wa.me/p/26837006812628780/79289875801",
        "whatsappProductId": "26837006812628780"
      },
      {
        "title": "Мексика (острая)",
        "desc": "Пицца соус,сыр моцарелла ,фарш,помидоры,халапеньо",
        "price": 480,
        "image": "assets/dishes/wa/047.jpg",
        "source": "https://wa.me/p/27549176071345995/79289875801",
        "whatsappProductId": "27549176071345995"
      },
      {
        "title": "Турецкая",
        "desc": "Пицца соус,сыр моцарелла ,куриное филе,грибы,болгарский перец,сыр фетакса,маслины,кукуруза,помидоры",
        "price": 530,
        "image": "assets/dishes/wa/048.jpg",
        "source": "https://wa.me/p/35652081451105813/79289875801",
        "whatsappProductId": "35652081451105813"
      }
    ]
  },
  {
    "id": "starters",
    "title": "К столу",
    "items": [
      {
        "title": "По-деревенски",
        "desc": "200 гр",
        "price": 200,
        "image": "assets/dishes/wa/049.jpg",
        "source": "https://wa.me/p/25295177423461769/79289875801",
        "whatsappProductId": "25295177423461769"
      },
      {
        "title": "Фри",
        "desc": "200 гр",
        "price": 200,
        "image": "assets/dishes/wa/050.jpg",
        "source": "https://wa.me/p/7858977427445661/79289875801",
        "whatsappProductId": "7858977427445661"
      },
      {
        "title": "Креветки в кляре",
        "desc": "",
        "price": 500,
        "image": "assets/dishes/wa/051.jpg",
        "source": "https://wa.me/p/25033474926267086/79289875801",
        "whatsappProductId": "25033474926267086"
      },
      {
        "title": "Наггетсы",
        "desc": "8 штук",
        "price": 250,
        "image": "assets/dishes/wa/052.jpg",
        "source": "https://wa.me/p/25620321784218288/79289875801",
        "whatsappProductId": "25620321784218288"
      },
      {
        "title": "Стрипсы",
        "desc": "5 штук",
        "price": 280,
        "image": "assets/dishes/wa/053.jpg",
        "source": "https://wa.me/p/7957861547577053/79289875801",
        "whatsappProductId": "7957861547577053"
      },
      {
        "title": "Крылышки острые",
        "desc": "5 штук",
        "price": 300,
        "image": "assets/dishes/wa/054.jpg",
        "source": "https://wa.me/p/24832037059716561/79289875801",
        "whatsappProductId": "24832037059716561"
      },
      {
        "title": "Курица по-французски",
        "desc": "На выбор Картофель фри/картофель по-деревенски Соус сырный/кетчуп",
        "price": 450,
        "image": "assets/dishes/wa/055.jpg",
        "source": "https://wa.me/p/29795758193447090/79289875801",
        "whatsappProductId": "29795758193447090"
      },
      {
        "title": "Курица по-арабски",
        "desc": "На выбор Картофель фри /картофель по-деревенски Сырный соус/кетчуп",
        "price": 450,
        "image": "assets/dishes/wa/056.jpg",
        "source": "https://wa.me/p/29953716030981845/79289875801",
        "whatsappProductId": "29953716030981845"
      }
    ]
  },
  {
    "id": "burgers",
    "title": "Бургеры",
    "items": [
      {
        "title": "Бургер мясной",
        "desc": "Котлета, листья салата , соленые огурцы, помидор, красный лук, сыр чеддер, соуса.",
        "price": 350,
        "image": "assets/dishes/wa/057.jpg",
        "source": "https://wa.me/p/25000861769561299/79289875801",
        "whatsappProductId": "25000861769561299"
      },
      {
        "title": "Бургер куриный",
        "desc": "Котлета, листья салата , соленые огурцы, помидор, красный лук, сыр чеддер, соуса.",
        "price": 350,
        "image": "assets/dishes/wa/058.jpg",
        "source": "https://wa.me/p/8219217054760373/79289875801",
        "whatsappProductId": "8219217054760373"
      }
    ]
  },
  {
    "id": "gyro",
    "title": "Гиро",
    "items": [
      {
        "title": "Гиро классик",
        "desc": "Соус, помидоры, огурцы, курица, фри.",
        "price": 250,
        "image": "assets/dishes/wa/059.jpg",
        "source": "https://wa.me/p/7567205010006783/79289875801",
        "whatsappProductId": "7567205010006783"
      },
      {
        "title": "Гиро сырный",
        "desc": "Соус сырный , помидоры, огурцы, курица, фри.",
        "price": 250,
        "image": "assets/dishes/wa/060.jpg",
        "source": "https://wa.me/p/7320761034667112/79289875801",
        "whatsappProductId": "7320761034667112"
      },
      {
        "title": "Гиро острый",
        "desc": "Соус, помидоры, огурцы, курица, халапень, фри.",
        "price": 270,
        "image": "assets/dishes/wa/061.jpg",
        "source": "https://wa.me/p/7440185296017662/79289875801",
        "whatsappProductId": "7440185296017662"
      },
      {
        "title": "Гиро сырно-острое",
        "desc": "Соус сырный, помидоры, огурцы,курица,халапеньо, фри",
        "price": 300,
        "image": "assets/dishes/wa/062.jpg",
        "source": "https://wa.me/p/24058755787114435/79289875801",
        "whatsappProductId": "24058755787114435"
      }
    ]
  },
  {
    "id": "shawarma",
    "title": "Шаурма",
    "items": [
      {
        "title": "Шаурма в тандыре",
        "desc": "Куриная",
        "price": 180,
        "image": "assets/dishes/wa/063.jpg",
        "source": "https://wa.me/p/7361377683910836/79289875801",
        "whatsappProductId": "7361377683910836"
      },
      {
        "title": "Шаурма в булке",
        "desc": "Куриная",
        "price": 180,
        "image": "assets/dishes/wa/064.jpg",
        "source": "https://wa.me/p/25247519321530772/79289875801",
        "whatsappProductId": "25247519321530772"
      },
      {
        "title": "Шаурма в лаваше",
        "desc": "Куриная",
        "price": 180,
        "image": "assets/dishes/wa/065.jpg",
        "source": "https://wa.me/p/7417053218348408/79289875801",
        "whatsappProductId": "7417053218348408"
      }
    ]
  },
  {
    "id": "pasta",
    "title": "Паста и лапша",
    "items": [
      {
        "title": "Фетучини",
        "desc": "Курица,лапша,грибы,сливки,пармезан",
        "price": 420,
        "image": "assets/dishes/wa/083.jpg",
        "source": "https://wa.me/p/8953302524756582/79289875801",
        "whatsappProductId": "8953302524756582"
      },
      {
        "title": "Удон с курицей",
        "desc": "Курица,морковь,лук,перец,грибы,лапша,зеленый лук,кунжут",
        "price": 400,
        "image": "assets/dishes/wa/084.jpg",
        "source": "https://wa.me/p/8785001861552957/79289875801",
        "whatsappProductId": "8785001861552957"
      },
      {
        "title": "Удон с креветками",
        "desc": "Креветки,морковь,лук,перец,грибы,лапша,зеленый лук,кунжут",
        "price": 450,
        "image": "assets/dishes/wa/085.jpg",
        "source": "https://wa.me/p/28212435835037708/79289875801",
        "whatsappProductId": "28212435835037708"
      }
    ]
  },
  {
    "id": "soup",
    "title": "Супы",
    "items": [
      {
        "title": "Том ям",
        "desc": "Соус том ям,кальмары,креветки,мидии,лосось,грибы,рис,лимон",
        "price": 550,
        "image": "assets/dishes/wa/086.jpg",
        "source": "https://wa.me/p/9005269516234313/79289875801",
        "whatsappProductId": "9005269516234313"
      }
    ]
  },
  {
    "id": "salads",
    "title": "Салаты",
    "items": [
      {
        "title": "Салат \"Классический\"",
        "desc": "Помидоры,огурцы,листья салата,лук,перец,масло",
        "price": 300,
        "image": "assets/dishes/wa/087.jpg",
        "source": "https://wa.me/p/8933649436755672/79289875801",
        "whatsappProductId": "8933649436755672"
      },
      {
        "title": "Салат \"Греческий\"",
        "desc": "Листья салат,перец,лук,помидоры,огурцы,маслины,сыр фетакса,орегано,соус греческий",
        "price": 350,
        "image": "assets/dishes/wa/088.jpg",
        "source": "https://wa.me/p/9457991217585387/79289875801",
        "whatsappProductId": "9457991217585387"
      },
      {
        "title": "Салат \"Авокадо с креветками\"",
        "desc": "Авокадо,листья салата,стручковая фасоль,помидоры,огурцы,креветки,соус ,картофель",
        "price": 390,
        "image": "assets/dishes/wa/089.jpg",
        "source": "https://wa.me/p/9341124755952361/79289875801",
        "whatsappProductId": "9341124755952361"
      },
      {
        "title": "Салат \"Цезарь с креветками\"",
        "desc": "Листья салата,креветки,сухари,помидоры,соус цезарь,пармезан",
        "price": 350,
        "image": "assets/dishes/wa/090.jpg",
        "source": "https://wa.me/p/23901646092758180/79289875801",
        "whatsappProductId": "23901646092758180"
      },
      {
        "title": "Салат \"Цезарь с курицей\"",
        "desc": "Листья салата,курица,сухари,помидоры,соус цезарь,пармезан",
        "price": 320,
        "image": "assets/dishes/wa/091.jpg",
        "source": "https://wa.me/p/8935983279804471/79289875801",
        "whatsappProductId": "8935983279804471"
      },
      {
        "title": "Салат с хрустящими баклажанами",
        "desc": "",
        "price": 380,
        "image": "assets/dishes/wa/092.jpg",
        "source": "https://wa.me/p/30354727160809393/79289875801",
        "whatsappProductId": "30354727160809393"
      }
    ]
  },
  {
    "id": "bowls",
    "title": "Боулы",
    "items": [
      {
        "title": "Боул с лососем",
        "desc": "Листья салата,кукуруза,авокадо,лосось,бобы,рис,чука,кунжут,соус",
        "price": 450,
        "image": "assets/dishes/wa/093.jpg",
        "source": "https://wa.me/p/9011376995637993/79289875801",
        "whatsappProductId": "9011376995637993"
      },
      {
        "title": "Боул с курицей",
        "desc": "Листья салата,кукуруза,авокадо,помидоры,рис,курица,кунжут,соус",
        "price": 400,
        "image": "assets/dishes/wa/094.jpg",
        "source": "https://wa.me/p/28953533260912633/79289875801",
        "whatsappProductId": "28953533260912633"
      },
      {
        "title": "Боул с креветками",
        "desc": "Листья салата,кукуруза,авокадо,креветки,бобы,рис,чука,кунжут,соус",
        "price": 450,
        "image": "assets/dishes/wa/095.jpg",
        "source": "https://wa.me/p/28369895432624317/79289875801",
        "whatsappProductId": "28369895432624317"
      }
    ]
  },
  {
    "id": "sauces",
    "title": "Соусы",
    "items": [
      {
        "title": "Халапенью",
        "desc": "",
        "price": 50,
        "image": "assets/dishes/wa/066.jpg",
        "source": "https://wa.me/p/7221263651333783/79289875801",
        "whatsappProductId": "7221263651333783"
      },
      {
        "title": "Имбирь",
        "desc": "",
        "price": 50,
        "image": "assets/dishes/wa/067.jpg",
        "source": "https://wa.me/p/7353914758026566/79289875801",
        "whatsappProductId": "7353914758026566"
      },
      {
        "title": "Васаби",
        "desc": "",
        "price": 50,
        "image": "assets/dishes/wa/068.jpg",
        "source": "https://wa.me/p/7123749734402038/79289875801",
        "whatsappProductId": "7123749734402038"
      },
      {
        "title": "Спайси соус",
        "desc": "",
        "price": 50,
        "image": "assets/dishes/wa/069.jpg",
        "source": "https://wa.me/p/7358519997529962/79289875801",
        "whatsappProductId": "7358519997529962"
      },
      {
        "title": "Соевый соус",
        "desc": "",
        "price": 50,
        "image": "assets/dishes/wa/070.jpg",
        "source": "https://wa.me/p/7402800276453392/79289875801",
        "whatsappProductId": "7402800276453392"
      },
      {
        "title": "Ореховый соус",
        "desc": "",
        "price": 50,
        "image": "assets/dishes/wa/071.jpg",
        "source": "https://wa.me/p/8112082458821463/79289875801",
        "whatsappProductId": "8112082458821463"
      },
      {
        "title": "Кетчуп",
        "desc": "",
        "price": 50,
        "image": "assets/dishes/wa/072.jpg",
        "source": "https://wa.me/p/7775152455828025/79289875801",
        "whatsappProductId": "7775152455828025"
      },
      {
        "title": "Соус сырный",
        "desc": "",
        "price": 50,
        "image": "assets/dishes/wa/073.jpg",
        "source": "https://wa.me/p/8399583010058567/79289875801",
        "whatsappProductId": "8399583010058567"
      }
    ]
  },
  {
    "id": "drinks",
    "title": "Напитки",
    "items": [
      {
        "title": "Пепси",
        "desc": "2л",
        "price": 200,
        "image": "assets/dishes/wa/074.jpg",
        "source": "https://wa.me/p/7250061311709352/79289875801",
        "whatsappProductId": "7250061311709352"
      },
      {
        "title": "Пепси",
        "desc": "1л",
        "price": 150,
        "image": "assets/dishes/wa/075.jpg",
        "source": "https://wa.me/p/7605131822864471/79289875801",
        "whatsappProductId": "7605131822864471"
      },
      {
        "title": "Палпи",
        "desc": "1л",
        "price": 150,
        "image": "assets/dishes/wa/076.jpg",
        "source": "https://wa.me/p/24998348973146908/79289875801",
        "whatsappProductId": "24998348973146908"
      },
      {
        "title": "Мультифрукт",
        "desc": "1л",
        "price": 150,
        "image": "assets/dishes/wa/077.jpg",
        "source": "https://wa.me/p/25160410703605043/79289875801",
        "whatsappProductId": "25160410703605043"
      },
      {
        "title": "Coca Cola",
        "desc": "Жб",
        "price": 100,
        "image": "assets/dishes/wa/078.jpg",
        "source": "https://wa.me/p/6731338650300260/79289875801",
        "whatsappProductId": "6731338650300260"
      },
      {
        "title": "Coca Cola",
        "desc": "2л",
        "price": 200,
        "image": "assets/dishes/wa/079.jpg",
        "source": "https://wa.me/p/7766325313378552/79289875801",
        "whatsappProductId": "7766325313378552"
      },
      {
        "title": "Coca Cola",
        "desc": "1л",
        "price": 150,
        "image": "assets/dishes/wa/080.jpg",
        "source": "https://wa.me/p/7583257525059003/79289875801",
        "whatsappProductId": "7583257525059003"
      },
      {
        "title": "Gorilla mango",
        "desc": "",
        "price": 100,
        "image": "assets/dishes/wa/081.jpg",
        "source": "https://wa.me/p/7309172842499692/79289875801",
        "whatsappProductId": "7309172842499692"
      },
      {
        "title": "Адриналин",
        "desc": "",
        "price": 150,
        "image": "assets/dishes/wa/082.jpg",
        "source": "https://wa.me/p/8269634739804578/79289875801",
        "whatsappProductId": "8269634739804578"
      }
    ]
  }
];
