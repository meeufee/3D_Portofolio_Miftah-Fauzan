/* =========================================================
   Portofolio Kelompok — interaksi halaman
   - Filter karya
   - Modal detail karya dan profil anggota
   - Menu yang menandai bagian aktif saat halaman di-scroll
   ========================================================= */
(function () {
    'use strict';

    var data = window.PORTOFOLIO || { karya: [], tim: [] };
    var karyaById = {};
    var timById = {};

    data.karya.forEach(function (item) { karyaById[item.id] = item; });
    data.tim.forEach(function (item) { timById[item.id] = item; });

    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function escAttr(value) { return esc(value); }

    function safeUrl(url) {
        var u = String(url || '').trim();
        return /^(https?:\/\/|mailto:|tel:)/i.test(u) ? u : '';
    }

    function youtubeId(url) {
        var m = String(url || '').match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
        return m ? m[1] : '';
    }

    function slug(text) {
        return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }

    function initials(name) {
        var parts = String(name || '').trim().split(/\s+/);
        var out = (parts[0] || '').charAt(0) + (parts[1] || '').charAt(0);
        return out.toUpperCase() || '?';
    }

    function chipList(list, center) {
        if (!list || !list.length) return '';
        return '<ul class="chip-list' + (center ? ' chip-list-center' : '') + '">' +
            list.map(function (item) { return '<li class="chip">' + esc(item) + '</li>'; }).join('') +
            '</ul>';
    }

    /* ---------------- Filter karya ---------------- */
    var filterButtons = document.querySelectorAll('.filter-btn');
    var karyaCards = document.querySelectorAll('#karyaGrid .karya-card');
    var emptyState = document.getElementById('karyaEmpty');

    filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var filter = btn.getAttribute('data-filter');
            filterButtons.forEach(function (b) {
                b.classList.toggle('is-active', b === btn);
                b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
            });

            var visible = 0;
            karyaCards.forEach(function (card) {
                var show = filter === 'Semua' || card.getAttribute('data-jenis') === filter;
                card.classList.toggle('is-hidden', !show);
                if (show) visible++;
            });
            if (emptyState) emptyState.hidden = visible > 0;
        });
    });

    /* ---------------- Modal ---------------- */
    var activeModal = null;
    var lastFocus = null;

    function openModal(modal) {
        if (activeModal && activeModal !== modal) {
            activeModal.hidden = true;
        }
        lastFocus = document.activeElement;
        activeModal = modal;
        modal.hidden = false;
        document.body.classList.add('modal-open');
        var panel = modal.querySelector('.modal-panel');
        if (panel) panel.scrollTop = 0;
        var closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
        if (!activeModal) return;
        var body = activeModal.querySelector('.modal-body');
        if (body) body.innerHTML = '';
        activeModal.hidden = true;
        activeModal = null;
        document.body.classList.remove('modal-open');
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
        lastFocus = null;
    }

    function renderKaryaModal(id) {
        var item = karyaById[id];
        if (!item) return;
        var buat = (item.pembuat || []).map(function (p) {
            return '<button type="button" class="person-card" data-open-anggota="' + escAttr(p.id_anggota) + '">' +
                '<span class="mini-avatar" aria-hidden="true">' + esc(initials(p.nama)) + '</span>' +
                '<span><strong>' + esc(p.nama) + '</strong><small>' + esc(p.kontribusi || p.peran || '') + '</small></span>' +
                '</button>';
        }).join('');

        var links = '';
        var l = item.link || {};
        var yt = youtubeId(l.video);
        if (safeUrl(l.demo)) links += '<a class="btn btn-primary" href="' + escAttr(safeUrl(l.demo)) + '" target="_blank" rel="noopener noreferrer">Lihat demo</a>';
        if (safeUrl(l.video)) links += '<a class="btn btn-outline" href="' + escAttr(safeUrl(l.video)) + '" target="_blank" rel="noopener noreferrer">Tonton video</a>';
        if (safeUrl(l.repo)) links += '<a class="btn btn-outline" href="' + escAttr(safeUrl(l.repo)) + '" target="_blank" rel="noopener noreferrer">Lihat repo</a>';

        var videoEmbed = yt
            ? '<div class="modal-block"><div class="video-embed"><iframe src="https://www.youtube.com/embed/' + escAttr(yt) + '" title="' + escAttr(item.judul) + '" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div></div>'
            : '';

        var gallery = (item.screenshot || []).map(function (src) {
            return '<img src="' + escAttr(src) + '" alt="Tangkapan layar ' + escAttr(item.judul) + '" loading="lazy">';
        }).join('');

        var html =
            '<div class="modal-hero jenis-' + escAttr(slug(item.jenis)) + '">' +
                '<p class="section-kicker section-kicker-light" style="margin-bottom:.25rem">' + esc(item.jenis) + '</p>' +
                '<h2 id="modalKaryaTitle">' + esc(item.judul) + '</h2>' +
                '<p>' + esc((item.pembuat || []).map(function (p) { return p.nama; }).join(' · ')) + '</p>' +
            '</div>' +
            '<div class="modal-content">' +
                videoEmbed +
                (item.masalah_atau_tujuan ? '<div class="modal-block"><h4>Masalah atau tujuan</h4><p>' + esc(item.masalah_atau_tujuan) + '</p></div>' : '') +
                (item.deskripsi ? '<div class="modal-block"><h4>Deskripsi</h4><p>' + esc(item.deskripsi) + '</p></div>' : '') +
                (item.tools && item.tools.length ? '<div class="modal-block"><h4>Tools</h4>' + chipList(item.tools) + '</div>' : '') +
                (item.hasil ? '<div class="modal-block"><h4>Hasil</h4><p>' + esc(item.hasil) + '</p></div>' : '') +
                (gallery ? '<div class="modal-block"><h4>Screenshot</h4><div class="gallery">' + gallery + '</div></div>' : '') +
                (buat ? '<div class="modal-block"><h4>Dibuat oleh</h4><div class="person-row">' + buat + '</div></div>' : '') +
                (links ? '<div class="modal-block"><h4>Tautan</h4><div class="modal-links">' + links + '</div></div>' : '') +
            '</div>';

        var body = document.getElementById('modalKaryaBody');
        body.innerHTML = html;
        openModal(document.getElementById('modalKarya'));
    }

    function renderAnggotaModal(id) {
        var m = timById[id];
        if (!m) return;
        var kontak = m.kontak || {};
        var kontakLinks = '';
        if (safeUrl(kontak.email)) kontakLinks += '<li><a href="' + escAttr(safeUrl(kontak.email)) + '">Email</a></li>';
        if (safeUrl(kontak.linkedin)) kontakLinks += '<li><a href="' + escAttr(safeUrl(kontak.linkedin)) + '" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>';
        if (safeUrl(kontak.github_atau_behance)) kontakLinks += '<li><a href="' + escAttr(safeUrl(kontak.github_atau_behance)) + '" target="_blank" rel="noopener noreferrer">GitHub / Behance</a></li>';
        if (safeUrl(kontak.instagram)) kontakLinks += '<li><a href="' + escAttr(safeUrl(kontak.instagram)) + '" target="_blank" rel="noopener noreferrer">Instagram</a></li>';
        if (safeUrl(m.cv)) kontakLinks += '<li><a href="' + escAttr(safeUrl(m.cv)) + '" target="_blank" rel="noopener noreferrer">Unduh CV</a></li>';

        var magang = m.magang || {};
        var karyaList = (m.karya || []).map(function (k) {
            return '<li><button type="button" class="karya-mini" data-open-karya="' + escAttr(k.id) + '">' +
                esc(k.judul) + ' <span>' + esc(k.jenis) + ' &rarr;</span></button></li>';
        }).join('');

        var avatar = m.foto
            ? '<span class="avatar avatar-lg"><img src="' + escAttr(m.foto) + '" alt="Foto ' + escAttr(m.nama) + '"></span>'
            : '<span class="avatar avatar-lg" aria-hidden="true">' + esc(initials(m.nama)) + '</span>';

        var html =
            '<div class="modal-hero">' +
                '<div class="profile-head">' +
                    avatar +
                    '<div>' +
                        '<p class="section-kicker section-kicker-light" style="margin-bottom:.2rem">Profil</p>' +
                        '<h2 id="modalAnggotaTitle">' + esc(m.nama) + '</h2>' +
                        '<p>' + esc(m.peran) + '</p>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<div class="modal-content">' +
                (m.bio ? '<div class="modal-block"><h4>Bio</h4><p>' + esc(m.bio) + '</p></div>' : '') +
                (m.skill && m.skill.length ? '<div class="modal-block"><h4>Skill</h4>' + chipList(m.skill) + '</div>' : '') +
                ((magang.posisi || magang.bisa_mulai) ?
                    '<div class="modal-block"><h4>Ketersediaan</h4><div class="profile-meta">' +
                    (magang.posisi ? '<div class="meta-card"><span>Fokus peran</span><strong>' + esc(magang.posisi) + '</strong></div>' : '') +
                    (magang.bisa_mulai ? '<div class="meta-card"><span>Waktu mulai</span><strong>' + esc(magang.bisa_mulai) + '</strong></div>' : '') +
                    '</div></div>' : '') +
                (kontakLinks ? '<div class="modal-block"><h4>Kontak</h4><ul class="kontak-list">' + kontakLinks + '</ul></div>' : '') +
                (karyaList ? '<div class="modal-block"><h4>Karya</h4><ul class="karya-mini-list">' + karyaList + '</ul></div>' : '') +
            '</div>';

        document.getElementById('modalAnggotaBody').innerHTML = html;
        openModal(document.getElementById('modalAnggota'));
    }

    /* Klik di mana saja pada kartu karya atau kartu anggota */
    document.addEventListener('click', function (e) {
        var closeTarget = e.target.closest('[data-close-modal]');
        if (closeTarget) {
            closeModal();
            return;
        }

        var anggotaTrigger = e.target.closest('[data-open-anggota]');
        if (anggotaTrigger) {
            e.stopPropagation();
            closeModal();
            renderAnggotaModal(anggotaTrigger.getAttribute('data-open-anggota'));
            return;
        }

        var karyaTrigger = e.target.closest('[data-open-karya]');
        if (karyaTrigger) {
            closeModal();
            renderKaryaModal(karyaTrigger.getAttribute('data-open-karya'));
        }
    });

    /* Keyboard: Enter/Space pada kartu, Esc untuk menutup modal */
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && activeModal) {
            closeModal();
            return;
        }
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.card[data-open-karya], .card[data-open-anggota]')) {
            e.preventDefault();
            e.target.click();
        }
    });

    /* ---------------- Navigasi: scroll ke bagian dan tandai aktif ---------------- */
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.primary-nav .nav-link'));
    var nav = document.getElementById('primaryNav');
    var toggle = document.querySelector('.nav-toggle');

    function setActiveNav(id) {
        navLinks.forEach(function (link) {
            var isActive = link.getAttribute('href') === '#' + id;
            link.classList.toggle('is-active', isActive);
            if (isActive) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    }

    function closeMenu() {
        if (!nav || !toggle) return;
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
    }

    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            var open = nav.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        navLinks.forEach(function (link) {
            link.addEventListener('click', function () {
                setActiveNav(link.getAttribute('href').slice(1));
                closeMenu();
            });
        });
    }

    var sections = navLinks
        .map(function (link) { return document.getElementById(link.getAttribute('href').slice(1)); })
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) setActiveNav(entry.target.id);
            });
        }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

        sections.forEach(function (sec) { observer.observe(sec); });
    }

    if (sections.length) setActiveNav(sections[0].id);

    /* Tutup menu HP saat layar kembali lebar */
    window.addEventListener('resize', function () {
        if (window.innerWidth > 720) closeMenu();
    });
})();
