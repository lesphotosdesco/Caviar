// Dernier album = dernier élément de l'année la plus récente de la galerie.
// Il suffit donc d'ajouter les nouveaux albums EN BAS de leur année.
fetch('galerie/galerie.html', { cache: 'no-cache' })
  .then(response => response.text())
  .then(html => {
    const page = new DOMParser().parseFromString(html, 'text/html');
    const year = [...page.querySelectorAll('.year-section')]
      .filter(section => section.querySelector('a'))
      .sort((a, b) => a.dataset.year.localeCompare(b.dataset.year))
      .pop();
    const last = [...year.children].filter(el => el.classList.contains('event')).pop();

    const block = document.querySelector('#dernier-evenement');
    const link = block.querySelector('a');
    block.querySelector('h3').textContent = last.textContent.trim();

    if (last.classList.contains('collapsible')) {
      // Événement avec plusieurs albums : on l'ouvre dans la galerie
      link.href = 'galerie/galerie.html?annee=' + year.dataset.year + '&dernier=1';
    } else {
      link.href = last.querySelector('a').href;
      link.target = '_blank';
      link.rel = 'noopener';
    }
    block.hidden = false;
  })
  .catch(error => console.log('Dernier événement indisponible :', error));
