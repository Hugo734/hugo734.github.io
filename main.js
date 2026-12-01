(function () {
  var root = document.documentElement;
  var titles = {
    es: 'Hugo Castillo · Ingeniero de Automatización',
    en: 'Hugo Castillo · Automation Engineer'
  };

  function setLang(l) {
    root.lang = l;
    root.dataset.lang = l;
    document.title = titles[l];
    try { localStorage.setItem('lang', l); } catch (e) {}
  }

  setLang(root.dataset.lang === 'en' ? 'en' : 'es');

  document.getElementById('lang-btn').addEventListener('click', function () {
    setLang(root.dataset.lang === 'es' ? 'en' : 'es');
  });

  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var links = document.getElementById('nav-links');
  menuBtn.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) {
      links.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
