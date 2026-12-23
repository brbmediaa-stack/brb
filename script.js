/* ---- settings: change these, nothing else ---- */
const PHONE = "919209511360";              // WhatsApp number, country code first, no +
const HOURS = { open: 10, close: 19, days: [1, 2, 3, 4, 5, 6] }; // Pune time. 0 = Sunday
const SOCIAL = {                           // an empty one stays hidden everywhere
  instagram: "https://www.instagram.com/brb.mediaa/",
  linkedin: "https://www.linkedin.com/company/brb-mediaa/",
  youtube: ""                              // paste the channel link here when it exists
};

const $ = (q, el = document) => el.querySelector(q);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];
const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;

$$("[data-wa]").forEach(a => a.href = wa("Hi BRB, I found you through your website. "));
$$("[data-social]").forEach(a => { const url = SOCIAL[a.dataset.social]; a.hidden = !url; if (url) a.href = url; });
$("[data-year]").textContent = new Date().getFullYear();

/* ---- phone menu ---- */
const menu = $("#menu"), menuBtn = $(".menu-btn");
const setMenu = open => { menu.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); menuBtn.textContent = open ? "Close" : "Menu"; };
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => e.target.matches("a") && setMenu(false));
addEventListener("keydown", e => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });

/* ---- the sign: shows whether BRB is in, by Pune time ----
   To test any moment, open the page with ?now=2026-12-22T14:00 */
const sign = $(".sign");
function puneNow() {
  const test = new URLSearchParams(location.search).get("now");
  return test ? new Date(test) : new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
}
const clockText = h => `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
function status() {
  const d = puneNow(), h = d.getHours(), day = d.getDay();
  if (HOURS.days.includes(day) && h >= HOURS.open && h < HOURS.close) return { in: true };
  let add = HOURS.days.includes(day) && h < HOURS.open ? 0 : 1;
  while (!HOURS.days.includes((day + add) % 7)) add++;
  const name = add === 0 ? "" : add === 1 ? "tomorrow " : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][(day + add) % 7] + " ";
  return { in: false, back: `Back ${name}at ${clockText(HOURS.open)}` };
}
function drawSign(side) {
  const s = status();
  side = side || (s.in ? "in" : "out");
  sign.dataset.side = side;
  $("[data-in]").textContent = s.in ? `Till ${clockText(HOURS.close)} today` : "Nice try. " + s.back;
  $("[data-out]").textContent = s.in ? "Just kidding. We’re in" : s.back;
  $(".hand-h").setAttribute("transform", `rotate(${(HOURS.open % 12) * 30} 40 42)`);
  sign.setAttribute("aria-label", (s.in ? `We’re in till ${clockText(HOURS.close)} today, Pune time.` : `Be right back. ${s.back}, Pune time.`) + " Flip the sign");
}
sign.addEventListener("click", () => drawSign(sign.dataset.side === "in" ? "out" : "in"));
drawSign();

/* ---- split the work ---- */
const tasks = $$(".task");
const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1);
function drawSplit() {
  const ours = tasks.filter(t => t.dataset.us === "1"), theirs = tasks.filter(t => t.dataset.us !== "1");
  const we = list(ours.map(t => t.dataset.we)), they = list(theirs.map(t => t.dataset.they));
  const sum = $("[data-sum]"), b = t => Object.assign(document.createElement("b"), { textContent: t });
  if (!ours.length) sum.replaceChildren(b("Your team"), " has it all covered. Say hi anyway.");
  else if (!theirs.length) sum.replaceChildren(b("We"), " take the whole thing, from the plan to the review.");
  else sum.replaceChildren(b("Your team"), ` ${they}. `, b("We"), ` ${we}.`);
  const shoot = ours.some(t => t.dataset.we === "shoot");
  $("[data-note]").textContent = shoot ? "We shoot in and around Pune. Strategy works from anywhere in India." : "Strategy works from anywhere in India.";
  const names = a => a.map(t => t.textContent.trim().toLowerCase()).join(", ") || "nothing yet";
  $("[data-split]").href = wa(`Hi BRB, here’s how we’d split the work.\nOur team: ${names(theirs)}\nBRB: ${names(ours)}\nOur brand is: `);
  tasks.forEach(t => t.setAttribute("aria-checked", t.dataset.us === "1"));
}
tasks.forEach(t => {
  const name = t.textContent;
  t.replaceChildren(Object.assign(document.createElement("span"), { textContent: name }));
  t.setAttribute("aria-label", `${name}: BRB does this`);
  t.addEventListener("click", () => { t.dataset.us = t.dataset.us === "1" ? "0" : "1"; drawSplit(); });
});
drawSplit();
