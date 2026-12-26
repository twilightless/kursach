(() => {
  const entryScript = document.currentScript;
  const scriptBase = new URL(".", entryScript.src);
  const modules = [
    "modules/preloader.js",
    "modules/sound.js",
    "modules/header.js",
    "modules/reveal.js",
    "modules/split.js",
    "modules/dust.js",
    "modules/magnetic.js",
    "modules/slider.js",
    "modules/toast.js",
    "modules/rules.js",
    "modules/faq.js",
    "modules/devlogs.js",
    "modules/easter-egg.js",
  ];

  const initialize = () => {
    const app = window.HL;
    app.preloader.initPreloader();
    app.sound.initSound();
    app.header.initHeader();
    app.reveal.initReveals();
    app.split.initSplits();
    app.dust.initDust();
    app.magnetic.initMagnetic();
    app.slider.initSlider();
    app.rules.initRules();
    app.faq.initFaq();
    app.devlogs.initDevlogs();
    app.easterEgg.initEasterEgg();
  };

  const loadModule = (index) => {
    if (index >= modules.length) {
      initialize();
      return;
    }

    const script = document.createElement("script");
    script.src = new URL(modules[index], scriptBase).href;
    script.onload = () => loadModule(index + 1);
    script.onerror = () => console.error(`Не удалось загрузить ${modules[index]}`);
    document.head.append(script);
  };

  loadModule(0);
})();