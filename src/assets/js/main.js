// Small enhancements only; the page works fully without JavaScript.
(function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');

  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var hasIO = 'IntersectionObserver' in window;

  // Highlight the menu item for the section in view.
  if (hasIO) {
    var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = byId[entry.target.id];
        if (link && entry.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.remove('active'); });
          link.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  }

  // Scroll progress bar and timeline fill, updated once per frame.
  var header = document.querySelector('.site-header');
  var timeline = document.querySelector('.timeline');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.style.setProperty('--scroll', max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : 0);
      if (timeline && !reduceMotion) {
        var r = timeline.getBoundingClientRect();
        var p = (window.innerHeight * 0.65 - r.top) / r.height;
        timeline.style.setProperty('--progress', Math.max(0, Math.min(1, p)).toFixed(4));
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (reduceMotion) return;

  // Role line types out.
  var role = document.querySelector('.hero-role');
  if (role) {
    var text = role.textContent;
    role.textContent = '';
    var spoken = document.createElement('span');
    spoken.className = 'visually-hidden';
    spoken.textContent = text;
    var shown = document.createElement('span');
    shown.setAttribute('aria-hidden', 'true');
    var caret = document.createElement('span');
    caret.className = 'type-caret';
    caret.setAttribute('aria-hidden', 'true');
    role.append(spoken, shown, caret);
    var i = 0;
    setTimeout(function step() {
      shown.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(step, 32);
    }, 450);
  }

  // Stats count up when they first come into view.
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var start = null;
    function frame(t) {
      if (start === null) start = t;
      var k = Math.min(1, (t - start) / 1400);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased) + (k === 1 ? suffix : '');
      if (k < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Reveal blocks as they scroll into view, staggered among siblings.
  if (hasIO) {
    var groups = [
      '.section-kicker', '.section h2', '.prose > p', '.looking-for', '.job',
      '.card', '.skill-group', '.credentials li', '.contact-lead', '.contact-actions'
    ];
    var targets = document.querySelectorAll(groups.join(','));
    targets.forEach(function (el) {
      var parent = el.parentElement;
      var siblings = parent ? Array.prototype.filter.call(parent.children, function (c) { return c.matches(groups.join(',')); }) : [];
      el.style.setProperty('--d', Math.min(siblings.indexOf(el), 5));
      el.classList.add('reveal');
    });
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('in');
        revealer.unobserve(el);
        // Once it has arrived, hand the element back to its own hover transitions.
        setTimeout(function () { el.classList.remove('reveal'); el.style.removeProperty('--d'); }, 1300);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    targets.forEach(function (el) { revealer.observe(el); });

    var counters = document.querySelectorAll('[data-count]');
    var counter = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        counter.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = '0'; counter.observe(el); });
  }

  // Spotlight that follows the pointer on project cards.
  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
})();
