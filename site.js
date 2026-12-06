const config = window.makeMore;
const nav = document.querySelector("#nav");
const menuButton = document.querySelector(".menu");
const mobile = matchMedia("(max-width: 700px)");

function setMenu(open) {
  nav.hidden = !open && mobile.matches;
  menuButton.setAttribute("aria-expanded", String(open && mobile.matches));
}

function resetMenu() {
  menuButton.hidden = !mobile.matches;
  setMenu(false);
}

resetMenu();
mobile.addEventListener("change", resetMenu);
menuButton.addEventListener("click", () => setMenu(nav.hidden));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    if (mobile.matches) menuButton.focus();
    setMenu(false);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

const player = document.querySelector("#player");
const frame = document.querySelector("#player-frame");
const playerTitle = document.querySelector("#player-title");
const youtubeLink = document.querySelector("#youtube-link");
let activeTrigger;

function openVideo(work, trigger) {
  if (player.open) return;

  activeTrigger = trigger;
  playerTitle.textContent = work.title;
  frame.dataset.ratio = work.ratio;
  youtubeLink.href = "https://www.youtube.com/watch?v=" + work.id;
  const iframe = document.createElement("iframe");
  iframe.title = work.title;
  iframe.src = "https://www.youtube-nocookie.com/embed/" + work.id + "?autoplay=1&playsinline=1&rel=0";
  iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  frame.replaceChildren(iframe);
  player.showModal();
}

document.querySelector("#close-player").addEventListener("click", () => player.close());
player.addEventListener("click", (event) => {
  if (event.target === player) player.close();
});
player.addEventListener("close", () => {
  frame.replaceChildren();
  activeTrigger?.focus({ preventScroll: true });
});

function createWork(work) {
  const figure = document.createElement("figure");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "frame video-thumb";
  button.dataset.ratio = work.ratio;
  button.setAttribute("aria-label", "Воспроизвести «" + work.title + "»");
  button.addEventListener("click", () => openVideo(work, button));

  const cover = document.createElement("img");
  const thumbnail = "https://i.ytimg.com/vi/" + work.id + "/hqdefault.jpg";
  if (!work.cover) cover.addEventListener("error", () => cover.remove(), { once: true });
  cover.src = work.cover || thumbnail;
  cover.alt = "";
  cover.loading = "lazy";
  cover.decoding = "async";
  button.append(cover);

  figure.append(button);
  return figure;
}

function createPhotoGallery(work) {
  const figure = document.createElement("figure");
  const gallery = document.createElement("div");
  gallery.className = "frame photo-gallery";
  gallery.dataset.ratio = "1:1";

  let index = 0;
  const image = document.createElement("img");
  image.loading = "lazy";
  image.decoding = "async";

  function showPhoto() {
    image.src = work.images[index].src;
    image.alt = work.images[index].alt || work.title;
  }

  showPhoto();
  gallery.append(image);

  if (work.images.length > 1) {
    for (const [direction, offset, symbol, label] of [
      ["prev", -1, "‹", "Предыдущее фото"],
      ["next", 1, "›", "Следующее фото"],
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "photo-" + direction;
      button.textContent = symbol;
      button.setAttribute("aria-label", label);
      button.addEventListener("click", () => {
        index = (index + offset + work.images.length) % work.images.length;
        showPhoto();
      });
      gallery.append(button);
    }
  }

  const caption = document.createElement("figcaption");
  caption.textContent = work.title;
  figure.append(gallery, caption);
  return figure;
}

for (const category of ["ai-video", "video"]) {
  const works = config.works.filter((work) =>
    (work.category || "video") === category &&
    /^[\w-]{11}$/.test(work.id) && work.title &&
    ["9:16", "16:9"].includes(work.ratio)
  );
  if (works.length) {
    document.getElementById(category).replaceChildren(...works.map(createWork));
  }
}

const photos = config.photos.filter((work) => work.title && work.images?.length);
if (photos.length) {
  document.getElementById("ai-photo").replaceChildren(...photos.map(createPhotoGallery));
}

const { telegram, email } = config.contacts;
if (telegram || email) {
  const cta = document.querySelector("#contact-cta");
  const telegramLink = document.querySelector("#contact-telegram");
  const emailLink = document.querySelector("#contact-email");
  cta.href = telegram || "mailto:" + email;
  cta.hidden = false;
  if (telegram) {
    telegramLink.href = telegram;
    telegramLink.hidden = false;
  }
  if (email) {
    emailLink.href = "mailto:" + email;
    emailLink.textContent = email;
    emailLink.hidden = false;
  }
  document.querySelector("#contact-links").hidden = false;
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("reveal");
      observer.unobserve(target);
    }
  }, { threshold: .12 });
  document.querySelectorAll(".section-title").forEach((heading) => observer.observe(heading));
}
