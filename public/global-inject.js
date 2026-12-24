/**
 * Shared global injector loader.
 * Dynamically loads active modules from the `injectors/` directory
 * (seasonal animations, banners, widgets, etc.) via a single embedded script.
 *
 * Benefit: sites only download this tiny loader, while larger modules
 * (e.g. the Christmas animation) are fetched only when actually active.
 */
(function () {
  const now = new Date();
  const params = new URLSearchParams(window.location.search);

  const currentScript = document.currentScript;
  const BASE_URL =
    currentScript && currentScript.src
      ? new URL('./injectors/', currentScript.src).href
      : 'https://ranzak.dev/injectors/';

  const INJECTORS = [
    {
      id: 'christmas',
      file: 'merry-xmas.js',
      testParam: 'xmas',
      isActive: (date) => date.getMonth() === 11 && date.getDate() >= 24 && date.getDate() <= 27
    },
    {
      id: 'new-year',
      file: 'new-year.js',
      testParam: 'newyear',
      isActive: (date) =>
        (date.getMonth() === 11 && date.getDate() === 31) ||
        (date.getMonth() === 0 && date.getDate() <= 7)
    }
    // Additional modules can be registered here later, e.g.:
    // {
    //   id: 'banner',
    //   file: 'banner.js',
    //   testParam: 'banner',
    //   isActive: () => true
    // },
    // {
    //   id: 'halloween',
    //   file: 'halloween.js',
    //   testParam: 'halloween',
    //   isActive: (date) => date.getMonth() === 9 && date.getDate() >= 29 && date.getDate() <= 31
    // }
  ];

  function loadInjector(injector) {
    if (document.querySelector(`script[data-global-injector="${injector.id}"]`)) return;

    const script = document.createElement('script');
    script.src = BASE_URL + injector.file;
    script.defer = true;
    script.dataset.globalInjector = injector.id;
    (document.head || document.documentElement).appendChild(script);
  }

  // Load modules matching a manual test param (?xmas=1, ?banner=1, etc.) or active condition.
  // Multiple modules can run at the same time (e.g. banner + Christmas animation).
  for (const injector of INJECTORS) {
    const forced = Boolean(injector.testParam && params.get(injector.testParam) === '1');
    if (forced || injector.isActive(now)) {
      loadInjector(injector);
    }
  }
})();
