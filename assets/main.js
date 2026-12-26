(function () {
  var page = document.body.dataset.page;
  var form = document.querySelector('.lead-form');
  var status = form.querySelector('.status');
  var button = form.querySelector('button');

  function show(text, kind) {
    status.textContent = text;
    status.className = 'status ' + (kind || '');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    ['ism', 'telefon'].forEach(function (name) {
      var el = form.elements[name];
      var ok = name === 'telefon' ? /^\d{9,15}$/.test(el.value.replace(/[\s()+-]/g, '')) : el.value.trim().length > 1;
      el.classList.toggle('invalid', !ok);
      if (!ok && !bad) bad = el;
    });
    if (bad) {
      show("Ism familiya va telefon raqamini to'liq yozing.", 'err');
      bad.focus();
      return;
    }
    if (!form.elements.rozilik.checked) {
      show("Davom etish uchun rozilik katagini belgilang.", 'err');
      return;
    }
    if (!window.LEADS_URL) {
      show("Forma hali jadvalga ulanmagan.", 'err');
      return;
    }
    var data = new URLSearchParams(new FormData(form));
    data.set('sahifa', page);
    button.disabled = true;
    show('Yuborilmoqda…');
    fetch(window.LEADS_URL, { method: 'POST', body: data })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (!r.ok) throw new Error(r.error);
        form.reset();
        show("Rahmat! Tez orada siz bilan bog'lanamiz.", 'ok');
      })
      .catch(function () { show("Yuborib bo'lmadi. Birozdan keyin qayta urinib ko'ring.", 'err'); })
      .finally(function () { button.disabled = false; });
  });

  // Fikrlar bo'limi: ro'yxat bo'sh bo'lsa yashirin. ?namuna=1 joylashuvni ko'rsatadi.
  var list = (window.REVIEWS || []).filter(function (r) { return !r.sahifa || r.sahifa === page; });
  if (!list.length && /[?&]namuna=1/.test(location.search)) {
    list = [{ ism: 'Namuna joyi 1' }, { ism: 'Namuna joyi 2' }];
  }
  if (!list.length) return;
  var box = document.querySelector('.review-list');
  function add(parent, tag, props) {
    var el = document.createElement(tag);
    Object.assign(el, props || {});
    parent.appendChild(el);
    return el;
  }
  list.forEach(function (r) {
    var card = add(box, 'div', { className: 'review' });
    if (r.foto) add(card, 'img', { src: '../media/' + r.foto, alt: r.ism, loading: 'lazy' });
    else add(card, 'div', { className: 'ph', textContent: 'Foto' });
    var body = add(card, 'div', { className: 'body' });
    add(body, 'b', { textContent: r.ism });
    if (r.matn) add(body, 'p', { textContent: r.matn });
    add(body, 'audio', { controls: true, preload: 'none', src: r.audio ? '../media/' + r.audio : '' });
  });
  document.querySelector('.reviews').hidden = false;
})();
