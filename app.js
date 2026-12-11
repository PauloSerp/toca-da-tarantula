'use strict';
const get = (selector) => document.querySelector(selector);
const make = (tag, text, className) => {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
};
const image = (name, alt) => {
  const img = make('img');
  img.src = 'img/' + name + '.webp';
  img.alt = alt;
  img.loading = 'lazy';
  return img;
};
const link = (label, url) => {
  const anchor = make('a', label);
  anchor.href = url;
  return anchor;
};
const normalize = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
function choices(container, values, onChange) {
  const buttons = values.map((value, index) => {
    const button = make('button', value);
    button.type = 'button';
    button.setAttribute('aria-pressed', index === 0);
    button.onclick = () => {
      buttons.forEach((item) => item.setAttribute('aria-pressed', item === button));
      onChange(value);
    };
    container.append(button);
    return button;
  });
}

const all = 'Todos';
let topic = all;
const chapterList = get('#chapters');
const search = get('#search');
const illustrations = {
  16: ['Isópode no substrato'],
  20: ['Comparação da aparência do abdômen antes e durante a pré-muda'],
  28: ['Exúvia identificada no manual como macho', 'Exúvia com estrutura feminina destacada'],
};
function showChapters() {
  const terms = normalize(search.value).split(/\s+/).filter(Boolean);
  const matches = manual.chapters.filter((chapter) => {
    const text = normalize([chapter.cat, chapter.title, ...chapter.body.map((part) => part[1])].join(' '));
    return (topic === all || chapter.cat === topic) && terms.every((term) => text.includes(term));
  });
  get('#guide-status').textContent = matches.length + ' tópicos encontrados';
  chapterList.replaceChildren();
  if (!matches.length) chapterList.append(make('p', 'Nenhum tópico encontrado. Experimente outro termo ou assunto.'));
  matches.forEach((chapter) => {
    const detail = make('details');
    const summary = make('summary', chapter.title);
    const body = make('div', '', 'chapter-body');
    chapter.images.forEach((name, index) => body.append(image(name, illustrations[chapter.page][index])));
    chapter.body.forEach(([kind, content]) => body.append(make(kind === 'h' ? 'h3' : 'p', content)));
    detail.append(summary, body);
    chapterList.append(detail);
  });
}
choices(get('#topics'), [all, ...new Set(manual.chapters.map((chapter) => chapter.cat))], (value) => {
  topic = value;
  showChapters();
});
search.addEventListener('input', showChapters);
showChapters();

const habitats = [
  ['Terrestre', 'Mais área de piso e menos altura livre', 'Priorize uma toca, substrato adequado à escavação e pouca altura livre para limitar quedas.'],
  ['Fossorial', 'Substrato profundo para sustentar túneis', 'Use uma camada profunda e estável, com abrigo inicial e acesso à água.'],
  ['Arborícola', 'Abrigo alto e ventilação cruzada', 'Use o espaço vertical, fixe a cortiça ou outro abrigo elevado e planeje a abertura do recinto.'],
];
function showHabitat(value) {
  const index = habitats.findIndex(([name]) => name === value);
  const [, title, description] = habitats[index];
  const info = make('div');
  info.append(make('h3', title), make('p', description), make('p', 'Corte lateral sem escala. Marrom indica substrato e abrigo. Azul indica água.'));
  get('#habitat').replaceChildren(image('tipo-' + index, 'Esquema de um terrário de hábito ' + value.toLowerCase()), info);
}
choices(get('#habits'), habitats.map(([name]) => name), showHabitat);
showHabitat(habitats[0][0]);

const dialog = get('#species-dialog');
const info = get('#species-info');
function openSpecies(species) {
  const body = make('div', '', 'dialog-body');
  const title = make('h3', species.name);
  title.id = 'species-title';
  const credit = make('p', species.credit + ' ');
  credit.append(link('Foto original', species.source));
  if (species.license) credit.append(document.createTextNode(' · '), link('Licença', species.license));
  body.append(make('p', species.group + ' · ' + species.habit, 'eyebrow'), title,
    make('p', species.common), make('p', species.desc), credit);
  info.replaceChildren(image(species.img, species.name), body);
  dialog.showModal();
  dialog.querySelector('.close').focus();
}
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});
function showSpecies(group) {
  const cards = manual.species.filter((species) => group === all || species.group === group).map((species) => {
    const button = make('button', '', 'card');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    const body = make('span');
    body.append(make('small', species.group, 'profile'), make('i', species.name), make('small', species.common));
    button.append(image(species.img, ''), body);
    button.onclick = () => openSpecies(species);
    return button;
  });
  get('#species').replaceChildren(...cards);
}
choices(get('#profiles'), [all, ...new Set(manual.species.map((species) => species.group))], showSpecies);
showSpecies(all);
manual.refs.forEach(([label, url]) => {
  const item = make('li');
  item.append(link(label.replace(/^\[\d+\]\s*/, ''), url));
  get('#refs').append(item);
});
