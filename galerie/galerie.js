// Changement d'année
document.querySelectorAll('.tab-button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const year = btn.dataset.year;
    document.querySelectorAll('.year-section').forEach(section => {
      section.classList.remove('active');
      if (section.dataset.year === year) {
        section.classList.add('active');
      }
    });
  });
});

// Gestion des collapsibles
document.querySelectorAll('.collapsible').forEach(button => {
  button.addEventListener('click', () => {
    button.classList.toggle('active');
    const content = button.nextElementSibling;
    if (content.style.display === "block") {
      content.style.display = "none";
    } else {
      content.style.display = "block";
    }
  });
});

// Header disparition rapide au scroll
const header = document.querySelector('header');
let lastScrollY = window.scrollY;

window.addEventListener('scroll', () => {
  if (window.scrollY > lastScrollY && window.scrollY > 50) {
    // scroll vers le bas -> cacher le header
    header.classList.add('scrolled');
  } else {
    // scroll vers le haut -> afficher le header
    header.classList.remove('scrolled');
  }
  lastScrollY = window.scrollY;
});

// Affiche les albums les plus récents en premier (le HTML reste rempli par le bas).
// Un titre dépliable reste collé à son contenu ; l'ordre à l'intérieur ne change pas.
document.querySelectorAll('.year-section').forEach(section => {
  const albums = [...section.children].filter(el => el.classList.contains('event'));
  albums.forEach(album => {
    const content = album.classList.contains('collapsible') ? album.nextElementSibling : null;
    section.prepend(...(content ? [album, content] : [album]));
  });
});

// Arrivée depuis « Dernier événement » sur l'accueil
const params = new URLSearchParams(window.location.search);
if (params.has('dernier')) {
  const tab = document.querySelector(`.tab-button[data-year="${params.get('annee')}"]`);
  if (tab) tab.click();
  const first = document.querySelector('.year-section.active > .event');
  if (first && first.classList.contains('collapsible')) first.click();
}

// Couvertures des albums (images créées automatiquement, voir scripts/couvertures.py).
// Un groupe dépliable prend la couverture de son premier album qui en a une.
document.querySelectorAll('.event').forEach(event => {
  const isGroup = event.classList.contains('collapsible');
  const links = [...(isGroup ? event.nextElementSibling : event).querySelectorAll('a')];
  const codes = links.map(link => link.href.split('/').pop());

  const img = document.createElement('img');
  img.className = 'cover';
  img.alt = '';
  img.loading = 'lazy';
  img.onerror = () => {
    if (codes.length) img.src = `couvertures/${codes.shift()}.jpg`;
    else img.remove();
  };
  (isGroup ? event : links[0]).prepend(img);
  img.onerror();
});
