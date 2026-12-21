// every bug in here is on purpose
const $ = (id) => document.getElementById(id);
const coupons = { SLEEPY10: { percent: 10 } };
let total = 0;
const show = () => { $("total").textContent = `Total: $${total}`; };

for (const button of document.querySelectorAll("[data-add]")) {
  button.onclick = () => { total += Number(button.dataset.add); show(); };
}
$("apply").onclick = () => { total *= 1 - coupons[$("coupon").value].percent / 100; show(); };
$("wrap").onclick = () => { total += new Array(Number($("qty").value)).fill(3).reduce((a, b) => a + b, 0); show(); };
$("buy").onclick = () => fetch("/api/orders", { method: "POST", body: JSON.stringify({ total }) });
$("review").onsubmit = (e) => {
  e.preventDefault();
  $("reviews").insertAdjacentHTML("beforeend", `<p class="review">${$("text").value}</p>`);
};
$("news").onsubmit = async (e) => {
  e.preventDefault();
  const res = await fetch("/api/subscribe", { method: "POST", body: e.target[0].value });
  if (!res.ok) throw new Error("Subscription failed");
};
$("sort").onclick = () => { const end = performance.now() + 700; while (performance.now() < end); };
