// Каждая строка — один ролик на двух площадках в порядке показа.
(() => {
  const clips = [
    { vk: "-222835803_456239166", youtube: "aHlZeokU9-I" },
    { vk: "-222835803_456239171", youtube: "ykPE2tT86gs" },
    { vk: "-222835803_456239177", youtube: "K3m9AiA-tec" },
  ];
  const names = { vk: "VK", youtube: "YouTube" };
  const dialog = document.querySelector("#reel-player");
  const screen = dialog.querySelector(".reel-screen");
  const notice = dialog.querySelector(".reel-notice");
  const original = dialog.querySelector(".reel-original");
  const prev = dialog.querySelector(".reel-prev");
  const next = dialog.querySelector(".reel-next");
  const switches = dialog.querySelectorAll("[data-network]");
  let network, position, player, timer, progressTimer;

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

  function clearPlayer() {
    clearTimeout(timer);
    clearInterval(progressTimer);
    player?.destroy();
    player = null;
    screen.replaceChildren();
    notice.hidden = true;
  }

  function updateControls() {
    const clip = clips[position];
    switches.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.network === network));
    });
    prev.disabled = position === 0;
    next.disabled = position === clips.length - 1;
    dialog.querySelector(".reel-progress").textContent = (position + 1) + " / " + clips.length;
    original.firstElementChild.textContent = "Открыть в " + names[network];
    original.href = network === "vk"
      ? "https://vk.ru/clip" + clip.vk
      : "https://youtube.com/shorts/" + clip.youtube;
  }

  function showClip(source, number, resumeAt) {
    if (number < 0 || number >= clips.length) return;
    clearPlayer();
    network = source;
    position = number;
    updateControls();

    const frame = document.createElement("iframe");
    frame.title = names[source] + " · Ролик " + (number + 1) + " из " + clips.length;
    frame.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    const clip = clips[number];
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
    screen.append(frame);

    // Поздние события предыдущего ролика не должны менять текущий.
    const active = () => dialog.open && screen.firstElementChild === frame;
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

  extraReelsCard.querySelectorAll("[data-network]").forEach(link => {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !dialog.showModal) return;
      event.preventDefault();
      restoreCover?.();
      dialog.showModal();
      showClip(link.dataset.network, 0);
    });
  });
  switches.forEach(button => {
    button.onclick = () => {
      if (button.dataset.network !== network) showClip(button.dataset.network, position);
    };
  });
  prev.onclick = () => showClip(network, position - 1);
  next.onclick = () => showClip(network, position + 1);
  dialog.querySelector(".reel-close").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    if (!dialog.open) clearPlayer();
  });
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") prev.click();
    if (event.key === "ArrowRight") next.click();
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
})();
