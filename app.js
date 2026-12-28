const offers = [
  { title: "Fetch Rewards", cat: "Rewards", desc: "Earn points by submitting eligible receipts.", meta: "Free to join • Eligibility and rewards vary", url: "https://fetch.com/" },
  { title: "Fetch Play", cat: "Rewards", desc: "Earn Fetch points through eligible games and tasks. Check the game deadline before installing.", meta: "Previously played games are excluded", url: "https://fetch.com/fetch-play" },
  { title: "Swagbucks", cat: "Rewards", desc: "Earn points through surveys, shopping and other activities.", meta: "Free to join • Eligibility varies", url: "https://www.swagbucks.com/" },
  { title: "MyPoints", cat: "Rewards", desc: "Earn points through shopping, surveys and online activities.", meta: "Free to join • Requirements vary", url: "https://www.mypoints.com/" },
  { title: "InboxDollars", cat: "Rewards", desc: "Find eligible online activities and rewards.", meta: "Free to join • Eligibility varies", url: "https://www.inboxdollars.com/" },
  { title: "Rakuten Cash Back", cat: "Cashback", desc: "Earn cash back when shopping through participating stores.", meta: "Qualifying purchases required", url: "https://www.rakuten.com/" },
  { title: "Ibotta Cash Back", cat: "Cashback", desc: "Browse cash-back offers and earn rewards on qualifying purchases.", meta: "Qualifying purchases required", url: "https://ibotta.com/" },
  { title: "Upside Cash Back", cat: "Cashback", desc: "Find eligible cash-back offers at participating businesses.", meta: "Purchase required • Offers vary", url: "https://www.upside.com/" },
  { title: "Fetch Receipt Rewards", cat: "Freebies", desc: "Submit eligible receipts and earn rewards.", meta: "Receipt required • Eligibility varies", url: "https://fetch.com/rewards" },
  { title: "Swagbucks Magic Receipts", cat: "Freebies", desc: "Check grocery offers before shopping. Some items must be added to your list before you scan.", meta: "Store and product restrictions apply", url: "https://www.swagbucks.com/grocery-receipts" },
  { title: "Ibotta Receipt Offers", cat: "Freebies", desc: "Browse eligible receipt offers and requirements.", meta: "Qualifying purchase may be required", url: "https://ibotta.com/" },
  { title: "Rakuten Coupons", cat: "Coupons", desc: "Browse participating stores for available coupons and savings.", meta: "Offers and exclusions vary", url: "https://www.rakuten.com/" },
  { title: "Maytag", cat: "Appliances", desc: "View the Maytag MRTX5121TZ top-freezer refrigerator. Compare delivery, installation and haul-away costs.", meta: "Affiliate link • Qualifying purchases may earn FreeFinds a commission", url: "https://click.linksynergy.com/link?id=6E2sSLEB1%2fA&offerid=1810948.537086757102962642234383&type=2&murl=https%3a%2f%2fwww.maytag.com%2fkitchen%2frefrigeration%2frefrigerators%2ftop-freezer%2fp.33-inch-wide-top-freezer-refrigerator-with-garage-mode-21-cu.-ft.mrtx5121tz.html", affiliate: true },
  { title: "Checkout 51", cat: "Cashback", desc: "Browse weekly grocery cash-back offers, buy eligible products, and upload your receipt.", meta: "Qualifying purchases required • Check current payout minimum", url: "https://www.checkout51.com/" },
  { title: "Receipt Hog", cat: "Rewards", desc: "Turn eligible shopping receipts into coins that can be redeemed for rewards.", meta: "Receipt required • Reward options and thresholds vary", url: "https://www.receipthog.com/" },
  { title: "CoinOut", cat: "Rewards", desc: "Earn reward coins from eligible receipts and other activities in the app.", meta: "Free app • Eligibility and redemption rules apply", url: "https://www.coinout.com/" },
  { title: "TopCashback", cat: "Cashback", desc: "Start your online shopping through TopCashback to earn cash back at participating retailers.", meta: "Qualifying purchases required • Cash back is confirmed after retailer approval", url: "https://www.topcashback.com/" },
  { title: "Capital One Shopping", cat: "Coupons", desc: "Find coupon codes, compare prices, and earn Shopping Rewards on eligible purchases.", meta: "Free to use • Rewards apply only to eligible purchases", url: "https://capitaloneshopping.com/" }
];

const cards = document.querySelector("#cards");
const empty = document.querySelector("#empty");
const count = document.querySelector("#count");
const searchBox = document.querySelector("#search");
const resetButton = document.querySelector("#resetFilters");
const sortSelect = document.querySelector("#sortOffers");
const filters = [...document.querySelectorAll(".cat")];
const labels = {Freebies: "Receipt offers", Cashback: "Cash back"};
const key = "freefinds.saved.v1";
const note = document.querySelector("#saveNote");
let saved = new Set();
let previousNames = [];
try {
  const names = JSON.parse(localStorage.getItem(key) || "[]");
  if (Array.isArray(names)) previousNames = names;
  if (Array.isArray(names)) saved = new Set(offers.filter(o => names.includes(o.title)).map(o => o.title));
} catch {
  note.textContent = "Saved offers may only last while this page is open.";
}
const category = new URLSearchParams(location.search).get("category");
let active = filters.some(b => b.dataset.cat === category) ? category : "All";

function updateSavedCount() {
  document.querySelector("#savedCount").textContent = offers.filter(o => saved.has(o.title)).length;
}
function normalize(text) {
  return text.toLowerCase().replace(/cash[ -]?back/g, "cashback");
}

function checksFor(offer) {
  if (offer.cat === "Rewards" || offer.cat === "Freebies") {
    return [
      "Which activities and receipt types qualify?",
      "Are there purchase, account, age or location requirements?",
      "What is the minimum needed to redeem, and do points expire?",
      "Which payout or gift-card options are currently available?"
    ];
  }
  if (offer.cat === "Cashback") {
    return [
      "Does the offer require activation before purchase?",
      "Which stores, products and transaction types are excluded?",
      "When is the reward confirmed, and what can cause it to be declined?",
      "What are the payout minimums and withdrawal options?"
    ];
  }
  if (offer.cat === "Coupons") {
    return [
      "Which products, stores and dates are eligible?",
      "Can the coupon be combined with other discounts?",
      "Does it require a minimum spend or new-customer account?",
      "Compare the final checkout price, including shipping and fees."
    ];
  }
  return [
    "Check the current product price and exact model or item details.",
    "Review delivery, installation, return and warranty terms.",
    "Compare the final price with other retailers before buying.",
    "Check whether the link is an affiliate link; you can also visit the brand directly."
  ];
}

function escapeHTML(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
function render() {
  updateSavedCount();
  filters.forEach(b => {
    const selected = b.dataset.cat === active;
    b.classList.toggle("active", selected);
    b.setAttribute("aria-pressed", String(selected));
  });
  const terms = normalize(searchBox.value.trim()).split(/\s+/);
  const list = offers.filter(offer =>
    (active === "All" || offer.cat === active || (active === "Saved" && saved.has(offer.title))) &&
    terms.every(term => offer.market && term === "us" ? offer.market === "US" : normalize([offer.title, offer.desc, labels[offer.cat] || offer.cat, offer.meta].join(" ")).includes(term))
  );

  if (sortSelect && sortSelect.value === "az") list.sort((a, b) => a.title.localeCompare(b.title));
  if (sortSelect && sortSelect.value === "za") list.sort((a, b) => b.title.localeCompare(a.title));

  cards.innerHTML = list.map(offer => {
    const rel = offer.affiliate ? "noopener noreferrer sponsored" : "noopener noreferrer";
    return `
      <article class="card">
        <div class="card-top"><span class="badge">${labels[offer.cat] || offer.cat}</span>
          <button class="save" data-id="${offers.indexOf(offer)}" aria-label="Save ${escapeHTML(offer.title)}" aria-pressed="${saved.has(offer.title)}">${saved.has(offer.title) ? "★ Saved" : "☆ Save"}</button>
        </div>
        ${offer.affiliate ? '<span class="badge">Affiliate link</span>' : ''}
        <h3>${escapeHTML(offer.title)}</h3>
        <p>${escapeHTML(offer.desc)}</p>
        <div class="meta">${offer.meta}</div>
        <details class="offer-checks">
          <summary>What should I check?</summary>
          <ul>${checksFor(offer).map(item => `<li>${item}</li>`).join("")}</ul>
        </details>
        <a class="go" href="${escapeHTML(offer.url)}" target="_blank" rel="${rel}">${offer.end ? "Shop Famous Footwear" : offer.affiliate ? "View refrigerator at Maytag" : "Visit " + offer.title} <span aria-hidden="true">→</span></a>
      </article>
    `;
  }).join("");

  const noSaved = active === "Saved" && !offers.some(o => saved.has(o.title));
  empty.querySelector("h3").textContent = noSaved ? "No saved offers yet" : "No matching offers";
  empty.querySelector("p").textContent = noSaved ? "Tap ☆ Save on an offer to keep it in this browser." : "Try another search or category.";
  empty.classList.toggle("hidden", list.length !== 0);
  cards.classList.toggle("hidden", list.length === 0);
  count.textContent = `${list.length} offer${list.length === 1 ? "" : "s"}`;
}

cards.addEventListener("click", event => {
  const button = event.target.closest(".save");
  if (!button) return;
  const title = offers[button.dataset.id].title;
  const add = !saved.has(title);
  if (add) saved.add(title);
  else saved.delete(title);
  try {
    localStorage.setItem(key, JSON.stringify([...saved]));
    note.textContent = add ? "Saved in this browser." : "Removed from saved offers.";
  } catch {
    note.textContent = "Browser storage unavailable. Changes last only while this page is open.";
  }
  if (active === "Saved") {
    const index = [...cards.querySelectorAll(".save")].indexOf(button);
    render();
    const remaining = cards.querySelectorAll(".save");
    (remaining[index] || remaining[remaining.length - 1] || resetButton).focus();
  } else {
    button.setAttribute("aria-pressed", String(add));
    button.textContent = add ? "★ Saved" : "☆ Save";
    updateSavedCount();
  }
});

function choose(category) {
  active = category;
  const url = new URL(location.href);
  if (active === "All") url.searchParams.delete("category");
  else url.searchParams.set("category", active);
  history.replaceState(null, "", url);
  render();
}
filters.forEach(button => button.addEventListener("click", () => choose(button.dataset.cat)));
searchBox.addEventListener("input", render);
sortSelect.addEventListener("change", render);
resetButton.addEventListener("click", () => {
  searchBox.value = "";
  sortSelect.value = "recommended";
  choose("All");
  searchBox.focus();
});
render();

const baseCount = offers.length;
function removeExpired() {
  const now = Date.now();
  let changed = false;
  for (let i = offers.length - 1; i >= baseCount; i--) {
    if (offers[i].end <= now) {
      saved.delete(offers[i].title);
      offers.splice(i, 1);
      changed = true;
    }
  }
  if (changed) render();
}
async function refreshCoupons() {
  try {
    // GitHub Actions commits do not automatically trigger a Pages rebuild.
    const response = await fetch("https://raw.githubusercontent.com/natesocool2001-source/Freefinds/main/rakuten.json", {cache:"no-store"});
    if (!response.ok) return;
    const rows = await response.json();
    const deals = [];
    for (const row of rows) {
      const end = Date.parse(row.end);
      if (!(end > Date.now()) || !["US","Canada"].includes(row.market) ||
          !/^https:\/\/click\.(linksynergy\.(com|net)|rakutenadvertising\.com)\//i.test(row.url)) continue;
      const title = "Famous Footwear " + row.market + " • " + row.desc.replaceAll("’S ", "’s ");
      if (previousNames.includes(title)) saved.add(title);
      deals.push({title, market:row.market, cat:"Coupons", desc:"FreeFinds may earn a commission on eligible orders.",
        meta:"Ends " + new Date(end).toLocaleString(), end, url:row.url, affiliate:true});
    }
    previousNames = [];
    offers.splice(baseCount, offers.length - baseCount, ...deals);
    render();
  } catch {
    removeExpired();
  }
}
refreshCoupons();
setInterval(refreshCoupons, 30 * 60 * 1000);
setInterval(removeExpired, 30000);
document.addEventListener("visibilitychange", removeExpired);
