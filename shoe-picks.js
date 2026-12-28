const picks = document.querySelector("#picks");
let inventory = [];
function drawDeals() {
  const rows = inventory.filter(r => r.market === picks.dataset.market && Date.parse(r.end) > Date.now()
    && /^https:\/\/click\.(linksynergy\.(com|net)|rakutenadvertising\.com)\//i.test(r.url))
    .sort((a,b) => Date.parse(a.end)-Date.parse(b.end)).slice(0,4);
  picks.replaceChildren();
  for (const row of rows) {
    const card = document.createElement("article");
    card.className = "card";
    const title = document.createElement("h3");
    title.textContent = row.desc.replaceAll("’S ","’s ");
    const date = document.createElement("p");
    date.textContent = "Ends " + new Date(row.end).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}) + " local time";
    const link = document.createElement("a");
    link.href = row.url;
    link.className = "shop";
    link.target = "_blank";
    link.rel = "sponsored noopener noreferrer";
    link.textContent = "Shop Famous Footwear " + row.market + " →";
    card.append(title,date,link);
    picks.append(card);
  }
  if (!rows.length) picks.textContent = "No current deals to show here. Check the directory for other savings.";
}
async function refresh() {
  for (const url of ["https://raw.githubusercontent.com/natesocool2001-source/Freefinds/main/rakuten.json","./rakuten.json"]) {
    try {
      const res = await fetch(url,{cache:"no-store",signal:AbortSignal.timeout(7000)});
      if (!res.ok) continue;
      const data = await res.json();
      if (!Array.isArray(data)) continue;
      inventory = data;
      break;
    } catch {}
  }
  drawDeals();
}
refresh();
setInterval(refresh,1800000);
setInterval(()=>{if(inventory.some(r=>Date.parse(r.end)<=Date.now())) {inventory=inventory.filter(r=>Date.parse(r.end)>Date.now()); drawDeals();}},30000);
document.addEventListener("visibilitychange",drawDeals);
