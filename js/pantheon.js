// Onglets du Panthéon, créés à partir des sections .promo :
// ajouter une promotion dans le HTML suffit à ajouter son onglet.
// La première section est l'équipe actuelle, les suivantes sont les anciens.
const promos = [...document.querySelectorAll('section.promo')];

if (promos.length) {
  const tabs = document.createElement('nav');
  tabs.className = 'promo-tabs';

  const buttons = [];

  const showPromo = index => {
    promos.forEach((promo, i) => { promo.hidden = i !== index; });
    buttons.forEach((button, i) => button.classList.toggle('active', i === index));
  };

  promos.forEach((promo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = index === 0
      ? 'Équipe actuelle'
      : 'Promo ' + promo.querySelector('h2').textContent.match(/\d{4}/)[0];
    button.addEventListener('click', () => showPromo(index));
    if (index === 1) {
      const label = document.createElement('span');
      label.className = 'promo-label';
      label.textContent = 'Les anciens';
      tabs.appendChild(label);
    }
    buttons.push(button);
    tabs.appendChild(button);
  });

  promos[0].before(tabs);
  showPromo(0);
}
