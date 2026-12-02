import { personas } from './personas.js';

const pageNames = { home: 'Home', maps: 'Maps', personas: 'Personas & Journeys', resources: 'Resources' };
const main = document.querySelector('#content');
const tabs = [...document.querySelectorAll('[data-person]')];
const personaPanel = document.querySelector('#persona-panel');
let selectedPerson = '';
let currentPage = '';
let mapObserver;
let mapLibrary;

// Escape content before placing document text in HTML templates.
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const list = entries => `<ul>${entries.map(entry => `<li>${escape(entry)}</li>`).join('')}</ul>`;

function renderPersona(id) {
  const person = personas[id] || personas.david;
  selectedPerson = personas[id] ? id : 'david';
  for (const tab of tabs) {
    const active = tab.dataset.person === selectedPerson;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  }
  personaPanel.setAttribute('aria-labelledby', `tab-${selectedPerson}`);
  personaPanel.innerHTML = `
    <article class="panel persona-summary" aria-labelledby="person-name">
      <h2 id="person-name">${escape(person.name)}</h2>
      <p class="persona-meta">${escape(person.role)} · ${person.age} · ${escape(person.location)}</p>
      <div class="persona-brief"><p><strong>Goal:</strong> ${escape(person.goal)}</p><p><strong>Challenge:</strong> ${escape(person.challenge)}</p></div>
      <details><summary>More about ${escape(person.first)}</summary>
        <div class="persona-full">
          <div><h3>Background</h3><p>${escape(person.background)}</p></div>
          <div><h3>Goals</h3>${list(person.goals)}</div>
          <div><h3>Frustrations</h3>${list(person.frustrations)}</div>
          <div><h3>Technology habits</h3><p>${escape(person.habits)}</p></div>
          <div><h3>Application needs to explore</h3><p>${escape(person.needs)}</p></div>
        </div>
      </details>
    </article>
    <section class="panel journey-panel" aria-labelledby="journey-heading">
      <h2 id="journey-heading">${escape(person.first)}’s journey</h2>
      <p class="journey-scenario">${escape(person.scenario)}</p>
      <ol class="journey-stages">${person.stages.map(stage => `
        <li class="journey-stage"><details>
          <summary><span class="stage-number" aria-hidden="true">${stage.number}</span><span>${escape(stage.title)}</span></summary>
          <div class="stage-detail">
            <div><h4>Actions</h4><p>${escape(stage.actions)}</p></div>
            <div><h4>Thoughts</h4><p>“${escape(stage.thoughts)}”</p></div>
            <div><h4>Emotional state</h4><p>${escape(stage.emotion)}</p></div>
            <div><h4>Pain points</h4><p>${escape(stage.pain)}</p></div>
            <div><h4>Design opportunity</h4><p>${escape(stage.opportunity)}</p></div>
          </div>
        </details></li>`).join('')}
      </ol>
      <button class="journey-toggle" type="button" aria-expanded="false">View full journey details</button>
    </section>
    <p class="design-priority"><strong>Design priority:</strong> ${escape(person.priority)}</p>`;
  const expandButton = personaPanel.querySelector('.journey-toggle');
  const stageDetails = [...personaPanel.querySelectorAll('.journey-stage details')];
  function syncToggle() {
    const expanded = stageDetails.every(item => item.open);
    expandButton.setAttribute('aria-expanded', String(expanded));
    expandButton.textContent = expanded ? 'Hide full journey details' : 'View full journey details';
  }
  expandButton.addEventListener('click', () => {
    const open = !stageDetails.every(item => item.open);
    for (const item of stageDetails) item.open = open;
    syncToggle();
  });
  for (const item of stageDetails) item.addEventListener('toggle', syncToggle);
}

function selectPerson(id, focus = false) {
  renderPersona(id);
  const query = new URLSearchParams({ person: selectedPerson });
  history.replaceState(null, '', `#personas?${query}`);
  if (focus) document.querySelector(`#tab-${selectedPerson}`).focus();
}

for (const tab of tabs) {
  tab.addEventListener('click', () => selectPerson(tab.dataset.person));
  tab.addEventListener('keydown', event => {
    const index = tabs.indexOf(tab);
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      selectPerson(tabs[next].dataset.person, true);
    }
  });
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2');
    if (!context) return false;
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch { return false; }
}

function mapFallback(shell, message) {
  const isHeatmap = shell.id === 'heatmap-view';
  shell.replaceChildren();
  const panel = document.createElement('div');
  panel.className = 'map-placeholder';
  const image = document.createElement('img');
  image.src = isHeatmap ? './assets/heatmap-preview.png' : './assets/individual-preview.png';
  image.alt = isHeatmap ? 'Small preview of the distribution and habitat map' : 'Small preview of the individual sightings overlay';
  image.width = 200;
  image.height = 133;
  const title = document.createElement('h3');
  title.textContent = 'Map unavailable in this view';
  const text = document.createElement('p');
  text.textContent = message;
  panel.append(image, title, text);
  shell.append(panel);
}

function loadMapLibrary() {
  if (!mapLibrary) {
    mapLibrary = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.type = 'module';
      script.src = 'https://js.arcgis.com/5.2/embeddable-components/';
      script.onerror = () => reject(new Error('ArcGIS could not be loaded'));
      document.head.append(script);
      customElements.whenDefined('arcgis-embedded-map').then(resolve);
    });
  }
  return mapLibrary;
}

async function showMap(shell) {
  if (shell.dataset.started) return;
  shell.dataset.started = 'true';
  if (!supportsWebGL()) {
    mapFallback(shell, 'Interactive maps need graphics support in your browser. Use the ArcGIS link below, or try a browser with hardware acceleration enabled.');
    return;
  }
  const placeholder = shell.querySelector('.map-placeholder');
  placeholder.querySelector('p').textContent = 'Loading the interactive map…';
  let timer;
  try {
    await Promise.race([
      loadMapLibrary(),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Map loading timed out')), 25000); })
    ]);
    clearTimeout(timer);
    const map = document.createElement('arcgis-embedded-map');
    map.setAttribute('item-id', shell.dataset.webmap);
    map.setAttribute('legend-enabled', '');
    map.setAttribute('share-enabled', '');
    map.setAttribute('theme', 'light');
    map.setAttribute('extent', '-85.7,30.2,-80.6,35.2,4326');
    map.setAttribute('aria-label', shell.getAttribute('aria-label'));
    shell.replaceChildren(map);
    await map.componentOnReady();
    // Keep the source links outside the embed available regardless of ArcGIS loading state.
  } catch {
    clearTimeout(timer);
    mapFallback(shell, 'The interactive map could not load. Check your connection or open the original map in ArcGIS using the link below.');
  }
}

function startMaps() {
  const shells = document.querySelectorAll('[data-webmap]');
  if (!('IntersectionObserver' in window)) {
    shells.forEach(showMap);
    return;
  }
  if (!mapObserver) {
    mapObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          mapObserver.unobserve(entry.target);
          showMap(entry.target);
        }
      }
    }, { rootMargin: '180px' });
  }
  shells.forEach(shell => { if (!shell.dataset.started) mapObserver.observe(shell); });
}

function route(initial = false) {
  // The skip link is an in-page anchor, not a route.
  if (location.hash === '#content') { main.focus({ preventScroll: true }); return; }
  const [requestedPage, query = ''] = location.hash.slice(1).split('?');
  const page = Object.hasOwn(pageNames, requestedPage) ? requestedPage : 'home';
  const params = new URLSearchParams(query);
  for (const section of document.querySelectorAll('[data-page]')) section.hidden = section.dataset.page !== page;
  for (const nav of document.querySelectorAll('[data-nav]')) {
    if (nav.dataset.nav === page) nav.setAttribute('aria-current', 'page');
    else nav.removeAttribute('aria-current');
  }
  document.title = `${pageNames[page]} | Feral Hog Mitigation`;
  if (page === 'personas') {
    const person = params.get('person') || selectedPerson || 'david';
    if (person !== selectedPerson || !personaPanel.childElementCount) renderPersona(person);
  }
  if (page === 'maps') startMaps();
  const targetId = page === 'resources' && params.get('section') === 'local-assistance' ? 'local-assistance' : null;
  if (targetId) {
    const target = document.getElementById(targetId);
    requestAnimationFrame(() => { target.scrollIntoView({ behavior: 'auto', block: 'start' }); target.focus({ preventScroll: true }); });
  } else if (!initial && page !== currentPage) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    main.focus({ preventScroll: true });
  }
  if (!initial) document.querySelector('#page-announcement').textContent = `${pageNames[page]} page`;
  currentPage = page;
}

window.addEventListener('hashchange', () => route());
route(true);
