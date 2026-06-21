// Nav shadow on scroll
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.style.boxShadow = window.scrollY > 10
    ? '0 1px 0 rgba(37,99,235,0.08), 0 4px 20px rgba(0,0,0,0.4)'
    : 'none';
}, { passive: true });