// Small progressive enhancements. Every page reads fine without this file.
// 1. Navigation: a hairline once you scroll; on the home page the small photo
//    appears after the portrait leaves the screen.
// 2. sophIA: a scripted walk-through of one fictional order, step by step.
// 3. Zentro: switch between the App Store screens.
// 4. Mallitalytics: switch the forecast check between ace and bust.
// 5. Project pages: reading progress, the active section, the mobile contents.
// 6. Reveal: elements rise in as they enter the viewport.

document.documentElement.classList.add("js");

// --- 1. Navigation -----------------------------------------------------------
const nav = document.querySelector(".nav");
if (nav) {
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const portrait = document.querySelector(".home .portrait");
  if (portrait && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      nav.classList.toggle("past-hero", !entry.isIntersecting && entry.boundingClientRect.top < 0);
    }).observe(portrait);
  }
}

// --- 2. sophIA order walk-through ------------------------------------------
// Fictional orders only. Each message is a list of text pieces; a piece with a
// tag is what sophIA reads out of it, labeled with the field it fills.
const ORDERS = [
  {
    channel: "Chat message", from: "Studio Norte", time: "9:14", approved: "9:16", number: "0427",
    text: [["Please send "], ["12 sketchbooks", "Item"], [" and "], ["6 boxes of pencils", "Item"], [" to "], ["the studio", "Deliver to"], [" by "], ["Friday", "Due"], ["."]],
    fields: [["Customer", "Studio Norte"], ["Sketchbooks", "12"], ["Pencils", "6 boxes"], ["Deliver to", "The studio"], ["Due", "Friday"]],
  },
  {
    channel: "Email with a PDF", from: "Colegio Lumen", time: "11:02", approved: "11:05", number: "0428", doc: "PO-2291.pdf · 1 page",
    text: [["Attached is "], ["PO 2291", "PO"], [": "], ["40 reams of letter paper", "Item"], [" and "], ["10 packs of blue pens", "Item"], [", to "], ["our warehouse", "Deliver to"], [" "], ["next Tuesday", "Due"], ["."]],
    fields: [["Customer", "Colegio Lumen"], ["PO number", "2291"], ["Letter paper", "40 reams"], ["Blue pens", "10 packs"], ["Deliver to", "Warehouse"], ["Due", "Next Tuesday"]],
  },
  {
    channel: "Chat message, in Spanish", from: "Papelería Brisa", time: "16:40", approved: "16:43", number: "0429",
    text: [["Buenas, ¿nos mandan "], ["20 cajas de marcadores", "Item"], [" y "], ["8 paquetes de cartulina", "Item"], [" para el "], ["lunes", "Due"], ["?"]],
    fields: [["Customer", "Papelería Brisa"], ["Markers", "20 boxes"], ["Poster board", "8 packs"], ["Due", "Monday"]],
  },
];
const STEPS = ["Received", "Read", "Reviewed", "Recorded"];
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function messageHtml(order, marked) {
  const body = order.text.map(([t, tag]) => (tag && marked ? `<mark data-tag="${esc(tag)}">${esc(t)}</mark>` : esc(t))).join("");
  const doc = order.doc ? `<span class="doc">${esc(order.doc)}</span>` : "";
  return `<div class="msg${marked ? " marked" : ""}"><header><span>${esc(order.channel)} · ${esc(order.from)}</span><span>${order.time}</span></header><p>“${body}”</p>${doc}</div>`;
}
function slipHtml(order, title, note, cls = "") {
  const rows = order.fields.map(([k, v], i) => `<span style="--i:${i}">${esc(k)}</span><b style="--i:${i}">${esc(v)}</b>`).join("");
  return `<div class="slip ${cls}"><strong>${title}</strong><span>${note}</span>${rows}</div>`;
}

document.querySelectorAll("[data-demo]").forEach((fig) => {
  const stage = fig.querySelector(".stage");
  if (!stage) return;
  let n = 0;
  let step = 0;
  const steps = document.createElement("ol");
  steps.className = "steps";
  steps.setAttribute("aria-label", "Steps");
  steps.innerHTML = STEPS.map((s, i) => `<li><button type="button" data-step="${i}"><b>0${i + 1}</b>${s}</button></li>`).join("");
  const actions = document.createElement("div");
  actions.className = "demo-actions";
  actions.innerHTML = '<button type="button" class="go"></button><button type="button" class="again">Try another order ↻</button>';
  stage.setAttribute("aria-live", "polite");
  fig.insertBefore(steps, stage);
  fig.appendChild(actions);
  const go = actions.querySelector(".go");
  const again = actions.querySelector(".again");

  const render = () => {
    const o = ORDERS[n];
    let html = "";
    if (step === 0) {
      html = messageHtml(o, false) + '<p class="status">A new order arrives the way customers already send them.</p>';
    } else if (step === 1) {
      html = messageHtml(o, true) + '<p class="status">sophIA marks what the order needs: the items, the quantities, where and when.</p>';
    } else if (step === 2) {
      html = slipHtml(o, "Order for review", "Not saved yet") + '<p class="status">A person checks every line. <b>Nothing reaches the order system until they approve it.</b></p>';
    } else {
      html = slipHtml(o, `Order ${o.number}`, "Recorded", "recorded") + `<p class="status">Approved by a person at ${o.approved}, then saved to the order system.</p>`;
    }
    stage.innerHTML = html;
    steps.querySelectorAll("button").forEach((b, i) => {
      b.classList.toggle("done", i < step);
      if (i === step) b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    go.textContent = ["Read the message →", "Send it for review →", "Approve the order ✓", "Start over"][step];
    again.hidden = step !== 3;
  };
  steps.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-step]");
    if (b) { step = Number(b.dataset.step); render(); }
  });
  go.addEventListener("click", () => { step = (step + 1) % STEPS.length; render(); });
  again.addEventListener("click", () => { n = (n + 1) % ORDERS.length; step = 0; render(); });
  render();
});

// --- 3. Zentro screens -------------------------------------------------------
const SCREENS = [
  ["home", "Your month", "Zentro’s monthly overview: spending so far, the budget and a savings goal"],
  ["categories", "Categories", "Spending by category, with each store underneath"],
  ["goals", "Goals", "Savings goals and how much to set aside each month"],
];
document.querySelectorAll("[data-switch]").forEach((fig) => {
  const img = fig.querySelector("img");
  if (!img) return;
  const base = img.getAttribute("src").replace(/home\.webp$/, "");
  const bar = document.createElement("div");
  bar.className = "switch";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Choose a screen");
  bar.innerHTML = SCREENS.map(([key, label], i) => `<button type="button" aria-pressed="${i === 0}" data-key="${key}">${label}</button>`).join("");
  fig.insertBefore(bar, img.nextSibling);
  SCREENS.forEach(([key]) => { const pre = new Image(); pre.src = base + key + ".webp"; });
  bar.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-key]");
    if (!b || b.getAttribute("aria-pressed") === "true") return;
    bar.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    const [, , alt] = SCREENS.find(([key]) => key === b.dataset.key);
    img.classList.add("swap");
    setTimeout(() => {
      img.src = base + b.dataset.key + ".webp";
      img.alt = alt;
      img.classList.remove("swap");
    }, 180);
  });
});

// --- 4. Mallitalytics forecast check ---------------------------------------
document.querySelectorAll("[data-check]").forEach((box) => {
  const tabs = box.querySelectorAll(".check-tabs button");
  const panels = box.querySelectorAll(".check-panel");
  tabs.forEach((tab, i) => tab.addEventListener("click", () => {
    tabs.forEach((t, j) => t.setAttribute("aria-pressed", String(i === j)));
    panels.forEach((p, j) => { p.hidden = i !== j; });
  }));
});

// --- 5. Project pages --------------------------------------------------------
const bar = document.querySelector(".progress");
const prose = document.querySelector(".prose");
if (bar && prose) {
  let ticking = false;
  const update = () => {
    const rect = prose.getBoundingClientRect();
    const total = rect.height - window.innerHeight * 0.6;
    const done = Math.min(Math.max(-rect.top + window.innerHeight * 0.2, 0), Math.max(total, 1));
    bar.style.transform = `scaleX(${done / Math.max(total, 1)})`;
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
}

const tocLinks = document.querySelectorAll(".toc a");
if (tocLinks.length && "IntersectionObserver" in window) {
  const byId = new Map([...tocLinks].map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        tocLinks.forEach((a) => a.classList.remove("on"));
        byId.get(entry.target.id)?.classList.add("on");
      }
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  document.querySelectorAll(".prose section[id]").forEach((s) => spy.observe(s));
}
document.querySelectorAll(".toc-mobile a").forEach((a) => a.addEventListener("click", () => {
  a.closest("details").open = false;
}));

// --- 6. Reveal ---------------------------------------------------------------
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        seen.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  reveals.forEach((el) => {
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.setProperty("--d", `${Math.min(siblings.indexOf(el), 5) * 80}ms`);
    seen.observe(el);
  });
} else {
  reveals.forEach((el) => el.classList.add("in"));
}
