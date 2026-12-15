//LAST UPDATE: 03/12/2025

///////////////////////////////
/// REGISTER GSAP PLUGINS
///////////////////////////////

document.addEventListener("DOMContentLoaded", (event) => {
    gsap.registerPlugin(CustomEase);    
    gsap.registerPlugin(Draggable);
    gsap.registerPlugin(InertiaPlugin);
    gsap.registerPlugin(SplitText);    
    gsap.defaults({
      ease: "power2.out",
      duration: 0.3,
    });
    
    CustomEase.create(
      "customBack",
      "M0,0 C0.126,0.382 0.139,1.139 0.352,1.197 0.668,1.282 0.862,1.11 1,1"
    );
  });


///////////////////////////////
/// PREVENT FLLICKER
///////////////////////////////

Promise.all([
    new Promise(resolve => window.addEventListener("DOMContentLoaded", resolve)),
    document.fonts.ready
  ]).then(() => {
    gsap.set('[data-prevent-flicker="true"]', {
      visibility: "visible"
    });
  });

//////////////////////////////
/// SETUP LENIS
///////////////////////////////

const lerpValue = 0.1; // Set your custom lerp value here
const lenis = new Lenis({ lerp: lerpValue });

lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

$("[data-lenis-start]").on("click", function () {
  unlockScroll();
});
$("[data-lenis-stop]").on("click", function () {
  lockScroll();
});
$("[data-lenis-toggle]").on("click", function () {
  $(this).toggleClass("stop-scroll");
  if ($(this).hasClass("stop-scroll")) {
    lockScroll();
  } else {
    unlockScroll();
  }
});


///////////////////////////////
/// LOCK SCROLL FUNCTION
///////////////////////////////

// === Scroll lock utilities ===

// Keep references for cleanup
const lockedKeys = new Set([
  "Space", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"
]);

function preventWheel(e)  { e.preventDefault(); }
function preventTouch(e)  { e.preventDefault(); }
function preventKeys(e)   { if (lockedKeys.has(e.code)) e.preventDefault(); }

// Main functions
function lockScroll() {
  // Stop Lenis smooth scroll if present
  lenis.stop();

  // Keep scrollbar visible
  document.documentElement.style.overflowY = "scroll";

  // Block scrolling interactions
  window.addEventListener("wheel", preventWheel, { passive: false });
  window.addEventListener("touchmove", preventTouch, { passive: false });
  window.addEventListener("keydown", preventKeys, { passive: false });
}

function unlockScroll() {
  // Unblock interactions
  window.removeEventListener("wheel", preventWheel, { passive: false });
  window.removeEventListener("touchmove", preventTouch, { passive: false });
  window.removeEventListener("keydown", preventKeys, { passive: false });

  // Restart Lenis
  lenis.start();

  // Restore default scroll behavior
  document.documentElement.style.overflowY = "";
}



///////////////////////////////
/// ANIMATION TO PLAY ON MOUSE ENTER FOR EACH
///////////////////////////////

if (window.matchMedia("(min-width: 768px)").matches) {
  const navLinkWrap = document.querySelectorAll(".nav_link_item_wrap");
  const navLinkTranslate = "-0.66em";

  navLinkWrap.forEach(function (el) {
    let svg = el.querySelector(".nav_link_item_svg_wrap");
    let p = el.querySelector("p");
    let tlNavLink = gsap.timeline({ paused: true });

    tlNavLink
      .from(p, {
        x: navLinkTranslate,
        duration: 0.6,
      })
      .from(
        svg,
        {
          x: navLinkTranslate,
          opacity: 0,
          duration: 0.6,
        },
        "<.1"
      );

    el.addEventListener("mouseenter", function () {
      tlNavLink.play(); // tl_in on mouseenter
    });

    el.addEventListener("mouseleave", function () {
      tlNavLink.reverse(); // tl_out on mouseleave
    });
  });
}



///////////////////////////////
/// TOGGLE ANIMATION
///////////////////////////////

let isTimelinePlaying = false;
let tlHamburger = gsap.timeline({ paused: true });

tlHamburger
  .to(".burger_line.second_line", { scaleX: 0 })

  .to(".burger_line.first_line", { y: 0 }, "<")
  .to(".burger_line.third_line", { y: 0 }, "<")
  
  .to(".burger_line.first_line", { rotate: 45 }, "<.1")
  .to(".burger_line.third_line", { rotate: -45 }, "<")
  
  .set(".nav_menu_wrap", { pointerEvents: "auto", zIndex: 9 }, "<")

  // Astuce: set display puis fade (évite les à-coups)
  .set(".nav_menu_overlay", { display: "block" }, "<")
  .from(".nav_menu_overlay", { opacity: 0 }, "<")

  // Si possible, préfère un fromTo et ne termine pas sur 0% pile
  .fromTo(".nav_menu_layout",
    { clipPath: "inset(0 100% 0 0)" },
    { clipPath: "inset(0 0.1% 0 0)", duration: 0.6, ease: "power2.out" },
    "<"
  )

  .fromTo(".nav_menu_wrap .nav_link_item_wrap",
    { clipPath: "inset(0 100% 0 0)" },
    { clipPath: "inset(0 0.1% 0 0)", stagger: 0.05, duration: 0.6 },
    "<"
  );

// Helpers
const burger   = document.querySelector(".burger_wrap");
const contain  = document.querySelector(".nav_menu_contain");
const layout   = document.querySelector(".nav_menu_layout");

function openMenu() {
  isTimelinePlaying = true;
  tlHamburger.timeScale(1).play();
}
function closeMenu(speed = 2) {
  isTimelinePlaying = false;
  tlHamburger.timeScale(speed).reverse();
}

// Toggle via le burger
burger.addEventListener("click", () => {
  if (!isTimelinePlaying) {
    lockScroll();   // ⬅️ stop smooth scrolling when opening menu
    openMenu();
  } else {
    closeMenu(2);
    unlockScroll();
  }
});

// Fermer si on clique dans .nav_menu_contain MAIS PAS dans .nav_menu_layout
contain.addEventListener("click", (e) => {
  if (!layout.contains(e.target)) {
    closeMenu(2);
    unlockScroll();
  }
});



///////////////////////////////
/// FORM DANS LA NEWSLETTER
///////////////////////////////

document.addEventListener("DOMContentLoaded", function() {
    // Sélectionne tous les boutons "new"
    const newButtons = document.querySelectorAll("[click-new]");
  
    newButtons.forEach(newBtn => {
      newBtn.addEventListener("click", function(e) {
        e.preventDefault(); // Empêche le comportement natif si nécessaire
  
        // Récupère la valeur de l'attribut
        const id = newBtn.getAttribute("click-new");
  
        // Trouve le bouton correspondant avec le même id
        const oldBtn = document.querySelector(`[click-old="${id}"]`);
  
        // S'il existe, on déclenche son clic
        if (oldBtn) {
          oldBtn.click();
        }
      });
    });
  });



///////////////////////////////
/// MAIN CTA
///////////////////////////////

gsap.matchMedia().add("(min-width: 768px)", () => {
  const buttonMainWrap = document.querySelectorAll(".button_main_wrap[data-icon-visibility='true']");
  const buttonArrowTranslate = "1em";
  const buttonArrowTranslateNegative = "-1em";

  buttonMainWrap.forEach(function (el) {
    let firstArrow = el.querySelector(".button_main_svg_wrap.first_icon");
    let secondArrow = el.querySelector(".button_main_svg_wrap:not(.first_icon)");
    let text = el.querySelector(".button_main_text");
    let tlMainButton = gsap.timeline({ paused: true });

    tlMainButton
      .to(secondArrow, { x: buttonArrowTranslate, opacity: 0 }, "<")
      .to(text, { x: buttonArrowTranslate }, "<")
      .from(firstArrow, { x: buttonArrowTranslateNegative }, "<+.1")
      .to(firstArrow, { opacity: 1 }, "<");

    el.addEventListener("mouseenter", () => tlMainButton.play());
    el.addEventListener("mouseleave", () => tlMainButton.reverse());
  });
});

///////////////////////////////
/// IFFRAME RESA
///////////////////////////////

/* Une seule pop-up plein écran pour tout ce qui s'ouvre par-dessus la page.
   Elle est pilotée par trois déclencheurs :
     [data-resa]           -> ouvre l'url de l'attribut dans l'iframe
     [data-popup-iframe]   -> ouvre le href du lien dans l'iframe
     [data-lightbox]       -> voir le bloc LIGHTBOX plus bas
   window.EphemeraOverlay expose openIframe / openPanel / close pour que d'autres
   modules réutilisent la même coquille et la même timeline. */

document.addEventListener("DOMContentLoaded", () => {
  const iframeResa = document.querySelector(".iframe_resa_embed iframe");
  const iframeWrap = document.querySelector(".iframe_resa_wrap");
  const iframeLayout = document.querySelector(".iframe_resa_layout");
  const closeBtn = document.querySelector(".iframe_resa_close_wrap");
  const iframeContain = document.querySelector(".iframe_resa_contain");

  if (!iframeResa || !iframeWrap || !iframeLayout || !closeBtn || !iframeContain) return;

  let isOpen = false;

  const tlIframeResa = gsap.timeline({ paused: true });

  tlIframeResa
    .set(iframeWrap, { display: "block" })
    .fromTo(
      iframeWrap,
      { opacity: 0 },
      { opacity: 1, duration: 0.2, ease: "power2.out" }
    )
    .fromTo(
      iframeLayout,
      { y: 100, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" },
      "<0.1"
    );

  tlIframeResa.eventCallback("onReverseComplete", () => {
    iframeResa.setAttribute("src", "");
    iframeWrap.style.display = "none";
    iframeWrap.classList.remove("is-gallery");
  });

  function open(mode) {
    iframeWrap.classList.toggle("is-gallery", mode === "gallery");
    isOpen = true;
    tlIframeResa.play();
    lockScroll();
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    tlIframeResa.reverse();
    unlockScroll();
  }

  function openIframe(url) {
    if (!url) return;
    iframeResa.setAttribute("src", url);
    open("iframe");
  }

  // Ouvre un contenu maison placé dans .iframe_resa_layout (galerie, etc.)
  function openPanel() {
    open("gallery");
  }

  document.querySelectorAll("[data-resa], [data-popup-iframe]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const link = btn.matches("a") ? btn : btn.querySelector("a[href]");
      const url = btn.getAttribute("data-resa") || (link && link.getAttribute("href"));
      if (!url || url === "#") return;
      openIframe(url);
    });
  });

  closeBtn.addEventListener("click", close);

  iframeContain.addEventListener("click", (e) => {
    if (e.target === iframeContain) close();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  window.EphemeraOverlay = {
    openIframe,
    openPanel,
    close,
    layout: iframeLayout,
    wrap: iframeWrap,
    isOpen: () => isOpen
  };
});

///////////////////////////////
/// UNIVERSAL DRAGGABLE FUNCTION
///////////////////////////////

const initializeDraggableForElements = (
  wrapClass,
  listClass,
  itemClass,
  minBreakpoint,
  maxBreakpoint,
  options = {} // { arrows: { wrap: string, item: string } | false, disableIfFits?: boolean }
) => {
  const wraps = document.querySelectorAll(wrapClass);
  const stateMap = new WeakMap(); // per-wrap state
  const hasArrows = options.arrows && options.arrows.wrap && options.arrows.item;
  const disableIfFits = options.disableIfFits !== false; // default: true

  const getNearestIndex = (snapPoints, x) => {
    let idx = 0, best = Math.abs(x - snapPoints[0]);
    for (let i = 1; i < snapPoints.length; i++) {
      const d = Math.abs(x - snapPoints[i]);
      if (d < best) { best = d; idx = i; }
    }
    return idx;
  };

  const updateArrowDisabled = (wrapState) => {
    if (!hasArrows) return;
    const { listEl, snapPoints, minX, maxX, prevBtn, nextBtn, arrowsWrap } = wrapState;
    if (!prevBtn || !nextBtn) return;

    // If no snapping (disabled state), disable + hide arrows
    if (!snapPoints || !snapPoints.length || (minX === 0 && maxX === 0)) {
      prevBtn.classList.add("is-disabled");
      nextBtn.classList.add("is-disabled");
      prevBtn.style.pointerEvents = "none";
      nextBtn.style.pointerEvents = "none";
      if (arrowsWrap) arrowsWrap.style.display = "none"; // ✅ hide arrow wrap
      return;
    }

    if (arrowsWrap) arrowsWrap.style.display = ""; // ✅ show again when active

    const x = Number(gsap.getProperty(listEl, "x")) || 0;
    const idx = getNearestIndex(snapPoints, x);

    const atFirst = Math.round(snapPoints[idx]) >= Math.round(maxX); // left edge
    const atLast  = Math.round(snapPoints[idx]) <= Math.round(minX); // right edge

    prevBtn.classList.toggle("is-disabled", atFirst);
    nextBtn.classList.toggle("is-disabled", atLast);

    prevBtn.style.pointerEvents = atFirst ? "none" : "";
    nextBtn.style.pointerEvents = atLast ? "none" : "";
  };

  const goToIndex = (wrapState, targetIndex) => {
    const { listEl, snapPoints, minX, maxX } = wrapState;
    if (!listEl || !snapPoints?.length) return;
    const clampedIndex = Math.max(0, Math.min(snapPoints.length - 1, targetIndex));
    const targetX = gsap.utils.clamp(minX, maxX, Math.round(snapPoints[clampedIndex]));
    gsap.to(listEl, {
      x: targetX,
      duration: 0.5,
      ease: "power3.out",
      onUpdate: () => updateArrowDisabled(wrapState)
    });
  };

  const attachArrowHandlers = (wrap, wrapState) => {
    if (!hasArrows) return;
    const arrowsWrap = document.querySelector(options.arrows.wrap);
    if (!arrowsWrap) return;

    const arrowItems = arrowsWrap.querySelectorAll(options.arrows.item);
    const prevBtn = arrowItems[0] || null;
    const nextBtn = arrowItems[1] || null;

    wrapState.prevBtn = prevBtn;
    wrapState.nextBtn = nextBtn;
    wrapState.arrowsWrap = arrowsWrap;

    const onPrev = () => {
      const { listEl, snapPoints } = wrapState;
      if (!listEl || !snapPoints?.length) return;
      const x = Number(gsap.getProperty(listEl, "x")) || 0;
      const idx = getNearestIndex(snapPoints, x);
      goToIndex(wrapState, idx - 1);
    };

    const onNext = () => {
      const { listEl, snapPoints } = wrapState;
      if (!listEl || !snapPoints?.length) return;
      const x = Number(gsap.getProperty(listEl, "x")) || 0;
      const idx = getNearestIndex(snapPoints, x);
      goToIndex(wrapState, idx + 1);
    };

    prevBtn && prevBtn.removeEventListener("click", prevBtn._dragClick);
    nextBtn && nextBtn.removeEventListener("click", nextBtn._dragClick);

    if (prevBtn) {
      prevBtn._dragClick = onPrev;
      prevBtn.addEventListener("click", onPrev);
    }
    if (nextBtn) {
      nextBtn._dragClick = onNext;
      nextBtn.addEventListener("click", onNext);
    }
  };

  const initializeDraggable = (wrap) => {
    const listEl = wrap.querySelector(listClass);
    const items = wrap.querySelectorAll(itemClass);
    if (!listEl || !items.length) return;

    let wrapState = stateMap.get(wrap) || {};
    wrapState.listEl = listEl;
    wrapState.items = items;

    const updateBoundsProcess = () => {
      const currentX = gsap.getProperty(listEl, "x") || 0;
      gsap.set(listEl, { x: 0 }); // measure cleanly

      const wrapRect = wrap.getBoundingClientRect();
      const cs = getComputedStyle(wrap);
      const padL = parseFloat(cs.paddingLeft)  || 0;
      const padR = parseFloat(cs.paddingRight) || 0;

      const listScrollW = listEl.scrollWidth;
      const innerW = wrapRect.width - padL - padR;      


      // ✅ If content fits: kill draggable, reset, disable arrows + hide wrap
      if (disableIfFits && listScrollW <= innerW) {
        Draggable.get(listEl)?.kill();
        gsap.set(listEl, { x: 0 });
        wrapState.minX = 0;
        wrapState.maxX = 0;
        wrapState.snapPoints = [];
        attachArrowHandlers(wrap, wrapState);
        updateArrowDisabled(wrapState);
        return;
      }

      // item rects at x=0
      const itemRects = Array.from(items).map(el => el.getBoundingClientRect());

      // SNAP POINTS: align each item's LEFT to the wrap's inner-left
      const snapPoints = itemRects.map(r => (wrapRect.left + padL) - r.left);

      // EXTREMES
      const rightmostRect = itemRects.reduce((acc, r) => (r.right > acc.right ? r : acc), itemRects[0]);
      const leftmostRect  = itemRects.reduce((acc, r) => (r.left  < acc.left  ? r : acc), itemRects[0]);

      const widthMin      = Math.min(0, innerW - listScrollW);
      const rightAlignMin = (wrapRect.right - padR) - rightmostRect.right;
      const leftAlignMax  = (wrapRect.left + padL) - leftmostRect.left;

      const minX = Math.max(widthMin, rightAlignMin);
      const maxX = leftAlignMax;

            // ... inside updateBoundsProcess, after you've built snapPoints and minX/maxX

      wrapState.minX = minX;
      wrapState.maxX = maxX;
      wrapState.snapPoints = snapPoints;

      // ✅ expose the state on the list element so external code can use it
      listEl._dragState = wrapState;
      // console.log({ listScrollW, innerW, fits: listScrollW <= innerW });

      Draggable.get(listEl)?.kill();
      Draggable.create(listEl, {
        type: "x",
        edgeResistance: 0.85,
        bounds: { minX, maxX },
        inertia: true,
        snap: {
          x: (value) => {
            let closest = snapPoints[0];
            for (let i = 1; i < snapPoints.length; i++) {
              const p = snapPoints[i];
              if (Math.abs(value - p) < Math.abs(value - closest)) closest = p;
            }
            return gsap.utils.clamp(minX, maxX, Math.round(closest));
          }
        },
        onDrag: () => updateArrowDisabled(wrapState),
        onThrowUpdate: () => updateArrowDisabled(wrapState),
        onThrowComplete: () => updateArrowDisabled(wrapState)
      });

      gsap.set(listEl, { x: gsap.utils.clamp(minX, maxX, Number(currentX) || 0) });

      wrapState.minX = minX;
      wrapState.maxX = maxX;
      wrapState.snapPoints = snapPoints;

      attachArrowHandlers(wrap, wrapState);
      updateArrowDisabled(wrapState);
    };

    wrapState.updateBoundsProcess = updateBoundsProcess;
    stateMap.set(wrap, wrapState);

    updateBoundsProcess();

    const onResize = () => updateBoundsProcess();
    if (wrap._draggableResizeHandler) {
      window.removeEventListener('resize', wrap._draggableResizeHandler);
    }
    wrap._draggableResizeHandler = onResize;
    window.addEventListener('resize', onResize);
  };

  const destroyDraggable = (wrap) => {
    const listEl = wrap.querySelector(listClass);
    Draggable.get(listEl)?.kill();
    if (listEl) gsap.set(listEl, { x: 0 });

    if (!hasArrows) return;
    const wrapState = stateMap.get(wrap);
    if (wrapState?.prevBtn) {
      wrapState.prevBtn.removeEventListener("click", wrapState.prevBtn._dragClick);
    }
    if (wrapState?.nextBtn) {
      wrapState.nextBtn.removeEventListener("click", wrapState.nextBtn._dragClick);
    }
    if (wrapState?.arrowsWrap) {
      wrapState.arrowsWrap.style.display = "none"; // hide arrows when destroyed
    }
  };

  const handleScreenResize = () => {
    const ww = window.innerWidth;
    wraps.forEach((wrap) => {
      if (ww >= minBreakpoint && ww <= maxBreakpoint) {
        initializeDraggable(wrap);
      } else {
        destroyDraggable(wrap);
      }
    });
  };

  handleScreenResize();
  window.addEventListener('resize', handleScreenResize);
};



///////////////////////////////
/// TOGGLE ABSOLUTE BOTTOM
///////////////////////////////


//  * Toggle `.u-absolute-bottom` on an item
//  * when its bottom edge reaches the bottom of its container.
//  *
//  * @param {Element|string} item - The element (or selector) to watch
//  * @param {Element|string} container - The container element (or selector)
 
function toggleAbsoluteBottom(item, container) {
  const el = typeof item === "string" ? document.querySelector(item) : item;
  const parent = typeof container === "string" ? document.querySelector(container) : container;

  if (!el || !parent) return;

  ScrollTrigger.create({
    trigger: el,
    start: "bottom bottom",   // when the item's bottom reaches viewport bottom
    end: "bottom bottom",
    trigger: parent,          // set container as the context
    onEnter: () => el.classList.add("u-absolute-bottom"),
    onLeaveBack: () => el.classList.remove("u-absolute-bottom"),
    // markers: true // set true for debugging
  });
}

toggleAbsoluteBottom(".fixed_cta_list_wrap", ".page_main");

toggleAbsoluteBottom(".show_allergen_wrap", ".page_main");

toggleAbsoluteBottom(".main_btn_fixed_wrap", ".page_main");

toggleAbsoluteBottom(".contact_mobile_nav_wrap", ".page_main");





///////////////////////////////
/// UNIVERSAL MODAL
//////////////////////////////

(function () {
  if (!window.gsap) {
    console.warn("[Modal] GSAP not found. Load GSAP before this script.");
    return;
  }

  const STORAGE_PREFIX = "modalShown:";

  document.addEventListener("DOMContentLoaded", () => {
    const modals = document.querySelectorAll('.modal_wrap[data-modal-ref]');

    modals.forEach((modal) => {
      const ref        = modal.getAttribute("data-modal-ref") || "";
      const delayAttr  = modal.getAttribute("data-animation-delay");
      const delayMS    = Number.isFinite(+delayAttr) ? parseInt(delayAttr, 10) : 0;
      const activate   = (modal.getAttribute("data-activate") || "").toLowerCase() === "true";
      const storageKey = STORAGE_PREFIX + ref;

      if (!activate) return;
      if (localStorage.getItem(storageKey)) return;

      const bg       = modal.querySelector(".modal_bg");
      const layout   = modal.querySelector(".modal_layout");
      const closeBtn = modal.querySelector(".button_close_wrap");

      if (!bg || !layout) {
        console.warn(`[Modal "${ref}"] Missing .modal_bg or .modal_layout inside .modal_wrap.`);
        return;
      }

      // Build GSAP timeline
      const tl = gsap.timeline({
        paused: true,
        onStart: () => {
          // Lock scrolling when modal starts opening                  
          lockScroll();
          console.log("lenis stop");
        },
        onReverseComplete: () => {
          // Unlock scrolling when modal fully closed
          unlockScroll();
          gsap.set(modal, { display: "none" });
        }
      });

      // Opening animation
      tl.set(modal, { display: "flex" }, 0)
        .from(bg,     { opacity: 0 }, 0)
        .from(layout, { y: 40, clipPath: "inset(100% 0 0 0)" }, 0);

      // Open after delay
      const openTimer = setTimeout(() => {
        tl.play(0);
        try { localStorage.setItem(storageKey, "1"); } catch (e) {}
      }, Math.max(0, delayMS));

      // Close handlers
      if (closeBtn) {
        closeBtn.addEventListener("click", (e) => {
          e.preventDefault();
          if (tl.isActive()) tl.progress(1);
          tl.reverse();
        });
      }

      modal.addEventListener("click", (e) => {
        const clickedInsideLayout = layout.contains(e.target);
        if (!clickedInsideLayout) {
          if (tl.isActive()) tl.progress(1);
          tl.reverse();
        }
      });

      const observer = new MutationObserver(() => {
        if (!document.body.contains(modal)) {
          clearTimeout(openTimer);
          observer.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    });
  });
})();


///////////////////////////////
/// RESTAURANT BADGE OPENED OR CLOSED
//////////////////////////////

(function() {

  // --- EARLY EXIT: if no card exists, do NOTHING ---
  if (!document.querySelector(".restaurant_card_wrap")) {
    return; // 🔥 Prevents all listeners, parsing, setInterval, etc.
  }

  // --- utils ---
  function parseTimeToMinutes(str) {
    const parts = str.split(":");
    const hh = parseInt(parts[0], 10);
    const mm = parts[1] ? parseInt(parts[1], 10) : 0;
    return (hh * 60) + mm;
  }

  function minutesToFrenchHHhMM(total) {
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    return hh + "h" + mm.toString().padStart(2, "0");
  }

  function parseHoursStringToRanges(hoursString) {
    if (!hoursString || hoursString.toLowerCase().includes("fermé")) return [];
    return hoursString.split(" / ").map(rangeStr => {
      const parts = rangeStr.split("–");
      if (parts.length !== 2) return null;
      return {
        start: parseTimeToMinutes(parts[0].trim()),
        end:   parseTimeToMinutes(parts[1].trim())
      };
    }).filter(Boolean);
  }

  function getTodayAttrName(dayIndex) {
    switch(dayIndex) {
      case 0: return "data-hours-sunday";
      case 1: return "data-hours-monday";
      case 2: return "data-hours-tuesday";
      case 3: return "data-hours-wednesday";
      case 4: return "data-hours-thursday";
      case 5: return "data-hours-friday";
      case 6: return "data-hours-saturday";
    }
  }

  function getAttrNameByIndex(dayIndex) {
    return getTodayAttrName(dayIndex);
  }

  function isOpenNowAndNextOpening(rangesToday, nowMins, rangesTomorrow) {
    for (const r of rangesToday) {
      if (nowMins >= r.start && nowMins <= r.end) {
        return { openNow: true, nextOpenMins: null };
      }
    }

    let candidate = null;
    for (const r of rangesToday) {
      if (r.start > nowMins) {
        if (candidate === null || r.start < candidate) {
          candidate = r.start;
        }
      }
    }

    if (candidate === null && rangesTomorrow?.length) {
      candidate = rangesTomorrow[0].start;
    }

    return { openNow: false, nextOpenMins: candidate };
  }

  function updateBadgesForCard(cardEl) {
    const now = new Date();
    const todayIndex = now.getDay();
    const nowMins = now.getHours() * 60 + now.getMinutes();

    const todayAttr = getTodayAttrName(todayIndex);
    const hoursTodayStr = cardEl.getAttribute(todayAttr);

    const tomorrowIndex = (todayIndex + 1) % 7;
    const tomorrowAttr = getAttrNameByIndex(tomorrowIndex);
    const hoursTomorrowStr = cardEl.getAttribute(tomorrowAttr);

    const rangesToday = parseHoursStringToRanges(hoursTodayStr);
    const rangesTomorrow = parseHoursStringToRanges(hoursTomorrowStr);

    const statusInfo = isOpenNowAndNextOpening(rangesToday, nowMins, rangesTomorrow);

    const container = cardEl.closest(".restaurant_card_wrap");
    if (!container) return;

    const openBadge   = container.querySelector('[badge-status="opened"]');
    const closedBadge = container.querySelector('[badge-status="closed"]');
    if (!openBadge || !closedBadge) return;

    if (statusInfo.openNow) {
      openBadge.classList.remove("u-display-none");
      closedBadge.classList.add("u-display-none");
    } else {
      openBadge.classList.add("u-display-none");
      closedBadge.classList.remove("u-display-none");

      const nextTimeEl = closedBadge.querySelector('[data-hours-to-replace]');
      if (nextTimeEl) {
        nextTimeEl.textContent = statusInfo.nextOpenMins != null
          ? minutesToFrenchHHhMM(statusInfo.nextOpenMins)
          : "--h--";
      }
    }
  }

  function run() {
    document.querySelectorAll(".restaurant_card_wrap").forEach(updateBadgesForCard);
  }

  // Run once DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }

  // Refresh every 5 minutes
  setInterval(run, 5 * 60 * 1000);

})();

///////////////////////////////
/// LANG SWITCH
//////////////////////////////

document.addEventListener("DOMContentLoaded", function () {
  // doit lister toutes les langues Weglot, sinon stripLang ne retire pas le
  // préfixe et le sélecteur fabrique des URLs du genre /en/it/privatisation
  const SECONDARY_LANGS = ["en", "de", "nl", "it"];

  // Retire un éventuel préfixe de langue → chemin FR de base
  function stripLang(path) {
    for (const l of SECONDARY_LANGS) {
      if (path === "/" + l) return "/";
      if (path.startsWith("/" + l + "/")) return path.slice(l.length + 1) || "/";
    }
    return path;
  }

  function getUrl(loc, lang) {
    let path = loc.pathname || "/";
    if (!path.startsWith("/")) path = "/" + path;

    const base = stripLang(path);
    const newPath =
      lang === "fr"
        ? base
        : base === "/"
        ? "/" + lang + "/"
        : "/" + lang + base;

    return loc.origin + newPath + loc.search + loc.hash;
  }

  /* Sur un article de blog, la règle « préfixe + même chemin » est fausse : chaque
     traduction a son propre slug. Le worker expose le groupe de traduction de
     l'article ; on s'en sert pour recalculer les cibles. Une langue absente du
     groupe renvoie vers le listing du blog dans cette langue, ce qui vaut mieux
     qu'un lien qui revient sur la même page. Tout échec laisse le comportement
     générique en place. */
  const articleBlog = location.pathname.match(
    /^(?:\/(?:en|nl|de|it))?\/blog\/([^/]+)\/?$/
  );

  function cibleBlog(groupe, lang) {
    const slug = groupe[lang];
    const prefixe = lang === "fr" ? "" : "/" + lang;
    return location.origin + prefixe + "/blog" + (slug ? "/" + slug : "");
  }

  if (articleBlog) {
    fetch("/__blog-group?slug=" + encodeURIComponent(articleBlog[1]), {
      headers: { accept: "application/json" },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((groupe) => {
        // Un seul membre : aucune traduction n'existe, on laisse le comportement
        // générique, qui garde l'utilisateur sur l'article plutôt que de le
        // renvoyer sur le listing.
        if (!groupe || typeof groupe !== "object" || Object.keys(groupe).length < 2) return;
        document.querySelectorAll("[data-lang-switch]").forEach(function (el) {
          const lang = el.getAttribute("data-lang-switch");
          el.setAttribute("data-lang-href", cibleBlog(groupe, lang));
        });
      })
      .catch(() => {});
  }

  document.querySelectorAll("[data-lang-switch]").forEach(function (el) {
    el.addEventListener("click", function (e) {
      e.preventDefault();
      // La cible calculée depuis le groupe prime quand elle existe.
      const calculee = el.getAttribute("data-lang-href");
      window.location.href =
        calculee || getUrl(window.location, el.getAttribute("data-lang-switch"));
    });
  });
});


///////////////////////////////
/// ACCORDION ITEM
//////////////////////////////

if (!window.__accordionGlobalInitialized) {
  window.__accordionGlobalInitialized = true;

  document.addEventListener("DOMContentLoaded", function () {
    const globalCloseFns = [];
    let globalLastOpenId = null;

    document.querySelectorAll(".accordion_wrap").forEach((component, wrapIndex) => {
      if (component.dataset.scriptInitialized) return;
      component.dataset.scriptInitialized = "true";

      const closePrevious = component.getAttribute("data-close-previous") !== "false";
      const closeOnSecondClick = component.getAttribute("data-close-on-second-click") !== "false";
      const openOnHover = component.getAttribute("data-open-on-hover") === "true";
      const openByDefault =
        component.getAttribute("data-open-by-default") !== null &&
        !isNaN(+component.getAttribute("data-open-by-default"))
          ? +component.getAttribute("data-open-by-default")
          : false;

      const list = component.querySelector(".accordion_list") || component;
      let localPrevIndex = null;
      const localCloseFns = [];

      function removeCMSList(slot) {
        const dynList = Array.from(slot.children).find((child) =>
          child.classList.contains("w-dyn-list")
        );
        if (!dynList) return;
        const nestedItems = dynList?.firstElementChild?.children;
        if (!nestedItems) return;
        const staticWrapper = [...slot.children];
        [...nestedItems].forEach((el) => {
          if (el.firstElementChild) slot.appendChild(el.firstElementChild);
        });
        staticWrapper.forEach((el) => el.remove());
      }
      if (list) removeCMSList(list);

      list.querySelectorAll(".accordion_component").forEach((card, cardIndex) => {
        const button = card.querySelector(".accordion_toggle_button");
        const content = card.querySelector(".accordion_content_wrap");
        const icon = card.querySelector(".accordion_toggle_icon");
        if (!button || !content || !icon) return;

        // Global ID for this specific accordion item
        const globalId = globalCloseFns.length;
        card.dataset.accordionId = globalId;

        // ARIA + initial state
        button.setAttribute("aria-expanded", "false");
        button.id = `accordion_button_${wrapIndex}_${cardIndex}`;
        content.id = `accordion_content_${wrapIndex}_${cardIndex}`;
        button.setAttribute("aria-controls", content.id);
        content.setAttribute("aria-labelledby", button.id);
        content.style.display = "none";

        const refresh = () => {
          if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
        };

        const tl = gsap.timeline({
          paused: true,
          defaults: { duration: 0.3, ease: "power1.inOut" },
          onComplete: refresh,
          onReverseComplete: refresh,
        });

        tl.set(content, { display: "block" });
        tl.fromTo(content, { height: 0 }, { height: "auto" });
        tl.fromTo(icon, { rotate: 0 }, { rotate: -180 }, "<");

        const closeAccordion = () => {
          if (!card.classList.contains("is-opened")) return;
          card.classList.remove("is-opened");
          button.setAttribute("aria-expanded", "false");
          tl.reverse();
        };

        // Register locally + globally
        localCloseFns[cardIndex] = closeAccordion;
        globalCloseFns[globalId] = closeAccordion;

        const openAccordion = (instant = false) => {
          // Close previous in same wrapper
          if (closePrevious && localPrevIndex !== null && localPrevIndex !== cardIndex) {
            localCloseFns[localPrevIndex]?.();
          }
          localPrevIndex = cardIndex;

          // Close all others globally
          if (closePrevious) {
            globalCloseFns.forEach((fn, id) => {
              if (id !== globalId && typeof fn === "function") fn();
            });
            globalLastOpenId = globalId;
          }

          card.classList.add("is-opened");
          button.setAttribute("aria-expanded", "true");
          if (instant) {
            tl.progress(1);
          } else {
            tl.play();
          }
        };

        if (openByDefault === cardIndex + 1) {
          openAccordion(true);
        }

        // 🔥 MAIN CHANGE: click listener on the whole .accordion_component
        card.addEventListener("click", (e) => {
          // Don't toggle when clicking inside the content area (so links, buttons, etc. still work normally)
          if (content.contains(e.target)) return;

          const isOpen = card.classList.contains("is-opened");

          if (isOpen && closeOnSecondClick) {
            closeAccordion();
            if (globalLastOpenId === globalId) globalLastOpenId = null;
          } else if (!isOpen) {
            openAccordion(false);
          }
          // If it's open and closeOnSecondClick is false, do nothing (stays open).
        });

        // Optional: keep hover-to-open if you use it
        if (openOnHover) {
          card.addEventListener("mouseenter", () => {
            if (!card.classList.contains("is-opened")) {
              openAccordion(false);
            }
          });
        }
      });
    });
  });
}


///////////////////////////////
/// LIGHTBOX GALERIE
//////////////////////////////

/* [data-lightbox] sur un conteneur d'images : chaque image ouvre la pop-up
   plein écran de la réservation (window.EphemeraOverlay), avec la légende posée
   sur l'image et la bande de miniatures en bas. Flèches, clavier et swipe.
   Les flèches sont celles des composants SVG / arrow_left et arrow_right. */

document.addEventListener("DOMContentLoaded", () => {
  const galleries = document.querySelectorAll("[data-lightbox]");
  if (!galleries.length || !window.EphemeraOverlay) return;

  const overlay = window.EphemeraOverlay;

  const ARROW_LEFT = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 538 443" fill="none" aria-hidden="true" class="u-svg"><path d="M12.6973 252.451L189.807 429.5C206.323 446.872 233.761 447.571 251.085 431.06C268.462 414.549 269.162 387.12 252.645 369.803C252.161 369.265 251.623 368.781 251.139 368.243L146.444 263.745L494.637 263.745C518.578 263.745 538 244.33 538 220.397C538 196.464 518.578 177.049 494.637 177.049L147.412 177.049L251.139 73.1968C267.655 55.8253 266.956 28.3967 249.578 11.9395C232.847 -3.97987 206.538 -3.97987 189.807 11.9395L12.6973 188.989C4.51969 197.11 -0.0533074 208.135 0.00049355 219.644C0.000493583 220.021 0.000493612 220.343 0.000493644 220.72C0.000493677 221.096 0.000493706 221.419 0.000493738 221.795C0.000494745 233.305 4.57349 244.33 12.6973 252.451Z" fill="currentColor"></path></svg>';
  const ARROW_RIGHT = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 538 443" fill="none" aria-hidden="true" class="u-svg"><path d="M525.303 190.549L348.193 13.4999C331.677 -3.87161 304.239 -4.57077 286.915 11.9402C269.538 28.4512 268.838 55.8798 285.355 73.1975C285.839 73.7353 286.377 74.2193 286.861 74.7572L391.556 179.255L43.3628 179.255C19.4218 179.255 0 198.67 0 222.603C0 246.536 19.4218 265.951 43.3628 265.951L390.588 265.951L286.861 369.803C270.345 387.175 271.044 414.603 288.422 431.061C305.153 446.98 331.461 446.98 348.193 431.061L525.303 254.011C533.48 245.89 538.053 234.865 537.999 223.356C537.999 222.979 537.999 222.657 537.999 222.28C537.999 221.904 537.999 221.581 537.999 221.205C537.999 209.695 533.426 198.67 525.303 190.549Z" fill="currentColor"></path></svg>';

  const arrow = (side, dir, icon) =>
    '<div class="lightbox_arrow lightbox_arrow_' + side + '">' +
      '<div class="arrow_item_wrap u-flex-horizontal-nowrap u-justify-content-center u-pressed-down u-pointer-on" data-lightbox-dir="' + dir + '">' +
        '<div class="arrow_svg_wrap">' + icon + '</div>' +
      '</div>' +
    '</div>';

  // --- panneau, construit une seule fois dans la coquille de la pop-up -------
  const panel = document.createElement("div");
  panel.className = "lightbox_gallery";
  panel.innerHTML =
    '<div class="lightbox_frame">' +
      '<div class="lightbox_figure">' +
        '<img class="lightbox_img" alt=""/>' +
        '<div class="lightbox_caption u-text-style-small"></div>' +
      '</div>' +
      arrow("prev", -1, ARROW_LEFT) +
      arrow("next", 1, ARROW_RIGHT) +
    '</div>' +
    '<div class="lightbox_thumbs"></div>';
  overlay.layout.appendChild(panel);

  const figure  = panel.querySelector(".lightbox_figure");
  const img     = panel.querySelector(".lightbox_img");
  const caption = panel.querySelector(".lightbox_caption");
  const thumbs  = panel.querySelector(".lightbox_thumbs");
  const frame   = panel.querySelector(".lightbox_frame");

  let slides = [];
  let index = 0;

  function buildThumbs() {
    thumbs.innerHTML = "";
    slides.forEach((slide, i) => {
      const thumb = document.createElement("div");
      thumb.className = "lightbox_thumb";
      const thumbImg = document.createElement("img");
      thumbImg.src = slide.src;
      if (slide.srcset) thumbImg.srcset = slide.srcset;
      thumbImg.sizes = "96px";
      thumbImg.alt = "";
      thumbImg.loading = "lazy";
      thumb.appendChild(thumbImg);
      thumb.addEventListener("click", () => go(i - index));
      thumbs.appendChild(thumb);
    });
    thumbs.style.display = slides.length > 1 ? "" : "none";
    frame.classList.toggle("is-single", slides.length < 2);
  }

  // la boîte doit coller exactement à la photo : la légende se pose dessus
  function fitFigure() {
    const ratio = img.naturalWidth / img.naturalHeight;
    const frameWidth = frame.clientWidth;
    const frameHeight = frame.clientHeight;
    if (!ratio || !frameWidth || !frameHeight) return;

    let width = frameWidth;
    let height = frameWidth / ratio;
    if (height > frameHeight) {
      height = frameHeight;
      width = frameHeight * ratio;
    }
    figure.style.width = width + "px";
    figure.style.height = height + "px";
  }

  function render(dir) {
    const slide = slides[index];
    if (!slide) return;

    img.src = slide.src;
    if (slide.srcset) img.srcset = slide.srcset; else img.removeAttribute("srcset");
    img.sizes = "(max-width: 767px) 92vw, 80vw";
    img.alt = slide.caption || "";
    if (img.complete) fitFigure();
    caption.textContent = slide.caption || "";

    Array.from(thumbs.children).forEach((thumb, i) => {
      thumb.classList.toggle("is-active", i === index);
      if (i === index) thumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    });

    if (dir) gsap.fromTo(figure, { x: dir * 48, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.35, ease: "power2.out" });
  }

  function go(step) {
    if (!step || slides.length < 2) return;
    index = (index + step + slides.length) % slides.length;
    render(step > 0 ? 1 : -1);
  }

  // le cadre n'a sa taille qu'une fois la pop-up affichée : on remesure
  // à l'ouverture, au redimensionnement et quand une image arrive
  img.addEventListener("load", fitFigure);
  if (window.ResizeObserver) {
    new ResizeObserver(fitFigure).observe(frame);
  } else {
    window.addEventListener("resize", fitFigure);
  }

  // --- déclencheurs ---------------------------------------------------------
  galleries.forEach((gallery) => {
    const images = Array.from(gallery.querySelectorAll("img"));
    if (!images.length) return;
    gallery.classList.add("is-lightbox-ready");

    images.forEach((el, i) => {
      el.addEventListener("click", () => {
        slides = images.map((source) => ({
          src: source.currentSrc || source.src,
          srcset: source.getAttribute("srcset"),
          caption: source.getAttribute("alt")
        }));
        index = i;
        buildThumbs();
        render(0);
        overlay.openPanel();
      });
    });
  });

  // --- navigation -----------------------------------------------------------
  panel.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lightbox-dir]");
    if (btn) go(parseInt(btn.getAttribute("data-lightbox-dir"), 10));
  });

  document.addEventListener("keydown", (e) => {
    if (!overlay.isOpen() || !overlay.wrap.classList.contains("is-gallery")) return;
    if (e.key === "ArrowLeft")  { e.preventDefault(); go(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
  });

  let touchStartX = null;
  figure.addEventListener("touchstart", (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  figure.addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 40) go(delta < 0 ? 1 : -1);
    touchStartX = null;
  }, { passive: true });
});

///////////////////////////////
/// RECHERCHE BLOG
//////////////////////////////

/* Filtre les articles sans recharger la page.

   La liste Webflow est paginée : seuls 24 des 154 articles publiés sont dans le
   DOM. Chercher dans le DOM revient donc à ignorer 85 % du blog. On interroge
   un index JSON servi par le worker, reconstruit à chaque publication, qui
   couvre tous les articles de la langue courante.

   Tant que cette route n'existe pas — ou si elle échoue — on retombe sur le
   comportement d'origine : filtrage des seules cartes présentes. Dégradé, mais
   jamais cassé, et le jour du déploiement rien ne change pour le visiteur.

   Les résultats sont rendus en clonant une carte existante et en remplaçant ses
   champs. Aucun HTML n'est construit en chaîne : la structure reste celle du
   Designer, et le style suit automatiquement.

   Le résumé sous le champ (« 12 résultats pour "paris" ») est assemblé à partir
   d'éléments qui vivent dans le HTML : aucune phrase n'est écrite ici, sinon
   elle échapperait à la traduction. Le JS ne pose que le nombre, le terme et
   l'état (aucun / singulier / pluriel), le reste est du contenu Webflow.

   Le site est traduit par Weglot (fr, en, nl, de, it). Ce que le visiteur tape ne doit
   évidemment pas être traduit : on marque le terme et le compteur avec la classe
   d'exclusion configurée côté Weglot. */

document.addEventListener("DOMContentLoaded", () => {
  const wrap = document.querySelector(".blog_search_wrap");
  const list = document.querySelector(".blog_article_collection_list");
  if (!wrap || !list) return;

  const input = wrap.querySelector("input");
  const summary = wrap.querySelector(".blog_search_summary");
  const count = wrap.querySelector(".blog_search_count");
  const term = wrap.querySelector(".blog_search_term");
  const clear = wrap.querySelector(".blog_search_clear");
  if (!input) return;

  // les cartes rendues par Webflow pour la page courante
  const natifs = Array.from(list.children);
  if (!natifs.length) return;

  const pagination = document.querySelector(".blog_pagination");
  const modele = natifs[0].cloneNode(true);

  const normalise = (value) =>
    (value || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  const haystack = (item) =>
    normalise(
      [".blog_card_heading_wrap", ".blog_card_desc_wrap"]
        .map((selector) => item.querySelector(selector))
        .filter(Boolean)
        .map((el) => el.textContent)
        .join(" ")
    );

  /* Index complet du blog, chargé en tâche de fond. Chaque entrée porte :
     t = titre, d = résumé, u = url, i = image, a = texte alternatif,
     j = date déjà formatée par le worker (le client ne fait aucun calcul de date).
     Le texte cherché est normalisé une fois à la réception, pas à chaque frappe. */
  let index = null;
  const prepare = (entree) => ({ ...entree, cherche: normalise(entree.t + " " + entree.d) });
  const langue = (location.pathname.match(/^\/(en|nl|de|it)\//) || [])[1] || "fr";

  fetch("/__blog-index?locale=" + langue, { headers: { accept: "application/json" } })
    .then((reponse) => (reponse.ok ? reponse.json() : null))
    .then((donnees) => {
      if (!Array.isArray(donnees) || !donnees.length) return;
      index = donnees.map(prepare);
      if (input.value.trim()) filter(); // l'index est arrivé après une saisie
    })
    .catch(() => {});

  /* Construit une carte de résultat à partir du modèle cloné. */
  function carte(entree) {
    const node = modele.cloneNode(true);
    node.dataset.resultat = "true";

    const img = node.querySelector(".blog_card_image_wrap img");
    if (img) {
      // le srcset du modèle pointe vers une autre image : il doit disparaître
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      if (entree.i) img.src = entree.i;
      img.alt = entree.a || "";
    }

    const titre = node.querySelector(".blog_card_heading_wrap h2");
    if (titre) titre.textContent = entree.t;

    const desc = node.querySelector(".blog_card_desc_wrap p");
    if (desc) desc.textContent = entree.d;

    // la date du modèle n'est pas celle du résultat : on la remplace ou on la vide
    const date = node.querySelector(".blog_card_text_bottom p");
    if (date) date.textContent = entree.j || "";

    node.querySelectorAll(".clickable_wrap a").forEach((lien) => {
      lien.href = entree.u;
    });
    node.querySelectorAll(".clickable_text").forEach((el) => {
      el.textContent = entree.t;
    });

    return node;
  }

  // valeur de repli, écrasée dès que le champ en a une dans le Designer
  if (!input.placeholder) input.placeholder = "Rechercher un article";
  // le nombre de résultats est annoncé aux lecteurs d'écran
  if (summary) summary.setAttribute("role", "status");

  // hors traduction : ce sont des données, pas du texte d'interface.
  // Posé avant toute saisie, donc avant que Weglot ait quoi que ce soit à voir.
  [count, term].forEach((el) => el && el.classList.add("weglot-exclude"));

  // Le champ vit dans un formulaire Webflow. Annuler l'évènement `submit` ne
  // suffit pas : le gestionnaire jQuery de Webflow l'écoute aussi et afficherait
  // son bandeau « Thank you! Your submission has been received! ». On empêche
  // donc la touche Entrée de déclencher l'envoi, aucun `submit` n'est émis.
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") e.preventDefault();
  });

  const form = input.closest("form");
  if (form) form.addEventListener("submit", (e) => e.preventDefault());

  function filter() {
    const query = input.value.trim();
    const terms = normalise(query).split(/\s+/).filter(Boolean);
    let shown = 0;

    // les résultats du tour précédent, s'il y en avait
    list.querySelectorAll("[data-resultat]").forEach((el) => el.remove());

    if (index && terms.length) {
      // recherche sur tout le blog : la liste paginée laisse place aux résultats
      natifs.forEach((item) => {
        item.style.display = "none";
      });
      if (pagination) pagination.style.display = "none";

      const trouves = index.filter((entree) =>
        terms.every((mot) => entree.cherche.includes(mot))
      );
      trouves.forEach((entree) => list.appendChild(carte(entree)));
      shown = trouves.length;
    } else {
      // pas de requête, ou index indisponible : on filtre ce qui est là
      natifs.forEach((item) => {
        const text = terms.length ? haystack(item) : "";
        const match = !terms.length || terms.every((word) => text.includes(word));
        item.style.display = match ? "" : "none";
        if (match) shown += 1;
      });
      if (pagination) pagination.style.display = terms.length ? "none" : "";
    }

    wrap.classList.toggle("has-query", terms.length > 0);
    wrap.setAttribute("data-results", shown === 0 ? "none" : shown === 1 ? "one" : "many");
    if (count) count.textContent = shown;
    if (term) term.textContent = "« " + query + " »";
  }

  input.addEventListener("input", filter);

  if (clear) {
    clear.addEventListener("click", (e) => {
      e.preventDefault();
      input.value = "";
      filter();
      input.focus();
    });
  }
});
