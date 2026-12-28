const comparison = document.querySelector("#compare-shoes");
const result = comparison.querySelector("output");
const currency = document.querySelector("#picks").dataset.market === "US" ? "USD" : "CAD";
const dollars = cents => "$" + (cents / 100).toFixed(2);
function compareShoes() {
  const fields = [...comparison.querySelectorAll("input")];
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
comparison.oninput = compareShoes;
comparison.onsubmit = event => event.preventDefault();
comparison.onreset = () => requestAnimationFrame(compareShoes);
compareShoes();
document.querySelector("#share-guide").onclick = async () => {
  const url = document.querySelector('link[rel="canonical"]').href + "#compare-shoes";
  const status = document.querySelector("#share-status");
  try {
    if (navigator.share) await navigator.share({title:"Which shoe discount wins?",url});
    else {
      await navigator.clipboard.writeText(url);
      status.textContent = "Calculator link copied.";
    }
  } catch (error) {
    if (error.name !== "AbortError") status.textContent = url;
  }
};
