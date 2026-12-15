// Галерея Reels. video — путь к ролику, poster — путь к обложке.
const reels = [
  {
    brand: "QIANLU",
    title: "Сколько стоит аппарат в Москве?",
    tag: "Экспертный",
    video: "media/elmnt.mp4",
    poster: "media/elmnt.jpg",
  },
  {
    brand: "AmurMotors",
    title: "Топ авто до 1 млн",
    tag: "Экспертный",
    video: "media/amur.mp4",
    poster: "media/amur.jpg",
  },
  {
    brand: "BRONOSKINS",
    title: "Установка плёнки крупным планом",
    tag: "Продающий",
    video: "media/brono-web.mp4",
    poster: "media/brono-web.jpg",
  },
  {
    brand: "Clean Clinic",
    title: "В кабинете клиники",
    tag: "Экспертный",
    video: "media/clinic.mp4",
    poster: "media/clinic.jpg",
  },
  {
    brand: "FACTURA TEXTILE",
    title: "Тканевый город Кэцяо",
    tag: "Экспертный",
    video: "media/factura.mp4",
    poster: "media/factura.jpg",
  },
  {
    brand: "QIANLU",
    title: "Портативная зарядная станция",
    tag: "Экспертный",
    video: "media/qian.mp4",
    poster: "media/qian.jpg",
  },
  {
    brand: "Smoking Shop",
    title: "Разговор в магазине",
    tag: "Юмор",
    video: "media/smoke.mp4",
    poster: "media/smoke.jpg",
  },
  {
    brand: "AI-аватар",
    title: "Какие машины выбирают знаменитости",
    tag: "AI-аватар",
    video: "media/ai-avatar-cars.mp4",
    poster: "media/ai-avatar-cars.jpg",
  },
  {
    brand: "AI-аватар",
    title: "Как цвет автомобиля влияет на видимость на дороге",
    tag: "AI-аватар",
    video: "media/ai-avatar-color.mp4",
    poster: "media/ai-avatar-color.jpg",
  },
  {
    brand: "AI-ролик",
    title: "История о покупке автомобиля",
    tag: "AI-ролик",
    video: "media/ai-story.mp4",
    poster: "media/ai-story.jpg",
  },
];

// Карточка серии использует первый слайд как обложку.
function album(key, brand, title, tag) {
  return { brand, title, tag, poster: albums[key][0], images: albums[key] };
}

// Состав вкладок галереи и порядок работ внутри каждой вкладки.
const collections = {
  Reels: reels,
  Карусели: [
    album("slides-clinic", "Clean Clinic", "Как проходит визит в клинику", "5 слайдов"),
    album("slides-brono", "BRONOSKINS", "Две версии одного смартфона", "3 слайда"),
    album(
      "slides-factura",
      "FACTURA TEXTILE",
      "Пошив или готовая одежда под своим брендом",
      "7 слайдов",
    ),
  ],
  Сторис: [
    album(
      "stories-clinic",
      "Clean Clinic",
      "Понедельник. Голова не включается?",
      "3 сторис",
    ),
    {
      ...album(
        "stories-brono",
        "BRONOSKINS",
        "Новая текстура для смартфона",
        "3 видеосторис",
      ),
      clips: [
        "media/stories-brono-1.mp4",
        "media/stories-brono-2.mp4",
        "media/stories-brono-3.mp4",
      ],
    },
    album(
      "stories-clinic-b",
      "Clean Clinic",
      "Что входит в стоимость процедуры",
      "3 сторис",
    ),
  ],
  "Лид-магниты": [
    {
      brand: "facture.textile",
      title: "Бизнес-миссия в Китай. Март 2026",
      tag: "PDF · 9 страниц",
      poster: "media/china-tour-march-2026/cover.jpg",
      href: "lead-magnets/china-tour-march-2026.html",
    },
    {
      brand: "ELMNT Logistic",
      title: "Белая логистика из Китая. 2026",
      tag: "PDF · 11 страниц",
      poster: "media/cargo-2026/cover.jpg",
      href: "lead-magnets/cargo-2026.html",
    },
  ],
};

// Создание элементов интерфейса с классом и текстовой подписью.
function el(tag, cls, txt) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (txt) node.textContent = txt;
  return node;
}

// Состояние окна просмотра: выбранная работа и номер текущего слайда.
const viewer = document.querySelector("#viewer");
const stage = document.querySelector("#stage");
let current = null,
  index = 0;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Картинки открываются поверх страницы в исходных пропорциях.
function display(direction = 0) {
  const item = current;
  const media = el("img");
  media.src = item.images[index];
  media.alt = item.title + ", " + (index + 1);
  stage.replaceChildren(media);
  if (direction && !reduceMotion.matches) {
    media.animate(
      [
        { opacity: 0.55, transform: "translateX(" + direction * 18 + "px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 190, easing: "ease-out" },
    );
  }
  const size = item.images?.length || 1;
  document.querySelector("#pager").hidden = size < 2;
  document.querySelector("#prev").disabled = index === 0;
  document.querySelector("#next").disabled = index >= size - 1;
  document.querySelector("#count").textContent = index + 1 + " / " + size;
}

// Открытие работы с первого кадра.
function openItem(item) {
  if (activePlayer instanceof HTMLVideoElement) activePlayer.pause();
  else restoreCover?.();
  current = item;
  index = 0;
  document.querySelector("#view-title").textContent = item.brand + " · " + item.title;
  viewer.showModal();
  display();
}

if (viewer) {
  document.querySelector("#close").onclick = () => viewer.close();
  viewer.addEventListener("close", () => {
    stage.replaceChildren();
    current = null;
  });
  viewer.addEventListener("click", (event) => {
    const r = viewer.getBoundingClientRect();
    if (
      event.target === viewer &&
      (event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom)
    )
      viewer.close();
  });

  // Переход к соседнему кадру в пределах серии.
  function step(delta) {
    if (!current?.images) return;
    const next = index + delta;
    if (next >= 0 && next < current.images.length) {
      index = next;
      display(delta);
    }
  }

  // Горизонтальный свайп перелистывает серию на сенсорном экране.
  let touchStart;
  stage.addEventListener(
    "touchstart",
    (event) => {
      touchStart =
        current?.images && event.touches.length === 1 ? event.touches[0] : null;
    },
    { passive: true },
  );
  stage.addEventListener("touchcancel", () => {
    touchStart = null;
  });
  stage.addEventListener(
    "touchend",
    (event) => {
      if (!touchStart) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStart.clientX;
      const dy = touch.clientY - touchStart.clientY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
      touchStart = null;
    },
    { passive: true },
  );
  document.querySelector("#prev").onclick = () => step(-1);
  document.querySelector("#next").onclick = () => step(1);
  viewer.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key) && current?.images) {
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
}

// Один плеер на странице. При переключении предыдущая обложка возвращается на место.
let activePlayer;
let restoreCover;

function mountPlayer(button, card, player, stop) {
  restoreCover?.();
  button.replaceWith(card);
  activePlayer = player;
  restoreCover = () => {
    activePlayer = null;
    restoreCover = null;
    stop();
    card.replaceWith(button);
  };
}

function playInCard(button, item) {
  const card = el("div", item.clips ? "series-tile" : "tile");
  const player = el("video", "frame inline-video");
  player.controls = true;
  player.playsInline = true;
  player.preload = "metadata";
  player.tabIndex = 0;
  player.setAttribute("aria-label", item.brand + " · " + item.title);
  card.append(player);
  mountPlayer(button, card, player, () => player.pause());

  // В видеосерии каждый эпизод доступен со своей кнопки под плеером.
  let clipIndex = 0;
  const chapters = el("div", "story-chapters");
  function playClip(i) {
    clipIndex = i;
    player.poster = item.images?.[i] || item.poster;
    player.src = item.clips?.[i] || item.video;
    for (const [number, chapter] of [...chapters.children].entries()) {
      chapter.setAttribute("aria-pressed", String(number === i));
    }
    player.play().catch(() => { /* Ручной запуск доступен в элементах управления. */ });
  }
  if (item.clips) {
    item.clips.forEach((_, i) => {
      const chapter = el("button", "", String(i + 1));
      chapter.setAttribute("aria-label", "Сторис " + (i + 1));
      chapter.onclick = () => playClip(i);
      chapters.append(chapter);
    });
    card.append(chapters);
    player.onended = () => {
      if (clipIndex + 1 < item.clips.length) playClip(clipIndex + 1);
    };
  }
  playClip(0);
  player.focus({ preventScroll: true });
  return card;
}

// Вертикальная карточка Reels с обложкой и кнопкой воспроизведения.
function tile(item, onPlay = playInCard) {
  const button = el("button", "tile");
  button.setAttribute("aria-label", "Открыть: " + item.brand + " · " + item.title);
  const frame = el("span", "frame" + (item.stat ? " stat" : ""));
  const img = el("img");
  img.src = item.poster;
  img.alt = item.title;
  img.loading = "lazy";
  frame.append(img);
  if (item.video || item.embed) {
    const play = el("span", "play");
    play.setAttribute("aria-hidden", "true");
    frame.append(play);
  }
  frame.append(el("span", "tag", item.tag));
  button.append(frame);
  button.onclick = () => onPlay(button, item);
  return button;
}

// Предпросмотр карусели стопкой слайдов или сторис полосой кадров.
function seriesTile(item, stories) {
  const button = el("button", "series-tile");
  button.setAttribute("aria-label", "Открыть серию: " + item.title);
  const preview = el("span", stories ? "story-strip" : "album-stack");
  for (const url of item.images.slice(0, 3)) {
    const image = el("img");
    image.src = url;
    image.alt = "";
    image.loading = "lazy";
    preview.append(image);
  }
  const head = el("span", "series-head");
  head.append(el("span", "", item.brand), el("span", "", item.tag));
  const title = el("span", "series-title", item.title);
  const action = el(
    "span",
    "series-open",
    stories ? "Смотреть серию →" : "Листать карусель →",
  );
  button.append(head, preview, title, action);
  button.onclick = () => item.clips ? playInCard(button, item) : openItem(item);
  return button;
}

// Карточка ведёт к постраничному просмотру документа.
function documentTile(item) {
  const link = el("a", "series-tile document-tile");
  link.href = item.href;
  const head = el("span", "series-head");
  head.append(el("span", "", item.brand), el("span", "", item.tag));
  const preview = el("span", "document-preview");
  const cover = el("img");
  cover.src = item.poster;
  cover.alt = "";
  cover.loading = "lazy";
  preview.append(cover);
  link.append(
    head,
    preview,
    el("span", "series-title", item.title),
    el("span", "series-open", "Посмотреть на сайте →"),
  );
  return link;
}

// Фильтры форматов на главной странице.
const filters = document.querySelector("#filters");
const extraReelsCard = document.querySelector("#more-reels");
const linkedReels = document.querySelector("#linked-reels");
function collapseLinkedReels() {
  if (!linkedReels) return;
  if (linkedReels.contains(activePlayer)) restoreCover();
  linkedReels.replaceChildren();
  linkedReels.hidden = true;
  for (const button of extraReelsCard.querySelectorAll("[data-network]"))
    button.setAttribute("aria-expanded", "false");
}
function select(format) {
  if (activePlayer?.closest("#gallery")) restoreCover();
  collapseLinkedReels();
  for (const b of filters.children)
    b.setAttribute("aria-pressed", String(b.dataset.format === format));
  const gallery = document.querySelector("#gallery");
  gallery.classList.toggle("series-grid", format !== "Reels");
  gallery.replaceChildren(
    ...collections[format].map((it) => {
      if (it.href) return documentTile(it);
      return format === "Reels" ? tile(it) : seriesTile(it, format === "Сторис");
    }),
  );
  if (format === "Reels" && extraReelsCard) gallery.append(extraReelsCard, linkedReels);
}
if (filters)
  for (const format of Object.keys(collections)) {
    const button = el("button", "", format);
    button.dataset.format = format;
    button.setAttribute("aria-label", format);
    button.onclick = () => select(format);
    filters.append(button);
  }
if (filters) {
  const requestedFormat = new URLSearchParams(location.search).get("format");
  select(requestedFormat === "lead-magnets" ? "Лид-магниты" : "Reels");
}

// В кейсах видео запускается в карточке, а скриншот открывается по нажатию.
for (const button of document.querySelectorAll(".evidence .tile")) {
  // Видео берём из data-video, обложку или скриншот — из src изображения.
  const cover = button.querySelector("img");
  button.onclick = () => {
    const item = { brand: button.dataset.brand, title: cover.alt, poster: cover.src };
    if (button.dataset.video) playInCard(button, { ...item, video: button.dataset.video });
    else openItem({ ...item, images: [cover.src] });
  };
}

// Запоминаем место раскрытия и возвращаем к нему после сворачивания списка.
const moreProjects = document.querySelector("details.more");
if (moreProjects) {
  const toggle = moreProjects.querySelector("summary");
  let openingTop;
  toggle.addEventListener("click", (event) => {
    if (!moreProjects.open) {
      openingTop = toggle.getBoundingClientRect().top;
      return;
    }

    event.preventDefault();
    moreProjects.open = false;
    if (openingTop === undefined) {
      toggle.scrollIntoView({ block: "center", behavior: "instant" });
    } else {
      window.scrollBy({
        top: toggle.getBoundingClientRect().top - openingTop,
        behavior: "instant",
      });
    }
  });
}

// При возврате по ссылке раскрываем список, если нужная карточка спрятана в нём.
function restoreCase() {
  const target = document.getElementById(location.hash.slice(1));
  const more = target?.closest("details.more");
  if (more) {
    more.open = true;
    target.scrollIntoView({ behavior: "instant" });
  }
}
restoreCase();
window.addEventListener("hashchange", restoreCase);

// Переключение между двумя понятными сценариями работы: Reels и SMM.
const workPathTabs = [...document.querySelectorAll("[data-work-tab]")];
const workPathPanels = [...document.querySelectorAll("[data-work-panel]")];

function selectWorkPath(name, moveFocus = false) {
  for (const tab of workPathTabs) {
    const active = tab.dataset.workTab === name;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && moveFocus) tab.focus({ preventScroll: true });
  }

  for (const panel of workPathPanels) {
    const active = panel.dataset.workPanel === name;
    panel.classList.toggle("is-active", active);
    panel.hidden = !active;
  }
}

for (const [index, tab] of workPathTabs.entries()) {
  tab.addEventListener("click", () => selectWorkPath(tab.dataset.workTab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + workPathTabs.length) % workPathTabs.length;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % workPathTabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = workPathTabs.length - 1;
    selectWorkPath(workPathTabs[nextIndex].dataset.workTab, true);
  });
}
