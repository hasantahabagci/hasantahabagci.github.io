// Hover thumbnails: a video inside .thumb plays while its row is hovered or
// focused, and rewinds when the pointer leaves. The source is only fetched on
// first play (preload="none"), so the page stays light.
//
// Touch screens have no hover, so there each video plays while most of its
// row is on screen instead.
(function () {
  var rows = Array.prototype.slice.call(document.querySelectorAll('.entry'))
    .filter(function (row) { return row.querySelector('.thumb video.hover'); });

  function play(row) {
    var p = row.querySelector('.thumb video.hover').play();
    if (p && p.catch) p.catch(function () {});
  }

  function stop(row) {
    var video = row.querySelector('.thumb video.hover');
    video.pause();
    video.currentTime = 0;
  }

  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;

  if (touch && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('playing');
          play(e.target);
        } else {
          e.target.classList.remove('playing');
          stop(e.target);
        }
      });
    }, { threshold: 0.6 });
    rows.forEach(function (row) { observer.observe(row); });
    return;
  }

  rows.forEach(function (row) {
    row.addEventListener('mouseenter', function () { play(row); });
    row.addEventListener('mouseleave', function () { stop(row); });
    row.addEventListener('focusin', function () { play(row); });
    row.addEventListener('focusout', function () { stop(row); });
  });
})();

// Click tracking: every link click is sent to GoatCounter as an event named
// "click: <where it goes>", with the link text and the row it sits in as the
// title. Nothing is shown on the page; the counts are read on the private
// stats page (assets/data/data/data/).
(function () {
  function rowTitle(el) {
    var row = el.closest('.entry, .misc-row, .news li, .section, .intro');
    if (!row) return '';
    var t = row.querySelector('.papertitle, .colored-box h2, h2, .name');
    return t ? t.textContent.trim() : '';
  }

  function target(a) {
    var href = a.getAttribute('href') || '';
    if (href.indexOf('mailto:') === 0) return 'email';
    if (href.charAt(0) === '#') return href;
    var url;
    try { url = new URL(href, location.href); } catch (e) { return href; }
    if (url.origin === location.origin) return url.pathname.replace(/^\/+/, '') + url.hash || 'home';
    return url.host.replace(/^www\./, '') + url.pathname.replace(/\/$/, '') + url.hash;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !window.goatcounter || !window.goatcounter.count) return;
    var text = a.textContent.replace(/\s+/g, ' ').trim() || a.querySelector('img') && 'image' || '';
    var where = rowTitle(a);
    window.goatcounter.count({
      path: 'click: ' + target(a),
      title: where && where !== text ? text + ' — ' + where : text,
      event: true
    });
  }, true);
})();
