const offers = [
  { title: "Fetch Rewards", cat: "Rewards", desc: "Earn points by submitting eligible receipts.", meta: "Free to join • Eligibility and rewards vary", url: "https://fetch.com/" },
  { title: "Fetch Play", cat: "Rewards", desc: "Earn Fetch points through eligible activities and games.", meta: "Offers and requirements vary", url: "https://fetch.com/rewards" },
  { title: "Swagbucks", cat: "Rewards", desc: "Earn points through surveys, shopping and other activities.", meta: "Free to join • Eligibility varies", url: "https://www.swagbucks.com/" },
  { title: "MyPoints", cat: "Rewards", desc: "Earn points through shopping, surveys and online activities.", meta: "Free to join • Requirements vary", url: "https://www.mypoints.com/" },
  { title: "InboxDollars", cat: "Rewards", desc: "Find eligible online activities and rewards.", meta: "Free to join • Eligibility varies", url: "https://www.inboxdollars.com/" },
  { title: "Rakuten Cash Back", cat: "Cashback", desc: "Earn cash back when shopping through participating stores.", meta: "Qualifying purchases required", url: "https://www.rakuten.com/" },
  { title: "Ibotta Cash Back", cat: "Cashback", desc: "Browse cash-back offers and earn rewards on qualifying purchases.", meta: "Qualifying purchases required", url: "https://ibotta.com/" },
  { title: "Upside Cash Back", cat: "Cashback", desc: "Find eligible cash-back offers at participating businesses.", meta: "Purchase required • Offers vary", url: "https://www.upside.com/" },
  { title: "Fetch Receipt Rewards", cat: "Freebies", desc: "Submit eligible receipts and earn rewards.", meta: "Receipt required • Eligibility varies", url: "https://fetch.com/rewards" },
  { title: "Swagbucks Magic Receipts", cat: "Freebies", desc: "Check eligible receipt offers and requirements.", meta: "Offers and requirements vary", url: "https://www.swagbucks.com/" },
  { title: "Ibotta Receipt Offers", cat: "Freebies", desc: "Browse eligible receipt offers and requirements.", meta: "Qualifying purchase may be required", url: "https://ibotta.com/" },
  { title: "Rakuten Coupons", cat: "Coupons", desc: "Browse participating stores for available coupons and savings.", meta: "Offers and exclusions vary", url: "https://www.rakuten.com/" },
  { title: "Maytag", cat: "Appliances", desc: "Shop Maytag appliances and current offers.", meta: "Affiliate link • Qualifying purchases may earn FreeFinds a commission", url: "https://click.linksynergy.com/link?id=6E2sSLEB1%2fA&offerid=1810948.537086757102962642234383&type=2&murl=https%3a%2f%2fwww.maytag.com%2fkitchen%2frefrigeration%2frefrigerators%2ftop-freezer%2fp.33-inch-wide-top-freezer-refrigerator-with-garage-mode-21-cu.-ft.mrtx5121tz.html", affiliate: true },
  { title: "Checkout 51", cat: "Cashback", desc: "Browse weekly grocery cash-back offers, buy eligible products, and upload your receipt.", meta: "Qualifying purchases required • $20 cash-out threshold", url: "https://www.checkout51.com/" },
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
let active = "All";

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

function render() {
  const q = searchBox ? searchBox.value.trim().toLowerCase() : "";
  const list = offers.filter(offer =>
    (active === "All" || offer.cat === active) &&
    (!q || (offer.title + " " + offer.desc + " " + offer.cat + " " + offer.meta).toLowerCase().includes(q))
  );

  if (sortSelect && sortSelect.value === "az") list.sort((a, b) => a.title.localeCompare(b.title));
  if (sortSelect && sortSelect.value === "za") list.sort((a, b) => b.title.localeCompare(a.title));

  cards.innerHTML = list.map(offer => {
    const rel = offer.affiliate ? "noopener noreferrer sponsored" : "noopener noreferrer";
    return `
      <article class="card">
        <span class="badge">${offer.cat}</span>
        ${offer.affiliate ? '<span class="badge">Affiliate link</span>' : ''}
        <h3>${offer.title}</h3>
        <p>${offer.desc}</p>
        <div class="meta">${offer.meta}</div>
        <details class="offer-checks">
          <summary>What should I check?</summary>
          <ul>${checksFor(offer).map(item => `<li>${item}</li>`).join("")}</ul>
        </details>
        <a class="go" href="${offer.url}" target="_blank" rel="${rel}">Visit official provider <span aria-hidden="true">→</span></a>
      </article>
    `;
  }).join("");

  empty.classList.toggle("hidden", list.length !== 0);
  cards.classList.toggle("hidden", list.length === 0);
  count.textContent = `${list.length} offer${list.length === 1 ? "" : "s"}`;
}

document.querySelectorAll(".cat").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".cat").forEach(item => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    active = button.dataset.cat;
    render();
  });
});

if (searchBox) searchBox.addEventListener("input", render);
if (sortSelect) sortSelect.addEventListener("change", render);
if (resetButton) {
  resetButton.addEventListener("click", () => {
    active = "All";
    if (searchBox) searchBox.value = "";
    document.querySelectorAll(".cat").forEach(button => {
      const selected = button.dataset.cat === "All";
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    render();
  });
}

render();