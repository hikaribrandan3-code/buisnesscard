(() => {
  const demos = {
    circuito: { title: "Urban Clothing", url: "https://circuito-local-umber.vercel.app/" },
    perfumeria: { title: "Perfumería", url: "https://tiendaonline2-three.vercel.app/" },
    bakery: { title: "Bakery", url: "https://bakery-phi-vert.vercel.app/" },
    footlocker: { title: "Sneakers", url: "https://footlocker-lemon.vercel.app/" },
  };
  const spanish = document.documentElement.lang.startsWith("es");
  if (spanish) {
    demos.bakery.title = "Panadería";
    demos.circuito.title = "Ropa urbana";
    demos.footlocker.title = "Zapatillas";
  }

  const viewer = document.querySelector("#demo-viewer");
  if (!viewer) return;
  const frame = viewer.querySelector(".demo-frame");
  const title = viewer.querySelector(".demo-title");
  const back = viewer.querySelector(".demo-back");
  const cards = [...document.querySelectorAll("[data-store-demo]")];
  let current = null;

  function closeViewer({ clearHash = true } = {}) {
    viewer.hidden = true;
    document.body.classList.remove("demo-open");
    frame.removeAttribute("src");
    current = null;
    if (clearHash && location.hash.startsWith("#demo-")) {
      history.replaceState(history.state, "", `${location.pathname}${location.search}`);
    }
  }

  function showDemo(id, { push = false } = {}) {
    const demo = demos[id];
    if (!demo) return;
    current = id;
    viewer.hidden = false;
    document.body.classList.add("demo-open");
    title.textContent = demo.title;
    frame.title = `${demo.title} demo`;
    frame.src = demo.url;
    viewer.querySelectorAll("[data-demo-select]").forEach((button) => {
      const active = button.dataset.demoSelect === id;
      button.classList.toggle("active", active);
      button.setAttribute("aria-current", active ? "true" : "false");
    });
    if (push) history.pushState({ demoViewer: true }, "", `#demo-${id}`);
    else if (location.hash !== `#demo-${id}`) history.replaceState(history.state, "", `#demo-${id}`);
  }

  cards.forEach((card) => card.addEventListener("click", (event) => {
    event.preventDefault();
    showDemo(card.dataset.storeDemo, { push: true });
  }));
  viewer.querySelectorAll("[data-demo-select]").forEach((button) => {
    button.addEventListener("click", () => showDemo(button.dataset.demoSelect));
  });
  const goBack = () => {
    if (history.state?.demoViewer) history.back();
    else closeViewer();
  };
  back.addEventListener("click", goBack);
  viewer.querySelector(".demo-close").addEventListener("click", goBack);
  window.addEventListener("popstate", () => {
    const id = location.hash.match(/^#demo-(circuito|perfumeria|footlocker|bakery)$/)?.[1];
    if (id) showDemo(id);
    else closeViewer({ clearHash: false });
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !viewer.hidden) goBack();
  });

  const initial = location.hash.match(/^#demo-(circuito|perfumeria|footlocker|bakery)$/)?.[1];
  if (initial) showDemo(initial);
})();
