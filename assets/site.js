/* Zanzibar MindCare — shared behaviour */
(function () {
  'use strict';

  /* Year in footer */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* Header shadow on scroll */
  var header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 8);
    }, { passive: true });
  }

  /* Mobile menu */
  var hbg = document.getElementById('hbg');
  var mob = document.getElementById('mob');
  if (hbg && mob) {
    hbg.addEventListener('click', function () {
      var open = hbg.getAttribute('aria-expanded') === 'true';
      hbg.setAttribute('aria-expanded', String(!open));
      mob.classList.toggle('open', !open);
    });
    mob.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        hbg.setAttribute('aria-expanded', 'false');
        mob.classList.remove('open');
      });
    });
  }

  /* Desktop dropdowns */
  var dropBtns = document.querySelectorAll('.drop-btn');
  function closeAll(except) {
    dropBtns.forEach(function (b) { if (b !== except) b.setAttribute('aria-expanded', 'false'); });
  }
  dropBtns.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = btn.getAttribute('aria-expanded') === 'true';
      closeAll(btn);
      btn.setAttribute('aria-expanded', String(!open));
    });
  });
  document.querySelectorAll('.drop-menu a').forEach(function (a) {
    a.addEventListener('click', function () { closeAll(null); });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.drop')) closeAll(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('.drop-btn[aria-expanded="true"]');
    if (open) { closeAll(null); open.focus(); }
  });

  /* Fade-up on scroll */
  var fus = document.querySelectorAll('.fu');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    fus.forEach(function (el) { io.observe(el); });
  } else {
    fus.forEach(function (el) { el.classList.add('in'); });
  }

  /* Contact form */
  var form = document.getElementById('contact-form');
  if (!form) return;

  /* Pre-select the topic from ?topic=... */
  var topic = new URLSearchParams(window.location.search).get('topic');
  var select = document.getElementById('topic');
  if (topic && select) {
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].getAttribute('data-key') === topic) { select.selectedIndex = i; break; }
    }
  }

  var ok = document.getElementById('form-success');
  var err = document.getElementById('form-error');
  var errText = document.getElementById('form-error-text');
  var btn = document.getElementById('submit-btn');
  var defaultErr = errText ? errText.innerHTML : '';

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    ok.style.display = 'none';
    err.style.display = 'none';
    var name = form.elements['name'].value.trim();
    var email = form.elements['email'].value.trim();
    var message = form.elements['message'].value.trim();
    var consent = form.elements['consent'].checked;
    if (!name || !email || !message || !consent) {
      errText.textContent = 'Please add your name, email address and message, and tick the privacy box, before sending.';
      err.style.display = 'block';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Sending…';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('send failed');
        form.reset();
        form.style.display = 'none';
        ok.style.display = 'block';
        ok.focus();
      })
      .catch(function () {
        errText.innerHTML = defaultErr;
        err.style.display = 'block';
        btn.disabled = false;
        btn.textContent = 'Send message';
      });
  });
})();
