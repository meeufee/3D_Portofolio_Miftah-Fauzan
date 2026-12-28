(function () {
  var d = window.DATA, b = d.beranda, k = d.kontak, tim = d.tim, karya = d.karya.daftar;
  function e(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function map(a, f) { return (a || []).map(f).join(''); }
  function slug(t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function youtubeId(u) { var m = String(u || '').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; }
  function inisial(n) { var p = n.split(/\s+/); return e(((p[0] || '')[0] || '') + ((p[1] || '')[0] || '')).toUpperCase(); }
  function chips(a, cls) { return a && a.length ? '<ul class="chip-list ' + (cls || '') + '">' + map(a, function (t) { return '<li class="chip">' + e(t) + '</li>'; }) + '</ul>' : ''; }
  var byId = {};
  tim.forEach(function (a) { byId[a.id] = a; a.karya = []; if (a.kontak.email && a.kontak.email.indexOf('mailto:') !== 0) a.kontak.email = 'mailto:' + a.kontak.email; });
  karya.forEach(function (w) {
    w.pembuat.forEach(function (p) { var a = byId[p.id_anggota]; p.nama = a.nama; p.peran = a.peran; a.karya.push({ id: w.id, judul: w.judul, jenis: w.jenis }); });
  });
  var jenis = karya.map(function (w) { return w.jenis; }).filter(function (v, i, a) { return a.indexOf(v) === i; });

  var isFile = location.protocol === 'file:';
  var kartuKarya = map(karya, function (w) {
    var yt = youtubeId(w.link && w.link.video);
    var isFoto = !yt && w.screenshot && w.screenshot[0];
    var rasioCls = w.rasio === '9:16' || w.rasio === 'reels' ? ' rasio-reels' : (w.rasio === '3:4' ? ' rasio-3-4' : (w.rasio === '4:3' ? ' rasio-4-3' : ''));
    var thumb = yt
      ? (isFile
        ? '<a class="yt-fallback" href="' + e(w.link.video) + '" target="_blank" rel="noopener noreferrer" aria-label="Tonton ' + e(w.judul) + ' di YouTube"><img src="https://i.ytimg.com/vi/' + e(yt) + '/hqdefault.jpg" alt="' + e(w.judul) + '" loading="lazy"><span class="yt-play" aria-hidden="true">&#9654;</span></a>'
        : '<iframe src="https://www.youtube.com/embed/' + e(yt) + '" title="' + e(w.judul) + '" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe>')
      : (isFoto ? '<img src="' + e(w.screenshot[0]) + '" alt="' + e(w.judul) + '" loading="lazy">' : '<span class="thumb-mark" aria-hidden="true">' + e(w.jenis[0]) + '</span>');
    var kontribusi = w.pembuat && w.pembuat[0] && w.pembuat[0].kontribusi ? w.pembuat[0].kontribusi : '';
    var metaLabel = [w.jenis, kontribusi].filter(Boolean).join(' · ');
    return '<article class="card karya-card' + (isFoto ? ' karya-card-foto' : '') + '" data-jenis="' + e(w.jenis) + '"' + (yt && isFile ? '' : ' data-open-karya="' + e(w.id) + '" tabindex="0" role="button" aria-label="Buka detail ' + e(w.judul) + '"') + '>' +
      '<div class="karya-thumb jenis-' + slug(w.jenis) + rasioCls + '">' + thumb +
      '</div><div class="karya-body"><h3>' + e(w.judul) + '</h3>' +
      (metaLabel ? '<p class="karya-meta">' + e(metaLabel) + '</p>' : '') +
      '</div></article>';
  });

  var filterBtns = map(['Semua'].concat(jenis), function (f, idx) {
    return '<button type="button" class="filter-btn' + (idx === 0 ? ' is-active' : '') + '" data-filter="' + e(f) + '" aria-pressed="' + (idx === 0 ? 'true' : 'false') + '">' + e(f) + '</button>';
  });

  var kartuLayanan = map(d.layanan || [], function (item) {
    return '<article class="card layanan-card"><h3>' + e(item.judul) + '</h3><p>' + e(item.deskripsi) + '</p></article>';
  });

  var profilUtama = tim[0];

  var logoParts = map(String(b.nama_organisasi || '').trim().split(/\s+/), function (w) { return '<span>' + e(w) + '</span>'; });
  var patternItems = '';
  for (var pi = 0; pi < 12; pi++) { patternItems += '<span>' + e(b.nama_organisasi) + '</span>'; }
  var bgPattern = '';
  for (var pr = 0; pr < 32; pr++) { bgPattern += '<div class="bg-pattern-row">' + patternItems + '</div>'; }

  document.getElementById('app').innerHTML =
"<header class=\"site-header\" id=\"siteHeader\">\n<div class=\"container header-inner\">\n<button type=\"button\" class=\"nav-toggle\" aria-expanded=\"false\" aria-controls=\"primaryNav\" aria-label=\"Buka menu\">\n<span></span><span></span><span></span>\n</button>\n<nav id=\"primaryNav\" class=\"primary-nav\" aria-label=\"Navigasi utama\">\n" +
map(d.navigasi, function (n) { return '<a href="#' + slug(n) + '" class="nav-link">' + e(n) + '</a>'; }) +
"\n</nav>\n</div>\n</header>\n<main>\n<section id='beranda' class='hero'><div class='bg-text' aria-hidden='true'>" + bgPattern + "</div><div class='stage'><h1 class='logo' id='logo' aria-label='" + e(b.nama_organisasi) + "'>" + logoParts + "</h1><img src='images/hero-photo.png' alt='" + e(b.nama_organisasi) + "' class='hero-photo'></div><div id='profil' class='hero-about'><h2>Tentang saya</h2><p>" + e(b.deskripsi_singkat) + "</p>" + (profilUtama && profilUtama.skill ? chips(profilUtama.skill) : '') + "<div class='hero-actions'><a href='#karya' class='btn btn-primary'>" + e(b.tombol || 'Lihat karya') + "</a><a href='#kontak' class='btn btn-ghost'>Hubungi saya</a></div></div></section>\n<section id=\"karya\" class=\"section\">\n<div class=\"container\">\n<div class=\"section-head\">\n<h2>Karya saya</h2>\n<p class=\"section-desc\">Kumpulan animasi, visualisasi produk, interior, dan render 3D yang saya kerjakan. Klik karya untuk melihat detailnya.</p>\n</div>\n<div class=\"filter-bar\" role=\"group\" aria-label=\"Filter karya\">\n" +
filterBtns +
"\n</div>\n<div class=\"karya-grid\" id=\"karyaGrid\">\n" +
kartuKarya +
"\n</div>\n<p class=\"empty-state\" id=\"karyaEmpty\" hidden>Belum ada karya di kategori ini.</p>\n</div>\n</section>\n" +
(kartuLayanan ? "<section id=\"layanan\" class=\"section\">\n<div class=\"container\">\n<div class=\"section-head\">\n<h2>Yang saya kerjakan</h2>\n<p class=\"section-desc\">Fokus layanan visual 3D yang tersedia untuk proyek kreatif maupun kolaborasi.</p>\n</div>\n<div class=\"layanan-grid\">\n" + kartuLayanan + "\n</div>\n</div>\n</section>\n" : "") +
"<section id=\"kontak\" class=\"section\">\n<div class=\"container\">\n<div class=\"kontak-box\">\n<div class=\"kontak-text\">\n<h2>Mari bekerja sama</h2>\n<p>" +
e(k.ajakan) +
"</p>\n</div>\n<div class=\"kontak-actions\">\n" +
(k.email_organisasi ? '<a href="mailto:' + e(k.email_organisasi) + '" class="btn btn-light">' + e(k.email_organisasi) + '</a>' : '') + '<ul class="sosmed-list">' + map(k.sosmed_organisasi, function (s) { return '<li><a href="' + e(s.url) + '" target="_blank" rel="noopener noreferrer" class="btn btn-outline-light">' + e(s.nama) + '</a></li>'; }) + '</ul>' +
"\n</div>\n</div>\n</div>\n</section>\n</main>\n<footer class=\"site-footer\">\n<div class=\"container footer-inner\">\n<p>&copy; " +
new Date().getFullYear() +
" " +
e(b.nama_organisasi) +
". Portofolio &middot; 3D Artist &amp; Animator.</p>\n<a href=\"#beranda\" class=\"footer-top\" aria-label=\"Kembali ke atas\">&uarr;</a>\n</div>\n</footer>\n";
  window.PORTOFOLIO = { karya: karya, tim: tim };
})();
