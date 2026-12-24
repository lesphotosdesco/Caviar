// Sur téléphone, les années défilent sur une ligne : on montre toujours celle choisie
const tabsBar = document.querySelector('.tabs');
function showActiveTab() {
  const active = tabsBar.querySelector('.tab-button.active');
  if (active) tabsBar.scrollLeft = active.offsetLeft - (tabsBar.clientWidth - active.offsetWidth) / 2;
}
showActiveTab();

// Changement d'année
document.querySelectorAll('.tab-button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    showActiveTab();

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

// Arrivée depuis la pellicule de l'accueil : on ouvre l'événement choisi
const params = new URLSearchParams(window.location.search);
if (params.has('album')) {
  const tab = document.querySelector(`.tab-button[data-year="${CSS.escape(params.get('annee') || '')}"]`);
  if (tab) tab.click();
  const chosen = [...document.querySelectorAll('.year-section.active > .event.collapsible')]
    .find(event => event.textContent.trim() === params.get('album'));
  if (chosen) {
    chosen.click();
    chosen.scrollIntoView({ block: 'center' });
  }
}

// Recherche dans toutes les années. La liste est lue dans la page :
// rien à faire de plus quand on ajoute un album.
const searchInput = document.querySelector('#recherche');
const searchResults = document.querySelector('.search-results');
const searchCount = document.querySelector('.search-count');
const mainElement = document.querySelector('main');

// Sans accents ni majuscules ; "Bumb'Albi" se trouve avec "bumbalbi" comme avec "albi"
const simplify = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const toWords = text => text.replace(/[^a-z0-9]+/g, ' ').trim();
const withoutApostrophes = text => text.replace(/['’]/g, '');

const albums = [...document.querySelectorAll('.year-section a')].map((link, position) => {
  const section = link.closest('.year-section');
  const groups = [];
  for (let box = link.closest('.content'); box; box = box.parentElement.closest('.content')) {
    groups.unshift(box.previousElementSibling.textContent.trim());
  }
  const title = link.textContent.trim();
  const text = simplify([...groups, title, section.dataset.year].join(' '));
  return {
    title, position, href: link.href, year: section.dataset.year,
    place: [...groups, section.dataset.year].join(' · '),
    text: ` ${toWords(text)} ${toWords(withoutApostrophes(text))}`
  };
}).sort((a, b) => b.year.localeCompare(a.year) || a.position - b.position);

function search() {
  const words = toWords(withoutApostrophes(simplify(searchInput.value))).split(' ').filter(Boolean);
  mainElement.classList.toggle('searching', words.length > 0);
  document.querySelector('.tabs').classList.toggle('searching', words.length > 0);
  searchResults.replaceChildren();
  searchCount.textContent = '';
  if (!words.length) return;

  // Un mot de 1 ou 2 lettres (AW...) doit être au début d'un mot
  const found = albums.filter(album =>
    words.every(word => album.text.includes(word.length < 3 ? ' ' + word : word)));

  found.forEach(album => {
    const row = document.createElement('div');
    row.className = 'event';
    const link = document.createElement('a');
    link.href = album.href;
    link.target = '_blank';
    link.rel = 'noopener';
    const place = document.createElement('span');
    place.className = 'search-place';
    place.textContent = album.place;
    link.append(album.title, place);
    row.append(link);
    searchResults.append(row);
  });
  searchCount.textContent = found.length
    ? `${found.length} album${found.length > 1 ? 's' : ''} trouvé${found.length > 1 ? 's' : ''}`
    : 'Aucun album trouvé. Essaie avec un seul mot.';
}

searchInput.addEventListener('input', search);
// Choisir une année quitte la recherche
document.querySelectorAll('.tab-button').forEach(btn => {
  btn.addEventListener('click', () => { searchInput.value = ''; search(); });
});
search();
