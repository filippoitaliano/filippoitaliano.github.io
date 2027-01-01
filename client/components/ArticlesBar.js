const ARTICLES_BAR_ARTIFACTS = [
  {
    name: 'taccuino-di-unima',
    src: '/client/artifacts/taccuino-di-unima.svg',
    href: 'https://animaletti.onrender.com/',
    alt: 'an isometric open notebook with a pop-up region, a poké ball on its route and a tepig peeking out of the tall grass',
  },
  {
    name: 'brainwasd',
    src: '/client/artifacts/brainwasd.svg',
    href: 'https://brainwasd.com/',
    alt: 'an isometric macropad with a glowing orange dial and a small paper-like screen',
  },
  {
    name: 'soffritto',
    src: '/client/artifacts/soffritto.svg',
    href: 'https://github.com/filippoitaliano/Soffritto/releases',
    alt: 'an isometric pan on a lit burner, with diced cubes sizzling in it',
  },
  {
    name: 'blindtales-app',
    src: '/client/artifacts/blindtales-app.svg',
    href: 'https://blindtales.app/',
    alt: 'an isometric fan of face-down cards with one prompt card face up',
  },
  {
    name: 'event-driven-booking-app',
    src: '/client/artifacts/event-driven-booking-app.svg',
    href: 'https://github.com/filippoitaliano/event-driven-booking-app',
    alt: 'an isometric booking slot emitting events to a phone',
  },
  {
    name: 'tomato-timer',
    src: '/client/artifacts/tomato-timer.svg',
    href: 'https://giardino.filippoitaliano.com/tomato-timer/',
    alt: 'an isometric tomato with a clock dial',
  },
  {
    name: 'react-webpack-seed',
    src: '/client/artifacts/react-webpack-seed.svg',
    href: 'https://github.com/filippoitaliano/react-webpack-seed',
    alt: 'an isometric crate of bundled modules under a react atom',
  },
  {
    name: 'atmosfere',
    src: '/client/artifacts/atmosfere.svg',
    href: 'https://giardino.filippoitaliano.com/atmosfere/',
    alt: 'an isometric board of mood pads with rings of sound rising from the pressed one',
  },
  {
    name: 'gpio-pin-select',
    src: '/client/raspberry.png',
    href: 'https://github.com/filippoitaliano/gpio-pin-select',
    alt: 'an isometric raspberry pi board',
  },
  {
    name: 'filippoitaliano.github.io',
    src: '/client/artifacts/garden.svg',
    href: 'https://github.com/filippoitaliano/filippoitaliano.github.io',
    alt: 'an isometric garden plot with a sprout',
  },
];

class ArticlesBar {

  // Numbered in the order they were planted, so the newest one — first in the
  // bar — carries the highest number and the garden itself is 01.
  static _renderArtifact({ name, src, href, alt }, index) {
    const planted = String(ARTICLES_BAR_ARTIFACTS.length - index).padStart(2, '0');

    return `
      <a class="repo-artifact" href="${href}" target="_blank" rel="noopener noreferrer">
        <span class="repo-artifact-number" aria-hidden="true">${planted}</span>
        <span class="repo-artifact-plot">
          <img
            class="repo-artifact-img"
            src="${window.location.origin}${src}"
            alt="${alt}"
          />
        </span>
        <span class="repo-artifact-name">${name}</span>
      </a>
    `;
  }

  static appendTo(parentNode) {
    const id = `articlesbar_${getRandomNumber()}`;

    // No `hr` above the bar: the topbar is sticky and draws that line itself, so
    // that the artifacts keep a line over them all the way down the page.
    const template = appendInnerHtmlTemplate(parentNode, id, `
      <div class="articles-bar-wrapper" id="${id}">
        <div class="articles-bar">
          ${ARTICLES_BAR_ARTIFACTS.map(ArticlesBar._renderArtifact).join('')}
        </div>
      </div>
      <hr />
    `);

    ScrollHint.appendTo(template, template.querySelector('.articles-bar'));
  }

}
