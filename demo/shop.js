// every bug in here is on purpose
const $ = (id) => document.getElementById(id);
const coupons = { SLEEPY10: { percent: 10 } };
const prices = { Ember: 28, Fern: 34, Tide: 31, "Gift box": 3 };
const bag = new Map();
let discount = 0;

function add(name, amount) {
  bag.set(name, (bag.get(name) ?? 0) + amount);
  const lines = [...bag].map(([name, n]) => {
    const li = document.createElement("li");
    li.append(n > 1 ? `${name} × ${n}` : name, Object.assign(document.createElement("span"), { textContent: `$${prices[name] * n}` }));
    return li;
  });
  $("lines").replaceChildren(...lines);
  total();
}
function total() {
  let sum = 0, count = 0;
  for (const [name, n] of bag) { sum += prices[name] * n; count += n; }
  $("count").textContent = count;
  $("total").textContent = `$${(sum * (1 - discount / 100)).toFixed(2)}`;
}

for (const button of document.querySelectorAll("[data-add]")) button.onclick = () => add(button.dataset.add, 1);
$("wrap").onclick = () => add("Gift box", new Array(Number($("qty").value)).fill(1).length);
$("apply").onclick = () => { discount = coupons[$("coupon").value].percent; total(); };
$("buy").onclick = () => fetch("/api/orders", { method: "POST", body: JSON.stringify([...bag]) });
$("review").onsubmit = (e) => {
  e.preventDefault();
  $("posts").insertAdjacentHTML("beforeend", `<article class="review"><h3>You <span>Just now</span></h3><p>${$("text").value}</p></article>`);
};
document.querySelector("#news form").onsubmit = async (e) => {
  e.preventDefault();
  const res = await fetch("/api/subscribe", { method: "POST", body: e.target[0].value });
  if (!res.ok) throw new Error("Subscription failed");
};
$("sort").onclick = () => {
  const end = performance.now() + 700;
  while (performance.now() < end);
  $("list").append(...[...$("list").children].sort((a, b) => a.dataset.price - b.dataset.price));
};
