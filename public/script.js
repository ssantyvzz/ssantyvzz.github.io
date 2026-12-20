document.documentElement.classList.add('js');

const nav = document.getElementById('nav');
const btn = document.getElementById('nav-toggle');
const links = document.getElementById('nav-links');

// Menú móvil
function setMenu(open) {
  links.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', String(open));
}
btn.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// Nav más opaca al bajar
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Aparición de elementos al entrar en pantalla
const items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach(el => io.observe(el));
} else {
  items.forEach(el => el.classList.add('in'));
}

// Brillo de cristal que sigue al cursor
document.querySelectorAll('.glass').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

// Modo claro / oscuro
const themeBtn = document.getElementById('theme-toggle');
const root = document.documentElement;
function syncThemeLabel() {
  const dark = root.dataset.theme !== 'light';
  themeBtn.setAttribute('aria-label', dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
}
themeBtn.addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch (e) {}
  syncThemeLabel();
});
syncThemeLabel();

// Carrusel de proyectos: convierte .project-list en un carrusel de 3 posiciones
(() => {
  const track = document.querySelector('.project-list');
  if (!track) return;
  const cards = [...track.querySelectorAll('.project')];
  const n = cards.length;
  if (n < 3) return;

  // El carrusel mueve las tarjetas con transform, así que se les quita la aparición por scroll
  cards.forEach(c => c.classList.remove('reveal', 'in'));

  // Estructura: .carousel > (.carousel-track + .carousel-nav)
  const wrap = document.createElement('div');
  wrap.className = 'carousel';
  wrap.setAttribute('role', 'region');
  wrap.setAttribute('aria-roledescription', 'carrusel');
  wrap.setAttribute('aria-label', 'Proyectos destacados');
  wrap.tabIndex = 0;
  track.before(wrap);
  track.classList.add('carousel-track');
  wrap.append(track);

  const navBox = document.createElement('div');
  navBox.className = 'carousel-nav';
  const makeBtn = (label, icon) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carousel-btn';
    b.setAttribute('aria-label', label);
    b.innerHTML = `<i class="fa ${icon}" aria-hidden="true"></i>`;
    return b;
  };
  const prev = makeBtn('Proyecto anterior', 'fa-chevron-left');
  const next = makeBtn('Proyecto siguiente', 'fa-chevron-right');
  const dotsBox = document.createElement('div');
  dotsBox.className = 'carousel-dots';
  navBox.append(prev, dotsBox, next);
  wrap.append(navBox);

  let cur = 0;
  const mod = (i) => ((i % n) + n) % n;

  const dots = cards.map((card, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'carousel-dot';
    const title = card.querySelector('h3')?.textContent.trim() || `Proyecto ${i + 1}`;
    d.setAttribute('aria-label', `Ir a ${title}`);
    d.addEventListener('click', () => goTo(i));
    dotsBox.append(d);
    return d;
  });

  // Todas las tarjetas toman la altura de la más alta
  function fit() {
    cards.forEach(c => { c.style.height = ''; });
    const h = Math.max(...cards.map(c => c.offsetHeight));
    cards.forEach(c => { c.style.height = h + 'px'; });
  }

  function render() {
    cards.forEach((card, i) => {
      const diff = mod(i - cur);
      const pos = diff === 0 ? 'center' : diff === 1 ? 'right' : diff === n - 1 ? 'left' : 'hidden';
      card.classList.remove('is-center', 'is-left', 'is-right', 'is-hidden');
      card.classList.add('is-' + pos);
      const active = pos === 'center';
      card.setAttribute('aria-hidden', String(!active));
      // Solo los enlaces de la tarjeta central se alcanzan con el teclado
      card.querySelectorAll('a,button').forEach(el => { el.tabIndex = active ? 0 : -1; });
    });
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === cur);
      d.setAttribute('aria-current', String(i === cur));
    });
    fit();
  }

  function goTo(i) {
    cur = mod(i);
    render();
  }

  prev.addEventListener('click', () => goTo(cur - 1));
  next.addEventListener('click', () => goTo(cur + 1));

  // Teclado: flechas con el carrusel enfocado
  wrap.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(cur + 1); }
  });

  // Deslizar con el dedo o el mouse
  let startX = null;
  let swiped = false;
  track.addEventListener('pointerdown', (e) => { startX = e.clientX; swiped = false; });
  track.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) {
      swiped = true;
      goTo(cur + (dx < 0 ? 1 : -1));
    }
  });
  track.addEventListener('pointercancel', () => { startX = null; });

  // Clic en una tarjeta lateral: la lleva al centro (y no abre sus enlaces)
  track.addEventListener('click', (e) => {
    if (swiped) { swiped = false; e.preventDefault(); e.stopPropagation(); return; }
    const card = e.target.closest('.project');
    if (!card || card.classList.contains('is-center')) return;
    e.preventDefault();
    e.stopPropagation();
    goTo(cards.indexOf(card));
  }, true);

  // Recalcular la altura si cambia el tamaño de la ventana o terminan de cargar las fuentes
  window.addEventListener('resize', fit);
  if (document.fonts) document.fonts.ready.then(fit);

  render();
})();