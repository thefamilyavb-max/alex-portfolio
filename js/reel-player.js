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
  ];
  const names = { vk: "VK", youtube: "YouTube" };
  const switches = extraReelsCard.querySelectorAll("[data-network]");

  // Пока зритель не выбрал площадку, страница не обращается к её серверам.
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

  function reveal(button) {
    const source = button.dataset.network;
    const expanded = button.getAttribute("aria-expanded") === "true";
    const current = linkedReels.querySelector(".linked-player");
    const number = current ? Number(current.dataset.position) : 0;
    collapseLinkedReels();
    if (expanded) return;

    button.setAttribute("aria-expanded", "true");
    linkedReels.setAttribute("aria-label", "Ролики из " + names[source]);
    linkedReels.hidden = false;
    clips.forEach((clip, i) => {
      const cover = tile({ ...clip, brand: names[source], embed: true }, () => showClip(source, i));
      linkedReels.append(cover);
    });
    showClip(source, number);
  }

  for (const button of switches) button.onclick = () => reveal(button);

  function showClip(source, number, resumeAt) {
    if (number >= clips.length || linkedReels.hidden) return;
    const previous = linkedReels.querySelector(".linked-player");
    const inView = !previous || (previous.getBoundingClientRect().bottom > 0 &&
      previous.getBoundingClientRect().top < window.innerHeight);
    restoreCover?.();
    const cover = linkedReels.children[number];
    const clip = clips[number];
    const card = el("div", "tile linked-player");
    card.dataset.position = number;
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
    const close = el("button", "", "×");
    close.setAttribute("aria-label", "Закрыть ролик");
    close.onclick = () => {
      restoreCover();
      cover.focus({ preventScroll: true });
    };
    tools.append(original, close);
    card.append(frame, notice, tools);

    frame.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    if (source === "vk") {
      const [owner, id] = clip.vk.split("_");
      frame.src = "https://vkvideo.ru/video_ext.php?oid=" + owner +
        "&id=" + id + "&hd=2&autoplay=1&loop=0&js_api=1";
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
      const last = linkedReels.lastElementChild;
      const fits = last.getBoundingClientRect().bottom - extraReelsCard.getBoundingClientRect().top < window.innerHeight;
      const target = fits && !previous ? last : card;
      target.scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "instant" : "smooth" });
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
      function receive(event) {
        if (!active() || event.origin !== origin || event.source !== frame.contentWindow) return;
        const type = event.data?.event;
        if (type === "inited" || type === "started") status();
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
    }).catch(() => status("Автопереход недоступен. Переключайте ролики стрелками."));
  }
})();
