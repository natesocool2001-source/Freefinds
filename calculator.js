const form = document.querySelector("#compare");
const answer = document.querySelector("#answer");
const start = answer.textContent;
const usd = new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"});
const money = cents => usd.format(cents / 100);

function calculate() {
  const totals = [...form.querySelectorAll("fieldset")].map(group => {
    const inputs = [...group.querySelectorAll("input")];
    const output = group.querySelector(".subtotal");
    if (inputs.some(input => !input.validity.valid)) {
      output.textContent = inputs[0].validity.valueMissing ? "Enter a price." :
        "Use positive amounts or zero, up to two decimals and a rate up to 100%.";
      return null;
    }
    // Integer cents and hundredths of a percentage point.
    const [price, coupon, extra, rate] = inputs.map(input => Math.round(Number(input.value) * 100));
    if (coupon > price) {
      output.textContent = "Coupon cannot exceed the price.";
      return null;
    }
    const now = price - coupon + extra;
    const reward = Math.round((price - coupon) * rate / 10000);
    output.textContent = "Pay now " + money(now) + "\nPossible reward " + money(reward) +
      "\nAfter reward " + money(now - reward);
    return {now, later: now - reward};
  });
  if (totals.includes(null)) {
    answer.textContent = "Complete both deals to see the difference.";
    return;
  }
  function compare(key) {
    const diff = totals[0][key] - totals[1][key];
    return diff === 0 ? "Both cost the same." :
      "Deal " + (diff < 0 ? "A" : "B") + " costs " + money(Math.abs(diff)) + " less.";
  }
  answer.textContent = "At checkout — " + compare("now") + "\nIf rewards are approved — " + compare("later");
}
form.addEventListener("input", calculate);
form.addEventListener("submit", event => event.preventDefault());
form.addEventListener("reset", () => {
  form.querySelectorAll(".subtotal").forEach(box => box.textContent = "");
  answer.textContent = start;
});
document.querySelector("#example").addEventListener("click", () => {
  form.querySelectorAll("input").forEach(input => input.value = input.placeholder);
  calculate();
});
