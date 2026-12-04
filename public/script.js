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