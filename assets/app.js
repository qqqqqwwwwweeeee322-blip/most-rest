/* =========================================================
   Ресторан «Мост» — логика сайта
   ========================================================= */
(function () {
  'use strict';

  var cfg = window.RESTAURANT || {};
  var menu = Array.isArray(window.MENU) ? window.MENU : [];
  var PLACEHOLDER = 'assets/placeholder.svg';
  var STORAGE_KEY = 'most-cart-v1';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function money(value) {
    return new Intl.NumberFormat('ru-RU').format(value || 0) + ' ₽';
  }

  function digits(phone) {
    return String(phone || '').replace(/\D/g, '');
  }

  function telHref(phone) {
    var d = digits(phone);
    return d ? 'tel:+' + d : '#';
  }

  /* ---------- Данные блюд ---------- */
  var items = {};
  menu.forEach(function (cat) {
    (cat.items || []).forEach(function (item, index) {
      var id = cat.id + '--' + index;
      items[id] = {
        id: id,
        categoryId: cat.id,
        category: cat.title,
        title: item.title || 'Блюдо',
        desc: item.desc || item.description || '',
        price: Number(item.price) || 0,
        image: item.image || PLACEHOLDER
      };
    });
  });

  /* ---------- Корзина ---------- */
  var cart = loadCart();

  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      var clean = {};
      Object.keys(raw).forEach(function (id) {
        if (!items[id]) return;
        var qty = Math.max(0, Math.min(99, parseInt(raw[id].qty, 10) || 0));
        if (qty > 0) clean[id] = { id: id, qty: qty };
      });
      return clean;
    } catch (e) {
      return {};
    }
  }

  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* приватный режим */ }
  }

  function cartLines() {
    return Object.keys(cart).map(function (id) {
      var item = items[id];
      return item ? { item: item, qty: cart[id].qty, sum: item.price * cart[id].qty } : null;
    }).filter(Boolean);
  }

  function deliveryInfo() {
    var d = cfg.delivery || {};
    return {
      radiusKm: d.radiusKm == null ? 3 : d.radiusKm,
      freeFromRub: d.freeFromRub == null ? 800 : d.freeFromRub
    };
  }

  function deliveryText(total, mode) {
    var d = deliveryInfo();
    var base = 'Доставка в радиусе ' + d.radiusKm + ' км. От ' + money(d.freeFromRub) + ' — бесплатно; ниже ' + money(d.freeFromRub) + ' — по тарифу такси.';
    if (mode !== 'delivery') return base + ' При самовывозе доставка не требуется.';
    if (total >= d.freeFromRub) return 'Доставка в радиусе ' + d.radiusKm + ' км: бесплатно, если адрес внутри радиуса. Сумма заказа уже от ' + money(d.freeFromRub) + '.';
    return 'Доставка в радиусе ' + d.radiusKm + ' км. Сейчас сумма ниже ' + money(d.freeFromRub) + ' — доставка по тарифу такси.';
  }

  function updateDeliveryNotes(total) {
    var checked = $('input[name="delivery"]:checked');
    var mode = checked ? checked.value : 'pickup';
    var base = deliveryText(total, 'pickup');
    var cartNote = $('#cartDeliveryNote');
    var checkoutNote = $('#checkoutDeliveryNote');
    if (cartNote) cartNote.textContent = base;
    if (checkoutNote) checkoutNote.textContent = deliveryText(total, mode);
  }

  function cartTotals() {
    return cartLines().reduce(function (acc, line) {
      acc.count += line.qty;
      acc.sum += line.sum;
      return acc;
    }, { count: 0, sum: 0 });
  }

  /* =========================================================
     Заполнение шапки, первого экрана и футера
     ========================================================= */
  function fillStatic() {
    document.title = (cfg.name || 'Мост') + ' — ресторан';

    if (cfg.name) {
      $('#heroTitle').textContent = cfg.name.toUpperCase();
      $('.brand__name').textContent = cfg.name.toUpperCase();
      $('.footer__brand').textContent = cfg.name.toUpperCase();
    }
    if (cfg.heroEyebrow) $('#heroEyebrow').textContent = cfg.heroEyebrow;
    if (cfg.heroSubtitle) {
      $('#heroSubtitle').textContent = cfg.heroSubtitle;
      $('.footer__tagline').textContent = cfg.heroSubtitle;
    }
    if (cfg.heroImage) {
      $('#heroBg').style.backgroundImage = 'url("' + cfg.heroImage + '"), url("assets/placeholder-hero.svg")';
    }

    var heroCatalog = $('#heroCatalog');
    if (cfg.catalogUrl) {
      heroCatalog.href = cfg.catalogUrl;
      heroCatalog.hidden = false;
    }

    var phoneText = cfg.phone ? (cfg.phoneText || '+' + cfg.phone) : '';
    var headerPhone = $('#headerPhone');
    headerPhone.textContent = phoneText;
    if (cfg.phone) headerPhone.href = telHref(cfg.phone);

    var contacts = [];
    if (cfg.city || cfg.address) {
      var address = [cfg.city, cfg.address].filter(Boolean).join(', ');
      contacts.push(cfg.mapUrl
        ? '<a href="' + esc(cfg.mapUrl) + '" target="_blank" rel="noopener">' + esc(address) + '</a>'
        : '<span>' + esc(address) + '</span>');
    }
    if (phoneText) contacts.push('<a href="' + telHref(cfg.phone) + '">' + esc(phoneText) + '</a>');
    if (cfg.hours) contacts.push('<span>' + esc(cfg.hours) + '</span>');
    $('#heroContacts').innerHTML = contacts.map(function (c) { return '<span>' + c + '</span>'; }).join('');

    $('#footerAddress').textContent = [cfg.city, cfg.address].filter(Boolean).join(', ');
    $('#footerHours').textContent = cfg.hours || '';
    var footerPhone = $('#footerPhone');
    footerPhone.textContent = phoneText;
    footerPhone.href = telHref(cfg.phone);

    $('#footerCopyright').textContent = '© ' + (cfg.year || new Date().getFullYear()) + ' ' + (cfg.name || 'Мост') + '. Все права защищены.';

    $('#footerLinks').innerHTML = menu.map(function (cat) {
      return '<a href="#' + esc(cat.id) + '">' + esc(cat.title) + '</a>';
    }).join('');

    var socialsHtml = socials().map(function (s) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" aria-label="' + esc(s.label) + '" title="' + esc(s.label) + '">' + s.icon + '</a>';
    }).join('');
    $('#footerSocials').innerHTML = socialsHtml;
    $('#mobileSocials').innerHTML = socialsHtml;

    $('#mobileContacts').innerHTML =
      (cfg.city || cfg.address ? '<p>' + esc([cfg.city, cfg.address].filter(Boolean).join(', ')) + '</p>' : '') +
      (phoneText ? '<p><a href="' + telHref(cfg.phone) + '">' + esc(phoneText) + '</a></p>' : '') +
      (cfg.hours ? '<p>' + esc(cfg.hours) + '</p>' : '');
  }

  var ICONS = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.5 2 2.1 6.4 2.1 11.94c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.54 0 10.04-4.5 10.05-10.04A9.9 9.9 0 0 0 18.9 5.3 9.86 9.86 0 0 0 12.04 2Zm0 18.06h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.73-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.5.11-.11.25-.29.37-.44.13-.15.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.84-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.44.06-.66.31-.23.25-.86.85-.86 2.07s.88 2.4 1 2.56c.12.17 1.75 2.67 4.23 3.74.59.25 1.05.4 1.41.52.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.2-.58.2-1.07.14-1.18-.06-.1-.23-.16-.48-.28Z"/></svg>',
    telegram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3 18.2 20c-.27 1.2-.99 1.5-2 .93l-3.53-2.6-1.7 1.64c-.19.19-.35.35-.71.35l.25-3.58 6.52-5.9c.28-.25-.06-.39-.44-.14L7.2 14.3l-3.46-1.08c-.75-.24-.77-.75.16-1.11l13.5-5.2c.63-.23 1.18.15.98 1.1Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 16.9v2.8a1.7 1.7 0 0 1-1.9 1.7A16.5 16.5 0 0 1 2.7 4.9 1.7 1.7 0 0 1 4.4 3h2.8a1.7 1.7 0 0 1 1.7 1.5c.06.5.2 1 .4 1.5a1.7 1.7 0 0 1-.4 1.8L7.7 9.3a13.4 13.4 0 0 0 5 5l1.5-1.2a1.7 1.7 0 0 1 1.8-.4c.5.2 1 .3 1.5.4a1.7 1.7 0 0 1 1.4 1.8Z"/></svg>'
  };

  function socials() {
    var list = [];
    if (cfg.instagram) list.push({ url: cfg.instagram, label: 'Instagram', icon: ICONS.instagram });
    if (cfg.whatsapp) list.push({ url: cfg.whatsapp, label: 'WhatsApp', icon: ICONS.whatsapp });
    else if (cfg.phone) list.push({ url: 'https://wa.me/' + digits(cfg.phone), label: 'WhatsApp', icon: ICONS.whatsapp });
    if (cfg.catalogUrl) list.push({ url: cfg.catalogUrl, label: 'Каталог в WhatsApp', icon: ICONS.whatsapp });
    if (cfg.telegram) list.push({ url: cfg.telegram, label: 'Telegram', icon: ICONS.telegram });
    if (!list.length && cfg.phone) list.push({ url: telHref(cfg.phone), label: 'Позвонить', icon: ICONS.phone });
    return list;
  }

  /* =========================================================
     Меню и навигация
     ========================================================= */
  function renderMenu() {
    var nav = [];
    var mobileNav = [];
    var sections = [];

    menu.forEach(function (cat, catIndex) {
      var catItems = (cat.items || []).map(function (_, index) { return items[cat.id + '--' + index]; }).filter(Boolean);
      if (!catItems.length) return;

      nav.push('<li><a href="#' + esc(cat.id) + '" data-nav="' + esc(cat.id) + '">' + esc(cat.title) + '</a></li>');
      mobileNav.push('<li><a href="#' + esc(cat.id) + '" data-nav="' + esc(cat.id) + '">' + esc(cat.title) + '</a></li>');

      var cards = catItems.map(function (item) {
        return '' +
          '<article class="product" data-id="' + esc(item.id) + '">' +
            '<button class="product__image" type="button" data-open="' + esc(item.id) + '" aria-label="Подробнее: ' + esc(item.title) + '">' +
              '<img src="' + esc(item.image) + '" alt="' + esc(item.title) + '" loading="lazy">' +
            '</button>' +
            '<div class="product__body">' +
              '<h3 class="product__title" data-open="' + esc(item.id) + '">' + esc(item.title) + '</h3>' +
              (item.desc ? '<p class="product__desc">' + esc(item.desc) + '</p>' : '') +
              '<div class="product__footer">' +
                '<span class="product__price">' + money(item.price) + '</span>' +
                '<button class="product__add" type="button" data-add="' + esc(item.id) + '">В корзину</button>' +
              '</div>' +
            '</div>' +
          '</article>';
      }).join('');

      sections.push('' +
        '<section class="cat-section" id="' + esc(cat.id) + '">' +
          '<div class="cat-section__head">' +
            '<span class="cat-section__num">' + String(catIndex + 1).padStart(2, '0') + '</span>' +
            '<h2 class="cat-section__title">' + esc(cat.title) + '</h2>' +
            '<span class="cat-section__line"></span>' +
            '<span class="cat-section__count">' + catItems.length + ' ' + plural(catItems.length, 'блюдо', 'блюда', 'блюд') + '</span>' +
          '</div>' +
          '<div class="product-grid">' + cards + '</div>' +
        '</section>');
    });

    $('#catNavList').innerHTML = nav.join('');
    $('#mobileNav').innerHTML = mobileNav.join('');
    $('#menuRoot').innerHTML = sections.join('');
  }

  function plural(n, one, few, many) {
    var mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
  }

  function setActiveNav(id) {
    $$('[data-nav]').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-nav') === id);
    });
  }

  function syncActiveNav() {
    var sections = $$('.cat-section');
    if (!sections.length) return;

    var headerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 90;
    var active = sections[0];
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= headerHeight + 24) active = section;
    });
    if (document.body.scrollHeight > window.innerHeight + 20 &&
        window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) {
      active = sections[sections.length - 1];
    }
    setActiveNav(active.id);

    var list = $('#catNavList');
    var link = list && list.querySelector('[data-nav="' + active.id + '"]');
    if (!list || !link) return;
    var listBox = list.getBoundingClientRect();
    var linkBox = link.getBoundingClientRect();
    var left = linkBox.left - listBox.left + list.scrollLeft;
    var target = left - (list.clientWidth - link.offsetWidth) / 2;
    list.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
  }

  function goToSection(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* =========================================================
     Блокировка прокрутки
     ========================================================= */
  var lockCount = 0;
  function lockScroll() {
    lockCount++;
    document.body.classList.add('is-locked');
  }
  function unlockScroll() {
    lockCount = Math.max(0, lockCount - 1);
    if (!lockCount) document.body.classList.remove('is-locked');
  }

  /* =========================================================
     Карточка блюда
     ========================================================= */
  var detailEl = $('#detail');
  var detailOpener = null;

  function openDetail(id) {
    var item = items[id];
    if (!item) return;
    detailOpener = document.activeElement;
    $('#detailImage').src = item.image;
    $('#detailImage').alt = item.title;
    $('#detailCategory').textContent = item.category;
    $('#detailTitle').textContent = item.title;
    $('#detailDesc').textContent = item.desc;
    $('#detailPrice').textContent = money(item.price);
    $('#detailAdd').setAttribute('data-id', id);
    detailEl.classList.add('is-open');
    detailEl.setAttribute('aria-hidden', 'false');
    lockScroll();
    syncFab();
    $('.detail__bar .icon-btn').focus();
  }

  function closeDetail() {
    if (!detailEl.classList.contains('is-open')) return;
    detailEl.classList.remove('is-open');
    detailEl.setAttribute('aria-hidden', 'true');
    unlockScroll();
    syncFab();
    if (detailOpener && detailOpener.focus) detailOpener.focus();
  }

  /* =========================================================
     Корзина
     ========================================================= */
  function addToCart(id) {
    if (!items[id]) return;
    cart[id] = { id: id, qty: Math.min(99, (cart[id] ? cart[id].qty : 0) + 1) };
    saveCart();
    renderCart();
    bumpFab();
  }

  function changeQty(id, delta) {
    if (!cart[id]) return;
    var qty = cart[id].qty + delta;
    if (qty <= 0) delete cart[id];
    else cart[id].qty = Math.min(99, qty);
    saveCart();
    renderCart();
  }

  function clearCart() {
    cart = {};
    saveCart();
    renderCart();
  }

  function bumpFab() {
    var fab = $('#cartFab');
    fab.classList.remove('is-bump');
    void fab.offsetWidth;
    fab.classList.add('is-bump');
  }

  function renderCart() {
    var totals = cartTotals();
    var countEl = $('#cartCount');
    countEl.textContent = totals.count;
    countEl.hidden = totals.count === 0;
    $('#cartSum').textContent = totals.count ? money(totals.sum) : '';
    $('#cartItemsSum').textContent = money(totals.sum);
    $('#cartTotal').textContent = money(totals.sum);
    $('#checkoutTotal').textContent = money(totals.sum);
    $('#toCheckout').disabled = totals.count === 0;
    updateDeliveryNotes(totals.sum);

    var lines = cartLines();
    $('#cartItems').innerHTML = lines.length ? lines.map(function (line) {
      return '' +
        '<div class="cart-line">' +
          '<img src="' + esc(line.item.image) + '" alt="">' +
          '<div>' +
            '<p class="cart-line__title">' + esc(line.item.title) + '</p>' +
            '<p class="cart-line__price">' + money(line.item.price) + ' × ' + line.qty + '</p>' +
          '</div>' +
          '<div class="qty">' +
            '<button type="button" data-qty="-1" data-id="' + esc(line.item.id) + '" aria-label="Уменьшить">−</button>' +
            '<span>' + line.qty + '</span>' +
            '<button type="button" data-qty="1" data-id="' + esc(line.item.id) + '" aria-label="Увеличить">+</button>' +
          '</div>' +
        '</div>';
    }).join('') : '<div class="cart-empty"><span>◌</span>Корзина пока пуста</div>';
  }

  /* =========================================================
     Панель корзины / оформление
     ========================================================= */
  var drawerEl = $('#drawer');
  var drawerPanel = $('#drawerPanel');
  var drawerOpener = null;

  function setView(view) {
    drawerPanel.setAttribute('data-view', view);
    var titles = { cart: 'Корзина', checkout: 'Оформление заказа', success: 'Заказ оформлен' };
    $('#drawerTitle').textContent = titles[view] || 'Корзина';
    $('#drawerBack').hidden = view === 'cart';
  }

  function openDrawer(view) {
    drawerOpener = document.activeElement;
    setView(view || 'cart');
    drawerEl.classList.add('is-open');
    drawerEl.setAttribute('aria-hidden', 'false');
    lockScroll();
    syncFab();
    $('.drawer__head .icon-btn').focus();
  }

  function closeDrawer() {
    if (!drawerEl.classList.contains('is-open')) return;
    drawerEl.classList.remove('is-open');
    drawerEl.setAttribute('aria-hidden', 'true');
    unlockScroll();
    syncFab();
    if (drawerOpener && drawerOpener.focus) drawerOpener.focus();
  }

  function syncFab() {
    var overlayOpen = drawerEl.classList.contains('is-open') || detailEl.classList.contains('is-open') || $('#mobileMenu').classList.contains('is-open');
    $('#cartFab').classList.toggle('is-hidden', overlayOpen);
  }

  /* ---------- Оформление ---------- */
  function formatPhone(input) {
    var d = digits(input.value);
    if (!d) return;
    if (d[0] === '8') d = '7' + d.slice(1);
    if (d[0] !== '7') d = '7' + d;
    d = d.slice(0, 11);
    input.value = '+7 (' + d.slice(1, 4) + (d.length > 4 ? ') ' + d.slice(4, 7) : '') +
      (d.length > 7 ? '-' + d.slice(7, 9) : '') + (d.length > 9 ? '-' + d.slice(9, 11) : '');
  }

  function validateCheckout() {
    var form = $('#checkoutForm');
    var error = $('#checkoutError');
    var name = $('#nameInput');
    var phone = $('#phoneInput');
    var address = $('#addressInput');
    var delivery = $('input[name="delivery"]:checked', form).value;
    var invalid = false;

    [name, phone, address].forEach(function (field) { field.classList.remove('is-invalid'); });

    if (name.value.trim().length < 2) { name.classList.add('is-invalid'); invalid = true; }
    if (digits(phone.value).length < 10) { phone.classList.add('is-invalid'); invalid = true; }
    if (delivery === 'delivery' && address.value.trim().length < 5) { address.classList.add('is-invalid'); invalid = true; }

    if (invalid) {
      error.textContent = 'Проверьте поля, отмеченные цветом';
      error.hidden = false;
      return false;
    }
    error.hidden = true;
    return true;
  }

  async function submitOrder(event) {
    event.preventDefault();
    if (!validateCheckout()) return;

    var form = $('#checkoutForm');
    var formData = new FormData(form);
    var delivery = formData.get('delivery');
    var lines = cartLines();
    var totals = cartTotals();
    var errorEl = $('#checkoutError');
    var submitBtn = form.querySelector('button[type="submit"]');

    var orderPayload = {
      restaurant: cfg.name || 'Семейное пространство - Мост',
      customerName: String(formData.get('name') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      delivery: delivery,
      address: String(formData.get('address') || '').trim(),
      time: String(formData.get('time') || '').trim(),
      comment: String(formData.get('comment') || '').trim(),
      total: totals.sum,
      items: lines.map(function (line) {
        return {
          id: line.item.id,
          name: line.item.title,
          price: line.item.price,
          qty: line.qty,
          whatsappProductId: line.item.whatsappProductId || '',
          iikoProductId: line.item.iikoProductId || ''
        };
      })
    };

    var text = 'Заказ — ' + (cfg.name || 'Семейное пространство - Мост') + '\n';
    lines.forEach(function (line) {
      text += '• ' + line.item.title + ' × ' + line.qty + ' — ' + money(line.sum) + '\n';
    });
    text += 'Итого: ' + money(totals.sum) + '\n';
    text += 'Способ: ' + (delivery === 'delivery' ? 'Доставка' : 'Самовывоз') + '\n';
    text += 'Доставка: ' + deliveryText(totals.sum, delivery) + '\n';
    if (delivery === 'delivery') text += 'Адрес: ' + formData.get('address') + '\n';
    if (formData.get('time')) text += 'Время: ' + formData.get('time') + '\n';
    text += 'Имя: ' + formData.get('name') + '\n';
    text += 'Телефон: ' + formData.get('phone') + '\n';
    if (formData.get('comment')) text += 'Комментарий: ' + formData.get('comment');

    var serverResult = null;
    errorEl.hidden = true;
    if (submitBtn) submitBtn.disabled = true;

    try {
      var res = await fetch(window.ORDER_API || '/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(orderPayload)
      });
      var response = await res.json().catch(function () { return null; });
      if (!res.ok) throw new Error((response && (response.error || response.message)) || ('Сервер вернул ' + res.status));
      if (response && response.paymentRequired) {
        if (response.formUrl) {
          window.location.href = response.formUrl;
          return;
        }
        errorEl.textContent = response.message || 'Оплата требуется, но ссылка на оплату не получена. Ничего не пробито в iiko.';
        errorEl.hidden = false;
        if (submitBtn) submitBtn.disabled = false;
        return;
      }
      serverResult = response;
    } catch (err) {
      errorEl.textContent = (err && err.message ? err.message : 'Не удалось отправить заказ на сервер') + '. Можно дублировать заказ в WhatsApp.';
      errorEl.hidden = false;
      if (submitBtn) submitBtn.disabled = false;
      return;
    }

    if (submitBtn) submitBtn.disabled = false;

    $('#successList').innerHTML = lines.map(function (line) {
      return '<li><span>' + esc(line.item.title) + ' × ' + line.qty + '</span><span>' + money(line.sum) + '</span></li>';
    }).join('') + '<li><span>Итого</span><span>' + money(totals.sum) + '</span></li>';

    var successNote = $('#successNote');
    if (successNote) {
      if (serverResult && serverResult.iikoStatus === 'sent') successNote.textContent = 'Заказ принят. Оператор свяжется с вами; оплата не проводится на сайте.';
      else if (serverResult && serverResult.iikoStatus === 'dry-run') successNote.textContent = 'Сервер проверил заказ в режиме dry-run; в iiko не отправлен.';
      else successNote.textContent = 'Оператор свяжется с вами. Оплата не проводится на сайте.';
    }

    var wa = $('#successWhatsapp');
    if (cfg.phone || cfg.whatsapp) {
      var base = cfg.whatsapp || ('https://wa.me/' + digits(cfg.phone));
      wa.href = base + (base.indexOf('?') === -1 ? '?' : '&') + 'text=' + encodeURIComponent(text);
      wa.hidden = false;
    } else {
      wa.hidden = true;
    }

    clearCart();
    setView('success');
    form.reset();
    $('#addressField').hidden = true;
    $('#addressInput').required = false;
  }

  /* =========================================================
     Мобильное меню
     ========================================================= */
  var mobileMenu = $('#mobileMenu');

  function openMobile() {
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    $('#burgerBtn').setAttribute('aria-expanded', 'true');
    lockScroll();
    syncFab();
    $('#mobileClose').focus();
  }

  function closeMobile() {
    if (!mobileMenu.classList.contains('is-open')) return;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    $('#burgerBtn').setAttribute('aria-expanded', 'false');
    unlockScroll();
    syncFab();
  }

  /* =========================================================
     События
     ========================================================= */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      var add = e.target.closest('[data-add]');
      if (add) { addToCart(add.getAttribute('data-add')); return; }

      var open = e.target.closest('[data-open]');
      if (open) { openDetail(open.getAttribute('data-open')); return; }

      var qty = e.target.closest('[data-qty]');
      if (qty) { changeQty(qty.getAttribute('data-id'), parseInt(qty.getAttribute('data-qty'), 10)); return; }

      var close = e.target.closest('[data-close]');
      if (close) {
        if (close.getAttribute('data-close') === 'detail') closeDetail();
        else closeDrawer();
        return;
      }

      var nav = e.target.closest('[data-nav]');
      if (nav) {
        e.preventDefault();
        if (mobileMenu.classList.contains('is-open')) closeMobile();
        var id = nav.getAttribute('data-nav');
        setTimeout(function () { goToSection(id); }, 0);
        return;
      }

      var anchor = e.target.closest('a[href^="#"]');
      if (anchor && !anchor.classList.contains('brand')) {
        var href = anchor.getAttribute('href');
        if (href && href.length > 1 && document.getElementById(href.slice(1))) {
          e.preventDefault();
          if (mobileMenu.classList.contains('is-open')) closeMobile();
          setTimeout(function () { goToSection(href.slice(1)); }, 0);
        }
      }
    });

    $('#detailAdd').addEventListener('click', function () {
      addToCart(this.getAttribute('data-id'));
      closeDetail();
      openDrawer('cart');
    });

    $('#cartFab').addEventListener('click', function () { openDrawer('cart'); });
    $('#toCheckout').addEventListener('click', function () { setView('checkout'); });
    $('#drawerBack').addEventListener('click', function () { setView('cart'); });
    $('#successClose').addEventListener('click', closeDrawer);

    $('#checkoutForm').addEventListener('submit', submitOrder);
    $('#phoneInput').addEventListener('input', function () { formatPhone(this); });
    $('#checkoutForm').addEventListener('change', function (e) {
      if (e.target.name === 'delivery') {
        var delivery = e.target.value === 'delivery';
        $('#addressField').hidden = !delivery;
        $('#addressInput').required = delivery;
        updateDeliveryNotes(cartTotals().sum);
      }
    });

    $('#burgerBtn').addEventListener('click', openMobile);
    $('#mobileClose').addEventListener('click', closeMobile);

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (detailEl.classList.contains('is-open')) closeDetail();
      else if (drawerEl.classList.contains('is-open')) closeDrawer();
      else closeMobile();
    });

    var scrollTicking = false;
    window.addEventListener('scroll', function () {
      $('#header').classList.toggle('scrolled', window.scrollY > 60);
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(function () {
        syncActiveNav();
        scrollTicking = false;
      });
    }, { passive: true });
    window.addEventListener('resize', syncActiveNav);
  }

  /* =========================================================
     Запуск
     ========================================================= */
  fillStatic();
  renderMenu();
  renderCart();
  bindEvents();
  syncActiveNav();
  if (location.hash && document.getElementById(location.hash.slice(1))) {
    setTimeout(function () { goToSection(location.hash.slice(1)); }, 0);
  }
})();
