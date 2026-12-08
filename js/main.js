/* =========================================================
   YOUR YOUTUBE VIDEOS — edit this list only.
   Paste any YouTube link (normal, youtu.be, or Shorts).
   Add or remove lines; the video section updates itself.
   ========================================================= */
/* MAIN company profile video (big player) */
const PROFILE_VIDEO = {
  url: "https://youtu.be/r8BZ1FaIrzI",
  title: "Blue Hawks Security — Company Profile"
};

/* EXTRA videos (small cards under the main video). Leave empty [] if none. */
const VIDEOS = [
  // { url: "https://www.youtube.com/watch?v=VIDEO_ID", title: "Event security deployment" },
];

/* WhatsApp number that receives the quote form (country code, no + or spaces) */
const WHATSAPP_NUMBER = "923253566677";

/* =========================================================
   GOOGLE FORM CONNECTION (quote form → your Google Form / Sheet)
   1. Make a Google Form with 5 "Short answer" questions:
      Name, Phone, Service, Location, Details
   2. In the form: ⋮ menu → "Get pre-filled link"
      Type exactly:  NAME  PHONE  SERVICE  LOCATION  DETAILS
      into the 5 questions → "Get link" → "Copy link"
   3. Paste that link between the quotes below and save.
   Leave it empty ("") to use WhatsApp only.
   ========================================================= */
const GOOGLE_FORM_PREFILLED_LINK = "";

/* ---------- Get the video ID from any kind of YouTube link ---------- */
function getYouTubeId(url) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

/* YouTube Error 153 means the embed request had no Referer.
   Set referrerPolicy BEFORE src, or the browser sends the request without one.
   A page opened as a file (file://) can never send a Referer, so open YouTube instead. */
function mountYouTube(frame, id, title, autoplay) {
  if (location.protocol === "file:") {
    window.open("https://www.youtube.com/watch?v=" + id, "_blank", "noopener");
    return;
  }
  const iframe = document.createElement("iframe");
  iframe.title = title;
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  const params = new URLSearchParams({ rel: "0", playsinline: "1", origin: location.origin });
  if (autoplay) params.set("autoplay", "1");
  iframe.src = "https://www.youtube.com/embed/" + id + "?" + params;
  frame.replaceChildren(iframe);
}

/* ---------- Main profile video: thumbnail first, plays with sound on click ---------- */
(function () {
  const box = document.getElementById("profileVideo");
  const id = getYouTubeId(PROFILE_VIDEO.url);
  if (!id) { box.remove(); return; }
  const title = String(PROFILE_VIDEO.title).replace(/"/g, "&quot;");
  box.innerHTML = `
    <div class="video-frame" role="button" tabindex="0" aria-label="Play: ${title}">
      <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${title}">
      <span class="play-btn play-btn-lg"></span>
    </div>`;
  const frame = box.querySelector(".video-frame");
  const play = () => mountYouTube(frame, id, PROFILE_VIDEO.title, true);
  frame.addEventListener("click", play);
  frame.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } });
})();

/* ---------- Build the extra video cards (thumbnail first, player loads on click = fast page) ---------- */
const grid = document.getElementById("videoGrid");
VIDEOS.forEach(v => {
  const id = getYouTubeId(v.url);
  if (!id || id.startsWith("PASTE")) return;           // skip placeholders
  const card = document.createElement("div");
  card.className = "video-card";
  card.innerHTML = `
    <div class="video-frame" role="button" tabindex="0" aria-label="Play: ${v.title}">
      <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${v.title}" loading="lazy">
      <span class="play-btn"></span>
    </div>
    <div class="video-title">${v.title}</div>`;
  const frame = card.querySelector(".video-frame");
  const play = () => {
    mountYouTube(frame, id, v.title, true);
  };
  frame.addEventListener("click", play);
  frame.addEventListener("keydown", e => { if (e.key === "Enter") play(); });
  grid.appendChild(card);
});
if (!grid.children.length) grid.remove();

/* ---------- Mobile menu ---------- */
const nav = document.getElementById("nav");
document.getElementById("menuToggle").addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

/* ---------- Forms → open WhatsApp with the details filled in (no server needed) ---------- */
function formToWhatsApp(formId, number, heading) {
  const form = document.getElementById(formId);
  form.addEventListener("submit", e => {
    e.preventDefault();
    const lines = [heading];
    new FormData(form).forEach((val, key) => {
      if (val) lines.push(`${key.charAt(0).toUpperCase() + key.slice(1)}: ${val}`);
    });
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
  });
}
/* ---------- Quote form: Google Form if connected, otherwise WhatsApp ---------- */
function parseGoogleForm(link) {
  // Turns the pre-filled link into the submit address + the field IDs
  try {
    const u = new URL(link);
    const action = u.origin + u.pathname.replace(/\/viewform$/, "/formResponse");
    const map = {};
    const keys = { NAME: "name", PHONE: "phone", SERVICE: "service", LOCATION: "location", DETAILS: "message" };
    u.searchParams.forEach((val, key) => {
      if (key.startsWith("entry.") && keys[val.trim().toUpperCase()]) map[keys[val.trim().toUpperCase()]] = key;
    });
    return Object.keys(map).length ? { action, map } : null;
  } catch (e) { return null; }
}

const gForm = GOOGLE_FORM_PREFILLED_LINK ? parseGoogleForm(GOOGLE_FORM_PREFILLED_LINK) : null;
const quoteForm = document.getElementById("quoteForm");

if (gForm) {
  quoteForm.querySelector("button[type=submit]").textContent = "Send Request";
  quoteForm.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = quoteForm.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Sending…";
    const data = new FormData(quoteForm);
    const body = new URLSearchParams();
    for (const [field, entry] of Object.entries(gForm.map)) body.append(entry, data.get(field) || "");
    try {
      // Google does not reply to websites, so "no-cors" is normal here
      await fetch(gForm.action, { method: "POST", mode: "no-cors", body });
      quoteForm.innerHTML = `
        <h3>Thank you!</h3>
        <p>Your request has been received. Our team will call you shortly.</p>
        <p>Need help right now?</p>
        <a class="btn btn-gold" href="https://wa.me/${WHATSAPP_NUMBER}" target="_blank" rel="noopener">💬 WhatsApp Us</a>`;
    } catch (err) {
      btn.disabled = false; btn.textContent = "Send Request";
      alert("Sorry, it could not be sent. Please call or WhatsApp us at +92 325 3566677.");
    }
  });
} else {
  formToWhatsApp("quoteForm", WHATSAPP_NUMBER, "*Quote Request — Website*");
}

/* ---------- "Book" buttons pre-select the service in the quote form ---------- */
document.querySelectorAll("[data-service]").forEach(btn => {
  btn.addEventListener("click", () => {
    const sel = document.querySelector("#quoteForm select[name=service]");
    if (sel) sel.value = btn.dataset.service;
  });
});

/* ---------- Gallery lightbox ---------- */
const lb = document.createElement("div");
lb.className = "lightbox";
lb.innerHTML = "<img alt=''>";
document.body.appendChild(lb);
document.querySelectorAll(".gallery img").forEach(img => {
  img.addEventListener("click", () => { lb.querySelector("img").src = img.src; lb.classList.add("open"); });
});
lb.addEventListener("click", () => lb.classList.remove("open"));

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
