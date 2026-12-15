const normalize = value => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

for (const notice of document.querySelectorAll("[data-until]")) {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  notice.hidden = today > notice.dataset.until;
}

for (const link of document.querySelectorAll("[data-user]")) {
  const address = `${link.dataset.user}@${link.dataset.domain}`;
  link.href = `mailto:${address}`;
  link.textContent = address;
}

for (const button of document.querySelectorAll("[data-map]")) {
  button.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.src = button.dataset.map;
    frame.title = "Mapa de Google con la ubicación del restaurante";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    button.parentElement.replaceChildren(frame);
  });
}

const search = document.getElementById("search");
if (search) {
  const dishes = [...document.querySelectorAll("[data-search]")];
  const groups = [...document.querySelectorAll("[data-group]")];
  const sections = [...document.querySelectorAll("[data-section]")];
  const status = document.getElementById("search-status");
  const nav = document.querySelector(".carta-nav");
  const links = new Map([...nav.querySelectorAll("a")].map(link => [link.hash.slice(1), link]));

  search.addEventListener("input", () => {
    const query = normalize(search.value);
    const words = query.split(/\s+/);
    let found = 0;
    for (const dish of dishes) {
      const match = !query || (/^\d+[a-z]?$/.test(query) ? dish.dataset.code === query : words.every(word => dish.dataset.search.includes(word)));
      dish.hidden = !match;
      found += match;
    }
    for (const group of groups) group.hidden = !group.querySelector("[data-search]:not([hidden])");
    for (const section of sections) section.hidden = !section.querySelector("[data-group]:not([hidden])");
    nav.hidden = Boolean(query);
    status.textContent = !query ? "" : found ? `${found} ${found === 1 ? "plato" : "platos"}` : "No hay ningún plato con ese nombre. Prueba con otra palabra.";
  });

  let current = null;
  const spy = () => {
    const limit = innerHeight * 0.3;
    const active = sections.filter(s => !s.hidden && s.getBoundingClientRect().top <= limit).at(-1) ?? sections[0];
    if (active.id === current) return;
    current = active.id;
    for (const [id, link] of links) id === current ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current");
    const link = links.get(current);
    nav.scrollTo({ left: link.offsetLeft - nav.clientWidth / 2 + link.offsetWidth / 2 });
  };
  addEventListener("scroll", spy, { passive: true });
  spy();
}
