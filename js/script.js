// Cambiador de idioma
function switchLanguage(lang) {
  const btnEs = document.getElementById('btn-es');
  const btnEn = document.getElementById('btn-en');
  
  if (btnEs && btnEn) {
    if (lang === 'es') {
      btnEs.classList.add('active');
      btnEn.classList.remove('active');
    } else {
      btnEn.classList.add('active');
      btnEs.classList.remove('active');
    }
  }

  document.documentElement.lang = lang;

  const elements = document.querySelectorAll('[data-es][data-en]');
  elements.forEach(el => {
    const newText = el.getAttribute(`data-${lang}`);
    if (newText) {
      el.textContent = newText;
    }
  });

  localStorage.setItem('centux_preferred_lang', lang);
  onLang.forEach(fn => fn()); // refresca textos dinámicos al cambiar de idioma
}

// Inicializar gráficos
function initCharts() {
  Chart.defaults.color = '#C9C5DB';
  Chart.defaults.font.family = 'Geist';

  // 1. Gráfico de Adopción
  const elAdoption = document.getElementById('adoptionChart');
  if (elAdoption) {
    new Chart(elAdoption.getContext('2d'), {
      type: 'line',
      data: {
        labels: ['2020', '2021', '2022', '2023', '2024', '2025', '2026'],
        datasets: [{
          label: 'Adopción (%)',
          data: [15, 28, 45, 62, 74, 82, 87],
          borderColor: '#957BFF',
          backgroundColor: 'rgba(149, 123, 255, 0.15)',
          borderWidth: 2,
          fill: true,
          tension: 0.3,
          pointBackgroundColor: '#FFFFFF'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: { grid: { color: '#271E3D' }, min: 0, max: 100 },
          x: { grid: { color: '#271E3D' } }
        }
      }
    });
  }

  // 2. Gráfico de Distros
  const elDistro = document.getElementById('distroChart');
  if (elDistro) {
    new Chart(elDistro.getContext('2d'), {
      type: 'doughnut',
      data: {
        labels: ['openKylin', 'UOS', 'openEuler', 'Deepin', 'Otros'],
        datasets: [{
          data: [38, 27, 20, 10, 5],
          backgroundColor: ['#957BFF', '#6E4AFF', '#4223A3', '#C9B8FF', '#7E7993'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: { boxWidth: 10, padding: 6, font: { size: 11 } }
          }
        }
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const savedLang = localStorage.getItem('centux_preferred_lang') || 'es';
  switchLanguage(savedLang);
  initMenu();
  initSlider();
  initForm();
  renderGreeting();
  if (window.Chart) initCharts();
  
  if (window.lucide) {
    lucide.createIcons();
  }
});

/* ===== TEXTOS DINÁMICOS ES/EN ===== */
const onLang = [];
const I18N = {
  es: { open: 'Abrir menú', close: 'Cerrar menú', prev: 'Imagen anterior', next: 'Imagen siguiente', goto: 'Ir a la imagen',
        gallery: 'Galería de imágenes', errName: 'Escribe tu nombre.', errMail: 'Escribe un correo electrónico válido.', thanks: 'Gracias por suscribirte a CENTUX.', pause: 'Pausar', play: 'Reproducir', slide: (i, n) => `Imagen ${i} de ${n}`,
        hi: ['Buenos días', 'Buenas tardes', 'Buenas noches'],
        msg: ['que tengas una mañana productiva.', 'buen momento para explorar el contexto.', 'una buena noche para leer con calma.'] },
  en: { open: 'Open menu', close: 'Close menu', prev: 'Previous image', next: 'Next image', goto: 'Go to image',
        gallery: 'Image gallery', errName: 'Please enter your name.', errMail: 'Please enter a valid email address.', thanks: 'Thanks for subscribing to CENTUX.', pause: 'Pause', play: 'Play', slide: (i, n) => `Image ${i} of ${n}`,
        hi: ['Good morning', 'Good afternoon', 'Good evening'],
        msg: ['have a productive morning.', 'a good time to explore the context.', 'a good evening for calm reading.'] }
};
const T = () => I18N[document.documentElement.lang === 'en' ? 'en' : 'es'];

/* ===== MENSAJE PERSONALIZADO (hora del día + idioma) ===== */
function dayPart() {
  const h = new Date().getHours();
  return h >= 5 && h < 12 ? 0 : h >= 12 && h < 19 ? 1 : 2; // 0 mañana, 1 tarde, 2 noche
}

function renderGreeting() {
  const el = document.getElementById('saludo');
  if (!el) return;
  const k = dayPart();
  el.textContent = `${T().hi[k]}, ${T().msg[k]}`;
}
onLang.push(renderGreeting);

/* ===== MENÚ: hamburguesa (click) + desplegable (mouseover/mouseout) ===== */
function initMenu() {
  const btn = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav-menu');
  if (!btn || !nav) return;
  const dd = nav.querySelector('.dropdown');
  const ddBtn = dd.querySelector('.dropdown-toggle');

  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', T()[open ? 'close' : 'open']);
  };
  const setDd = open => {
    dd.classList.toggle('is-open', open);
    ddBtn.setAttribute('aria-expanded', open);
  };

  btn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { setMenu(false); setDd(false); }));

  dd.addEventListener('mouseover', () => setDd(true));
  dd.addEventListener('mouseout', e => { if (!dd.contains(e.relatedTarget)) setDd(false); });
  dd.addEventListener('focusout', e => { if (!dd.contains(e.relatedTarget)) setDd(false); });
  // detail === 0 => activado con teclado (Enter/Espacio); con ratón ya abre mouseover
  ddBtn.addEventListener('click', e => setDd(e.detail === 0 ? !dd.classList.contains('is-open') : true));

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (dd.classList.contains('is-open')) { setDd(false); ddBtn.focus(); }
    else if (nav.classList.contains('is-open')) { setMenu(false); btn.focus(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.navbar')) { setMenu(false); setDd(false); } });
  matchMedia('(min-width: 869px)').addEventListener('change', () => setMenu(false));

  onLang.push(() => btn.setAttribute('aria-label', T()[nav.classList.contains('is-open') ? 'close' : 'open']));
  btn.setAttribute('aria-label', T().open);
}

/* ===== SLIDER: setInterval automático + navegación manual ===== */
function initSlider() {
  const slider = document.getElementById('slider');
  if (!slider) return;
  const slides = [...slider.querySelectorAll('.slide')];
  const prev = slider.querySelector('.prev'), next = slider.querySelector('.next');
  const status = slider.querySelector('.slider-status');
  const playBtn = slider.querySelector('.slider-play');
  const dotsBox = slider.querySelector('.slider-dots');
  let i = 0, timer = null;
  let userPaused = matchMedia('(prefers-reduced-motion: reduce)').matches; // respeta preferencia del sistema

  const dots = slides.map((_, n) => {
    const d = document.createElement('button');
    d.type = 'button'; d.className = 'dot';
    d.addEventListener('click', () => manual(n));
    dotsBox.appendChild(d);
    return d;
  });

  function goTo(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k !== i); });
    dots.forEach((d, k) => { d.classList.toggle('is-active', k === i); d.setAttribute('aria-current', k === i); });
    status.textContent = T().slide(i + 1, slides.length);
  }
  const run = () => { clearInterval(timer); timer = setInterval(() => goTo(i + 1), 5000); };
  const halt = () => { clearInterval(timer); timer = null; };
  const manual = n => { goTo(n); if (timer) run(); }; // reinicia el conteo tras navegar a mano

  function refresh() {
    const t = T();
    slider.setAttribute('aria-label', t.gallery);
    prev.setAttribute('aria-label', t.prev);
    next.setAttribute('aria-label', t.next);
    dots.forEach((d, k) => d.setAttribute('aria-label', `${t.goto} ${k + 1}`));
    playBtn.textContent = userPaused ? t.play : t.pause;
    status.setAttribute('aria-live', userPaused ? 'polite' : 'off'); // evita anuncios cada 5 s
    goTo(i);
  }

  prev.addEventListener('click', () => manual(i - 1));
  next.addEventListener('click', () => manual(i + 1));
  playBtn.addEventListener('click', () => { userPaused = !userPaused; userPaused ? halt() : run(); refresh(); });
  slider.addEventListener('mouseenter', halt);
  slider.addEventListener('focusin', halt);
  slider.addEventListener('mouseleave', () => { if (!userPaused) run(); });
  slider.addEventListener('focusout', e => { if (!slider.contains(e.relatedTarget) && !userPaused) run(); });
  slider.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); manual(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); manual(i - 1); }
  });
  let x0 = null;
  slider.addEventListener('pointerdown', e => { x0 = e.clientX; });
  slider.addEventListener('pointerup', e => {
    if (x0 !== null && Math.abs(e.clientX - x0) > 50) manual(i + (e.clientX < x0 ? 1 : -1));
    x0 = null;
  });

  onLang.push(refresh);
  refresh();
  if (!userPaused) run();
}

/* ===== FORMULARIO DEL BOLETÍN: evento submit + mensaje personalizado ===== */
function initForm() {
  const form = document.getElementById('form-boletin');
  const msg = document.getElementById('form-mensaje');
  if (!form || !msg) return;
  const { nombre, email } = form.elements;
  const show = (text, ok) => {
    msg.textContent = text; // textContent: inserción segura, sin innerHTML
    msg.classList.toggle('is-success', ok);
    msg.classList.toggle('is-error', !ok);
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const t = T();
    const name = nombre.value.trim();
    const bad = !name ? nombre : (!email.value.trim() || !email.checkValidity()) ? email : null;
    [nombre, email].forEach(f => f.setAttribute('aria-invalid', f === bad));
    if (bad) { show(bad === nombre ? t.errName : t.errMail, false); bad.focus(); return; }
    show(`${t.hi[dayPart()]}, ${name}. ${t.thanks}`, true); // personalizado: hora + nombre + idioma
    form.reset();
  });
  onLang.push(() => { msg.textContent = ''; msg.className = 'form-mensaje'; });
}
