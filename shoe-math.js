const comparison = document.querySelector("#compare-shoes");
const result = comparison.querySelector("output");
const currency = document.querySelector("#picks").dataset.market === "US" ? "USD" : "CAD";
const dollars = cents => "$" + (cents / 100).toFixed(2);
const fields = [...comparison.querySelectorAll("input")];
const statusMessage = document.querySelector("#share-status");
const prefix = "#compare-shoes=";

function restoreComparison() {
  const custom = location.hash.startsWith(prefix);
  if (!custom && location.hash !== "#compare-shoes") return;
  statusMessage.textContent = "";
  const values = location.hash.slice(prefix.length).split(",");
  const valid = custom && values.length === fields.length && fields.every((field, index) => {
    const value = values[index];
    return /^\d{1,6}(?:\.\d{1,2})?$/.test(value) && Number(value) <= Number(field.max);
  });
  fields.forEach((field, index) => {
    field.value = valid ? values[index] : field.defaultValue;
  });
  if (custom && !valid) statusMessage.textContent = "Invalid comparison link. Showing sample prices.";
  compareShoes();
  comparison.scrollIntoView();
}

function compareShoes() {
  if (fields.some(field => !field.validity.valid)) {
    result.textContent = "Enter two prices and discounts from 0 to 100%.";
    return;
  }
  const [a,b,one,both] = fields.map(field => Math.round(field.valueAsNumber * 100));
  const single = a + b - Math.round(Math.min(a,b) * one / 10000);
  const double = a + b - Math.round((a+b) * both / 10000);
  const winner = single < double ? "Cheaper pair discount" : "Two-pair discount";
  result.textContent = (single === double ? "Same total either way." :
    winner + " wins by " + dollars(Math.abs(single-double)) + ".") +
    "\n" + currency + " totals before tax and shipping\nCheaper pair discount  " + dollars(single) +
    "\nBoth pairs discount  " + dollars(double);
}
function updateComparison() {
  statusMessage.textContent = "";
  if (location.hash.startsWith(prefix)) history.replaceState(null, "", "#compare-shoes");
  compareShoes();
}
comparison.oninput = updateComparison;
comparison.onsubmit = event => event.preventDefault();
comparison.onreset = () => requestAnimationFrame(updateComparison);
window.addEventListener("hashchange", restoreComparison);
compareShoes();
restoreComparison();
document.querySelector("#share-guide").onclick = () => shareLink(false);
document.querySelector("#share-comparison").onclick = () => shareLink(true);

async function shareLink(includeValues) {
  statusMessage.textContent = "";
  if (includeValues && !comparison.reportValidity()) return;
  const suffix = includeValues ? "=" + fields.map(field => field.valueAsNumber.toFixed(2)).join(",") : "";
  const url = document.querySelector('link[rel="canonical"]').href + "#compare-shoes" + suffix;

  try {
    if (navigator.share) await navigator.share({title:"Which shoe discount wins?",url});
    else {
      await navigator.clipboard.writeText(url);
      statusMessage.textContent = includeValues ? "Comparison link copied." : "Calculator link copied.";
    }
  } catch (error) {
    if (error.name !== "AbortError") statusMessage.textContent = url;
  }
};
