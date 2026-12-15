// Пары VK и YouTube идут в одном порядке. На сайте хранятся только обложки.
(() => {
  const clips = [
    {
      vk: "-222835803_456239166", youtube: "aHlZeokU9-I",
      poster: "media/reel-bronoskins.jpg", tag: "Имиджевый",
      title: "BRONOSKINS · Защита смартфона",
    },
    {
      vk: "-222835803_456239171", youtube: "ykPE2tT86gs",
      poster: "media/reel-presenter.jpg", tag: "Имиджевый",
      title: "Знакомство с ведущим",
    },
    {
      vk: "-222835803_456239177", youtube: "K3m9AiA-tec",
      poster: "media/reel-expert.jpg", tag: "Экспертный",
      title: "Экспертный ролик на выезде",
    },
    {
      vk: "-222835803_456239164", youtube: "Sdo0oZwiPhE",
      poster: "media/reel-auto.jpg", tag: "Экспертный",
      title: "Работа с отделкой салона автомобиля",
    },
    {
      vk: "-222835803_456239173", youtube: "i05VSf8ZiIE",
      poster: "media/reel-workshop.jpg", tag: "Сюжетный",
      title: "Мастер за работой",
    },
    {
      vk: "-222835803_456239165", youtube: "ZQvpGyWJY9s",
      poster: "media/reel-counter.jpg", tag: "Сюжетный",
      title: "Сцена у стойки",
    },
    {
      vk: "-222835803_456239176", youtube: "Lfl4CRr5_sU",
      poster: "media/reel-gothic.jpg", tag: "Тренд",
      title: "Образ в чёрном",
    },
    {
      vk: "-222835803_456239174", youtube: "IqooYucbEVY",
      poster: "media/reel-shoes.jpg", tag: "Рекламный",
      title: "Магазин кроссовок",
    },
    {
      vk: "-222835803_456239172", youtube: "CVDtL2S4qRs",
      poster: "media/reel-game.jpg", tag: "Тренд",
      title: "Ролик в стиле видеоигры",
    },
    {
      vk: "-222835803_456239175", youtube: "TIruzdlisPg",
      poster: "media/reel-sign.jpg", tag: "Тренд",
      title: "Девушка с плакатом",
    },
    {
      vk: "-222835803_456239167", youtube: "Vz4F0EnuWig",
      poster: "media/reel-helmet.jpg", tag: "Рекламный",
      title: "Девушка в шлеме",
    },
    {
      vk: "-222835803_456239169", youtube: "yXlY_d0rjPE",
      poster: "media/reel-birthday.jpg", tag: "Репортаж",
      title: "День рождения",
    },
    {
      vk: "-222835803_456239163", youtube: "pfTG1J4jNTU",
      poster: "media/reel-outdoor.jpg", tag: "Репортаж",
      title: "Выступление на открытой площадке",
    },
    {
      vk: "-222835803_456239170", youtube: "XIP5I1F2CQQ",
      poster: "media/reel-stage.jpg", tag: "Репортаж",
      title: "Ведущий с микрофоном",
    },
  ];
  const names = { vk: "VK", youtube: "YouTube" };
  const picker = document.querySelector("[data-player-picker]");
  const switches = (picker || extraReelsCard).querySelectorAll("[data-network]");

  // Загружаем плеер только после нажатия на обложку ролика.
  let youtubeReady;
  function loadYouTube() {
    if (window.YT?.Player) return Promise.resolve();
    if (!youtubeReady) {
      youtubeReady = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        window.onYouTubeIframeAPIReady = resolve;
        script.onerror = () => {
          youtubeReady = null;
          script.remove();
          reject();
        };
        document.head.append(script);
      });
    }
    return youtubeReady;
  }

  function showCovers(source) {
    linkedReels.setAttribute("aria-label", "Ролики из " + names[source]);
    linkedReels.hidden = false;
    clips.forEach((clip, i) => {
      const cover = tile({ ...clip, brand: names[source], embed: true }, () => showClip(source, i));
      linkedReels.append(cover);
    });
  }

  function reveal(button) {
    const expanded = button.getAttribute("aria-expanded") === "true";
    collapseLinkedReels();
    if (expanded) return;
    button.setAttribute("aria-expanded", "true");
    showCovers(button.dataset.network);
    const last = linkedReels.lastElementChild;
    const fits = last.getBoundingClientRect().bottom - extraReelsCard.getBoundingClientRect().top < window.innerHeight;
    const target = fits ? last : linkedReels.firstElementChild;
    target.scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "instant" : "smooth" });
  }

  // В отдельной подборке все работы сразу видны. Меняется только плеер клипов.
  if (picker) {
    showCovers(picker.querySelector('[aria-pressed="true"]').dataset.network);
    linkedReels.after(...reels.map(item => tile(item, showUpload)));
    for (const button of switches) {
      button.onclick = () => {
        if (button.getAttribute("aria-pressed") === "true") return;
        if (linkedReels.contains(activePlayer)) restoreCover();
        for (const choice of switches)
          choice.setAttribute("aria-pressed", String(choice === button));
        linkedReels.replaceChildren();
        showCovers(button.dataset.network);
      };
    }
  } else {
    for (const button of switches) button.onclick = () => reveal(button);
  }

  function closeButton(cover) {
    const close = el("button", "", "×");
    close.setAttribute("aria-label", "Закрыть ролик");
    close.onclick = () => {
      restoreCover();
      cover.focus({ preventScroll: true });
      if (picker) cover.scrollIntoView({ block: "nearest", behavior: "instant" });
    };
    return close;
  }

  function showUpload(cover, item) {
    const card = playInCard(cover, item);
    const tools = el("div", "linked-tools");
    tools.append(el("span", "", item.tag), closeButton(cover));
    card.append(tools);
    card.scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "instant" : "smooth" });
  }

  function showClip(source, number, resumeAt) {
    if (number >= clips.length || linkedReels.hidden) return;
    const previous = linkedReels.querySelector(".linked-player");
    const inView = !previous || (previous.getBoundingClientRect().bottom > 0 &&
      previous.getBoundingClientRect().top < window.innerHeight);
    restoreCover?.();
    const cover = linkedReels.children[number];
    const clip = clips[number];
    const card = el("div", "tile linked-player");
    const frame = el("iframe", "frame");
    frame.title = names[source] + " · " + clip.title + " · " + (number + 1) + " из " + clips.length;
    const notice = el("p", "linked-notice");
    notice.hidden = true;
    notice.setAttribute("role", "status");
    const tools = el("div", "linked-tools");
    const original = el("a", "", names[source]);
    original.href = source === "vk"
      ? "https://vk.ru/clip" + clip.vk
      : "https://youtube.com/shorts/" + clip.youtube;
    original.target = "_blank";
    original.rel = "noopener";
    original.setAttribute("aria-label", "Открыть в " + names[source]);
    original.append(el("span", "link-arrow"));
    tools.append(original, closeButton(cover));
    card.append(frame, notice, tools);

    frame.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    if (source === "vk") {
      const [owner, id] = clip.vk.split("_");
      frame.src = "https://vkvideo.ru/video_ext.php?oid=" + owner +
        "&id=" + id + "&hd=2&autoplay=0&muted=0&loop=0&js_api=1";
    } else {
      const params = new URLSearchParams({ autoplay: 1, playsinline: 1, enablejsapi: 1, rel: 0 });
      if (resumeAt > 0) params.set("start", Math.floor(resumeAt));
      if (location.protocol !== "file:") params.set("origin", location.origin);
      frame.src = "https://www.youtube.com/embed/" + clip.youtube + "?" + params;
    }
    let player, timer, progressTimer;
    mountPlayer(cover, card, frame, () => {
      clearTimeout(timer);
      clearInterval(progressTimer);
      player?.destroy();
    });
    if (inView && resumeAt === undefined) {
      // Не уводим зрителя назад, если он уже ушёл из галереи.
      card.scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "instant" : "smooth" });
    }

    const active = () => activePlayer === frame && frame.isConnected;
    function status(message = "") {
      if (!active()) return;
      clearTimeout(timer);
      notice.hidden = !message;
      notice.textContent = message;
    }
    function advance() {
      if (active()) showClip(source, number + 1);
    }
    function failed() {
      status("Ролик не загрузился. Выберите другую площадку или откройте оригинал.");
    }
    function retryFailed() {
      if (!active()) return;
      if (number + 1 === clips.length) return failed();
      status("YouTube прервал видео. Через 5 секунд откроется следующий ролик. Этот можно посмотреть в VK.");
      timer = setTimeout(advance, 5000);
    }
    if (resumeAt !== undefined) {
      status("Восстанавливаю воспроизведение…");
      timer = setTimeout(retryFailed, 12000);
    } else {
      timer = setTimeout(() => status("Если видео не запускается, смените площадку или откройте оригинал."), 12000);
    }
    if (source === "vk") {
      // Клипы VK присылают looped даже при loop=0. SDK не передаёт это событие.
      const origin = new URL(frame.src).origin;
      const send = method => frame.contentWindow?.postMessage({ method }, origin);
      let initialized = false;
      function receive(event) {
        if (!active() || event.origin !== origin || event.source !== frame.contentWindow) return;
        const type = event.data?.event;
        // Автозапуск VK отключает звук. Запускаем готовый плеер один раз после выбора ролика.
        if (type === "inited" && !initialized) {
          initialized = true;
          send("unmute");
          send("play");
        }
        if (type === "started" || type === "resumed") status();
        if (type === "error") failed();
        if (type === "ended" || type === "looped") {
          if (number + 1 < clips.length) advance();
          else if (type === "looped") send("pause");
        }
      }
      window.addEventListener("message", receive);
      frame.onload = () => send("init");
      player = { destroy: () => window.removeEventListener("message", receive) };
      return;
    }
    let lastTime = 0;
    loadYouTube().then(() => {
      if (!active()) return;
      player = new YT.Player(frame, {
        events: {
          onReady: ({ target }) => {
            if (!active()) return;
            if (resumeAt !== undefined) target.playVideo();
            else status();
            progressTimer = setInterval(() => {
              const time = target.getCurrentTime();
              const duration = target.getDuration();
              // Некоторые Shorts вместо ended сразу начинают повтор.
              if (duration > 3 && lastTime >= duration - 1.5 && time < 1.5 &&
                  target.getPlayerState() === YT.PlayerState.PLAYING) {
                if (number + 1 < clips.length) advance();
                else target.pauseVideo();
              }
              lastTime = time;
            }, 500);
          },
          onStateChange: ({ data }) => {
            if (!active()) return;
            if (data === YT.PlayerState.ENDED) advance();
            if (data === YT.PlayerState.PLAYING) status();
          },
          onAutoplayBlocked: ({ target }) => {
            if (!active() || target.isMuted()) return;
            target.mute();
            target.playVideo();
          },
          onError: ({ data }) => {
            if (!active()) return;
            clearInterval(progressTimer);
            // При сбое HTML5-плеера повторяем загрузку один раз с последней позиции.
            if (data !== 5) return failed();
            if (resumeAt === undefined) showClip(source, number, lastTime || 0);
            else retryFailed();
          },
        },
      });
    }).catch(() => status("Автопереход недоступен. Нажмите на обложку следующего ролика."));
  }
})();
