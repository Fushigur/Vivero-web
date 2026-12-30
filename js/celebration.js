const cover = document.querySelector(".celebration");
const sparks = cover.querySelector(".sparks");

for (let i = 0; i < 48; i++) {
  const dot = document.createElement("i");
  const size = 1 + Math.random() * 2;
  dot.style.width = dot.style.height = size + "px";
  dot.style.left = Math.random() * 100 + "%";
  dot.style.top = Math.random() * 100 + "%";
  dot.style.setProperty("--speed", 5 + Math.random() * 6 + "s");
  dot.style.setProperty("--delay", -Math.random() * 11 + "s");
  sparks.append(dot);
}

new IntersectionObserver(([entry]) => {
  cover.classList.toggle("in-view", entry.isIntersecting);
}).observe(cover);

const links = [...document.querySelectorAll("#mainNav > a")];
const sections = links.map(link => document.querySelector(link.hash));
function markSection() {
  const active = sections.findLastIndex(section => section.getBoundingClientRect().top <= 130);
  links.forEach((link, i) => {
    if (i === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
markSection();
window.addEventListener("scroll", markSection, { passive: true });
