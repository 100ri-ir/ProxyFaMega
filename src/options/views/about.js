/* ProxyFaMega — about view */
'use strict';

window.VIEWS = window.VIEWS || {};

VIEWS.about = {
  icon: 'info',

  render: function (root) {
    var T = i18n.t;
    var isFa = i18n.lang() === 'fa';

    var hero = UI.el('section', { class: 'card about-hero' }, [
      UI.el('img', { src: '../assets/icons/icon256.png', alt: 'ProxyFaMega' }),
      UI.el('div', { class: 'a-name', text: 'ProxyFaMega' }),
      UI.el('div', { class: 'a-tag', text: isFa ? 'مدیریت پروکسی مرورگر — فارسی، زیبا و حرفه‌ای' : 'Browser proxy manager — Persian-first, gorgeous & professional' }),
      UI.el('div', { class: 'a-chips' }, [
        UI.el('span', { class: 'chip chip-accent', text: 'v' + PFM.VERSION }),
        UI.el('span', { class: 'chip', text: isFa ? 'دوزبانه (فا/EN)' : 'Bilingual (FA/EN)' }),
        UI.el('span', { class: 'chip', text: isFa ? 'تم خودکار با مرورگر' : 'Follows browser theme' }),
        UI.el('span', { class: 'chip', text: isFa ? '۸ تم رنگی' : '8 color themes' }),
        UI.el('span', { class: 'chip', text: 'Chrome · Edge · Firefox' }),
      ]),
      UI.el('a', { class: 'madeby', href: PFM.AUTHOR_URL, target: '_blank', rel: 'noopener noreferrer' }, [
        UI.el('span', { class: 'mb-label', text: T('about.madeBy') }),
        UI.el('span', { class: 'mb-name', text: PFM.AUTHOR }),
      ]),
    ]);

    /* ---- donate card (100ri.ir tip jar via daramet.com) ---- */
    var donate = UI.el('section', { class: 'card donate-card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('heart', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('about.donateDesc') }),
      UI.el('a', {
        class: 'btn btn-danger donate-btn',
        href: PFM.DONATE_URL,
        target: '_blank',
        rel: 'noopener noreferrer',
        html: UI.icon('heart', 14) + '<span></span>',
      }),
    ]);
    donate.querySelector('.card-title span').textContent = T('about.donate');
    donate.querySelector('.donate-btn span').textContent = T('about.donateBtn');

    var featCard = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('sparkle', 16) + '<span></span>' }),
      UI.el('div', { class: 'tips-list' },
        ['about.f1', 'about.f2', 'about.f8', 'about.f9', 'about.f10', 'about.f11', 'about.f3', 'about.f4', 'about.f5', 'about.f6', 'about.f7'].map(function (k) {
          return UI.el('div', { class: 'tip' }, [
            UI.el('span', { class: 't-ico', html: UI.icon('check', 13) }),
            UI.el('span', { text: T(k) }),
          ]);
        })),
    ]);
    featCard.querySelector('.card-title span').textContent = T('about.features');

    var credits = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('sparkle', 18) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('about.creditsDesc') }),
      UI.el('div', { class: 'credits-grid' }, [
        creditCard('wand-magic-sparkles', 'ZeroOmega', 'https://github.com/zero-peak/ZeroOmega', isFa ? 'الهام‌بخش این پروژه — فورک مدرن SwitchyOmega' : 'The inspiration for this project'),
        creditCard('arrow-rotate-right', 'SwitchyOmega', 'https://github.com/FelisCatus/SwitchyOmega', isFa ? 'افزونه کلاسیک مدیریت پروکسی' : 'The classic proxy manager'),
        creditCard('feather', 'Vazirmatn', 'https://github.com/rastikerdar/vazirmatn', isFa ? 'فونت فارسی زیبا توسط راستی‌کردار' : 'Beautiful Persian font by rastikerdar'),
        creditCard('bolt', 'Font Awesome', 'https://fontawesome.com', isFa ? 'آیکون‌های Font Awesome Free 6 (CC BY 4.0) — © Fonticons, Inc.' : 'Font Awesome Free 6 icons (CC BY 4.0) — © Fonticons, Inc.'),
      ]),
    ]);
    credits.querySelector('.card-title span').textContent = T('about.credits');

    var privacy = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('shield', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('about.privacyDesc') }),
    ]);
    privacy.querySelector('.card-title span').textContent = T('about.privacy');

    var lic = UI.el('section', { class: 'card' }, [
      UI.el('div', { class: 'card-title', html: UI.icon('file', 16) + '<span></span>' }),
      UI.el('div', { class: 'card-desc', text: T('about.licenseDesc') }),
    ]);
    lic.querySelector('.card-title span').textContent = T('about.license');

    root.appendChild(hero);
    root.appendChild(donate);
    root.appendChild(featCard);
    root.appendChild(credits);
    root.appendChild(privacy);
    root.appendChild(lic);

    function creditCard(faName, name, url, desc) {
      return UI.el('a', { class: 'card credit-card', href: url, target: '_blank', rel: 'noopener noreferrer' }, [
        UI.el('span', { class: 'c-emoji', html: faIcon(faName, 18) }),
        UI.el('div', { style: { minWidth: 0 } }, [
          UI.el('div', { style: { fontWeight: 800 }, text: name }),
          UI.el('div', { class: 'muted', style: { fontSize: '0.72rem' }, text: desc }),
        ]),
      ]);
    }
  },
};
