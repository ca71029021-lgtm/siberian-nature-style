/* PHASE 7 prototype — interactions */
(function () {
  /* Официальные адреса соцсетей. Пустая строка означает: иконка видима, но переход отключён. */
  var SOCIAL_LINKS = {
    vk: '',
    telegram: 'https://t.me/siberiannaturestyle',
    whatsapp: 'https://wa.me/79231128612',
    livemaster: '',
    gmail: 'mailto:siberiannaturestyle.sns@gmail.com'
  };

  document.querySelectorAll('.social-link[data-social]').forEach(function (link) {
    var url = SOCIAL_LINKS[link.getAttribute('data-social')];
    if (!url) return;
    var wasDisabled = link.classList.contains('is-disabled');
    link.setAttribute('href', url);
    link.classList.remove('is-disabled');
    link.removeAttribute('aria-disabled');
    link.removeAttribute('tabindex');
    if (wasDisabled) {
      var platform = link.getAttribute('data-platform');
      link.setAttribute('aria-label', platform);
      link.setAttribute('title', platform);
    }
    if (/^https?:\/\//.test(url)) {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    } else {
      link.removeAttribute('target');
      link.removeAttribute('rel');
    }
  });

  var hdr = document.getElementById('hdr');
  function onScroll() {
    if (!hdr) return;
    if (window.scrollY > 40) hdr.classList.add('solid');
    else hdr.classList.remove('solid');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = document.getElementById('burger');
  var mmenu = document.getElementById('mmenu');
  var mclose = document.getElementById('mclose');
  if (burger && mmenu) {
    function menuItems() {
      return Array.from(mmenu.querySelectorAll('button:not([disabled]), a[href]'));
    }
    function openMenu() {
      mmenu.inert = false;
      mmenu.setAttribute('aria-hidden', 'false');
      burger.setAttribute('aria-expanded', 'true');
      mmenu.classList.add('open');
      document.body.style.overflow = 'hidden';
      (mclose || menuItems()[0]).focus();
    }
    function closeMenu(restoreFocus) {
      mmenu.classList.remove('open');
      mmenu.setAttribute('aria-hidden', 'true');
      mmenu.inert = true;
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (restoreFocus) burger.focus();
    }
    closeMenu(false);
    burger.addEventListener('click', function () {
      if (mmenu.classList.contains('open')) closeMenu(true);
      else openMenu();
    });
    if (mclose) mclose.addEventListener('click', function () { closeMenu(true); });
    mmenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { closeMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (!mmenu.classList.contains('open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
      }
      if (e.key === 'Tab') {
        var items = menuItems();
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!mmenu.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* MATERIAL: запуск производственного видео по обложке */
  var productionVideo = document.getElementById('production-video');
  var productionPlay = document.querySelector('.production-play');
  if (productionVideo && productionPlay) {
    var productionPlayLabel = productionPlay.querySelector('.production-play-label');
    productionPlay.addEventListener('click', function () {
      productionPlay.hidden = true;
      productionVideo.controls = true;
      var playPromise = productionVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          productionVideo.controls = false;
          productionPlay.hidden = false;
        });
      }
    });
    productionVideo.addEventListener('ended', function () {
      productionVideo.controls = false;
      productionVideo.load();
      productionPlayLabel.textContent = 'Смотреть ещё раз';
      productionPlay.setAttribute('aria-label', 'Смотреть видео «Как создаётся стол» ещё раз');
      productionPlay.hidden = false;
    });
  }

  /* предзаполнение изделия из ?product=ID и темы из ?topic= */
  var fp = document.getElementById('fProduct');
  var qs = new URLSearchParams(location.search);
  if (fp) {
    var pr = qs.get('product');
    if (pr) fp.value = pr;
  }
  if (qs.get('topic') === 'cooperation') {
    var ta = document.querySelector('form textarea');
    if (ta && !ta.value) ta.value = 'Сотрудничество для профессионалов. Тип объекта, изделия, размеры: ';
  }

  /* отправка заявки через WhatsApp с готовым сообщением */
  window.protoSubmit = function (e) {
    e.preventDefault();
    var f = e.target;
    var nameEl = f.querySelector('#fName');
    var telEl = f.querySelector('#fPhone');
    var mailEl = f.querySelector('#fEmail');
    var prodEl = f.querySelector('#fProduct');
    var msgEl = f.querySelector('#fMessage');
    var consentEl = f.querySelector('#fConsent');
    var status = f.querySelector('#formStatus');
    var fields = [nameEl, telEl, mailEl, prodEl, msgEl, consentEl];
    fields.forEach(function (el) { if (el) el.removeAttribute('aria-invalid'); });
    function val(el) { return el ? el.value.trim() : ''; }
    var name = val(nameEl);
    var tel = val(telEl);
    var mail = val(mailEl);
    var prod = val(prodEl);
    var msg = val(msgEl);
    var errors = [];
    if (!name) errors.push({ el: nameEl, text: 'Укажите имя.' });
    if (!tel) errors.push({ el: telEl, text: 'Укажите телефон.' });
    if (!consentEl || !consentEl.checked) errors.push({ el: consentEl, text: 'Подтвердите согласие на обработку персональных данных.' });
    if (mail && mailEl && !mailEl.validity.valid) errors.push({ el: mailEl, text: 'Введите корректный e-mail.' });
    if (errors.length) {
      errors.forEach(function (error) { if (error.el) error.el.setAttribute('aria-invalid', 'true'); });
      if (status) {
        status.textContent = errors.map(function (error) { return error.text; }).join(' ');
        status.setAttribute('data-state', 'error');
      }
      if (errors[0].el) errors[0].el.focus();
      return false;
    }
    var lines = ['Здравствуйте! Заявка с сайта Siberian Nature Style.'];
    if (name) lines.push('Имя: ' + name);
    if (tel) lines.push('Телефон: ' + tel);
    if (mail) lines.push('E-mail: ' + mail);
    if (prod) lines.push('Изделие: ' + prod);
    if (msg) lines.push('Сообщение: ' + msg);
    var url = 'https://wa.me/79236650092?text=' + encodeURIComponent(lines.join('\n'));
    if (status) {
      status.textContent = 'Открываем WhatsApp с готовым сообщением…';
      status.setAttribute('data-state', 'success');
    }
    window.open(url, '_blank', 'noopener');
    return false;
  };
})();
