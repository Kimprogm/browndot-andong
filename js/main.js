/* BROWN·DOT HOTEL ANDONG TAEHWA — main.js */
(function () {
  "use strict";

  /* ── Header: solid background after scrolling past the hero top ── */
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 60);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ── Full-screen menu ── */
  const menu = document.getElementById("menu");
  const setMenu = (open) => {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("no-scroll", open);
  };
  document.getElementById("menuOpen").addEventListener("click", () => setMenu(true));
  document.getElementById("menuClose").addEventListener("click", () => setMenu(false));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { setMenu(false); closeLightbox(); }
  });

  /* ── Hero slideshow ── */
  const slides = [...document.querySelectorAll(".hero__slide")];
  const dotsWrap = document.getElementById("heroDots");
  let current = 0;
  let timer;
  const dots = slides.map((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", `슬라이드 ${i + 1}`);
    b.addEventListener("click", () => go(i));
    dotsWrap.appendChild(b);
    return b;
  });
  function go(i) {
    slides[current].classList.remove("is-active");
    dots[current].classList.remove("is-active");
    current = (i + slides.length) % slides.length;
    slides[current].classList.add("is-active");
    // restart dot fill animation
    void dots[current].offsetWidth;
    dots[current].classList.add("is-active");
    clearTimeout(timer);
    timer = setTimeout(() => go(current + 1), 6000);
  }
  go(0);

  /* ── Rooms sliders (침대 1개 / 트윈): arrow buttons + mouse drag ── */
  document.querySelectorAll(".rooms__track").forEach((track) => {
    const cardStep = () => {
      const card = track.querySelector(".room-card");
      return card ? card.getBoundingClientRect().width + 26 : 400;
    };
    document.querySelectorAll(`.slider-nav[data-track="${track.id}"] .slider-btn`).forEach((btn) =>
      btn.addEventListener("click", () => track.scrollBy({ left: cardStep() * Number(btn.dataset.dir), behavior: "smooth" }))
    );
    let isDown = false, startX = 0, startLeft = 0, moved = false;
    track.addEventListener("mousedown", (e) => {
      isDown = true; moved = false; startX = e.pageX; startLeft = track.scrollLeft;
      track.classList.add("is-dragging");
    });
    window.addEventListener("mouseup", () => {
      if (!isDown) return;
      isDown = false; track.classList.remove("is-dragging");
    });
    track.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 4) moved = true;
      track.scrollLeft = startLeft - dx;
    });
    track.addEventListener("click", (e) => { if (moved) e.preventDefault(); }, true);
  });

  /* ── Reveal on scroll + count-up numbers ── */
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const start = performance.now();
    const dur = 1800;
    const tick = (t) => {
      const p = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = target * eased;
      el.textContent = decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      entry.target.querySelectorAll("[data-count]").forEach(countUp);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ── Gallery lightbox ── */
  const lightbox = document.getElementById("lightbox");
  const lbImg = lightbox.querySelector("img");
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  }
  document.querySelectorAll("#galleryGrid img").forEach((img) =>
    img.addEventListener("click", () => {
      lbImg.src = img.src; lbImg.alt = img.alt;
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
    })
  );
  lightbox.addEventListener("click", closeLightbox);

  /* ── 안내 메시지(toast) ── */
  const toast = document.getElementById("toast");
  let toastTimer;
  function showToast(msg) {
    toast.innerHTML = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 3200);
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    }
  }

  /* ── 전화·문자 아이콘
     휴대폰: 바로 전화 / 문자 앱 연결
     PC(전화 기능 없음): 번호를 복사하고 안내 ── */
  const cfg = window.SITE_CONFIG || {};
  const isPhoneDevice = window.matchMedia("(pointer: coarse)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  document.querySelectorAll("[data-contact]").forEach((el) => {
    el.addEventListener("click", async (e) => {
      if (isPhoneDevice) return; // 기본 동작(tel:, sms:)으로 연결
      e.preventDefault();
      const num = cfg.phoneDisplay || "010-8274-7112";
      await copyText(num);
      const what = el.dataset.contact === "sms" ? "문자" : "전화";
      showToast(`<strong>${num}</strong> 번호를 복사했어요<br><small>휴대폰에서 누르면 바로 ${what} 연결됩니다</small>`);
    });
  });

  /* ── 복사 버튼 (주소 등) ── */
  document.querySelectorAll("[data-copy]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      await copyText(btn.dataset.copy);
      showToast(`${btn.dataset.copyMsg || "복사했어요"}<br><small>${btn.dataset.copy}</small>`);
    })
  );

  /* ── 빠른 연락 바: 메인 화면을 지나면 표시 ── */
  const quick = document.getElementById("quick");
  const hero = document.querySelector(".hero");
  const onQuick = () => quick.classList.toggle("is-visible", window.scrollY > hero.offsetHeight * 0.6);
  window.addEventListener("scroll", onQuick, { passive: true });
  onQuick();
  document.getElementById("toTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ── 네이버 지도 (config.js 에 키가 있을 때만) ── */
  const mapEl = document.getElementById("naverMap");
  const fallback = document.getElementById("fallbackMap");
  function useFallback() {
    mapEl.hidden = true;
    fallback.hidden = false;
  }
  // 네이버 지도 인증 실패 시 호출되는 전역 함수
  window.navermap_authFailure = function () {
    console.warn("네이버 지도 인증 실패: config.js 의 키와 등록한 사이트 주소를 확인하세요.");
    useFallback();
  };
  function initNaverMap() {
    const pos = new naver.maps.LatLng(cfg.lat, cfg.lng);
    const map = new naver.maps.Map(mapEl, {
      center: pos,
      zoom: 16,
      scrollWheel: false,
      zoomControl: true,
      zoomControlOptions: { position: naver.maps.Position.TOP_RIGHT, style: naver.maps.ZoomControlStyle.SMALL }
    });
    new naver.maps.Marker({
      position: pos,
      map,
      icon: {
        content: '<div class="map-marker"><span class="map-marker__dot">B</span><span class="map-marker__name">BROWN·DOT 안동태화</span></div>',
        anchor: new naver.maps.Point(18, 18)
      }
    });
  }
  if (cfg.naverMapKey) {
    mapEl.hidden = false;
    fallback.hidden = true;
    const sc = document.createElement("script");
    sc.src = "https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=" + encodeURIComponent(cfg.naverMapKey);
    sc.onload = () => (window.naver && naver.maps ? initNaverMap() : useFallback());
    sc.onerror = useFallback;
    document.head.appendChild(sc);
  }
})();
