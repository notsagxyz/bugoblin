const send = "const send = (url, data) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });";
const wait = "const wait = (ms) => new Promise((r) => setTimeout(r, ms));";
const mugs = `const mugs = [["Red mug", 9], ["Blue mug", 30], ["Green mug", 100], ["Black mug", 12]];`;
const mugCards = `<div id="list"></div><p id="sum"></p>`;
const tall = '<div style="height:1500px"></div>';

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const lists = (name, from, to) => `
      <select name="${name}_day" aria-label="Day">${range(1, 31).map((n) => `<option>${n}</option>`).join("")}</select>
      <select name="${name}_month" aria-label="Month">${MONTHS.map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select>
      <select name="${name}_year" aria-label="Year">${range(from, to).map((n) => `<option>${n}</option>`).join("")}</select>`;
const month = `
      const open = (field) => { field.onclick = () => { cal.hidden = false; cal.innerHTML = "<b>June 2031</b><br>"; for (let d = 1; d <= 30; d++) { const day = document.createElement("button"); day.type = "button"; day.textContent = d; day.style.cssText = "width:36px;height:30px"; day.onclick = () => { field.value = "06/" + String(d).padStart(2, "0") + "/2031"; cal.hidden = true; }; cal.append(day); } }; };
      addEventListener("keydown", (e) => { if (e.key === "Escape") cal.hidden = true; });`;

const mugList = `
      const stock = [["Dawn mug", "Red"], ["River mug", "Blue"], ["Storm mug", "Blue"], ["Ember mug", "Red"], ["Clay mug", "Red"], ["Ocean mug", "Blue"], ["Brick mug", "Red"], ["Night mug", "Blue"], ["Rose mug", "Red"], ["Ice mug", "Blue"], ["Lava mug", "Red"], ["Rain mug", "Blue"]];`;

const group = (name, id, field, star = "") => `<div class="group" id="g-${id}"><div><label class="${star}">${name}</label></div><div>${field}</div><span class="bad"></span></div>`;
const hiring = `<style>.star::after{content:" *"}.group{margin:8px 0}.pick{display:flex;gap:8px}.pick i{cursor:pointer;width:24px;height:24px;background:#ccc}[type=file]{position:absolute;opacity:0;width:0}.bad{color:#a00}#hire,td,p{overflow-wrap:anywhere}</style>
    <h1>Hiring</h1>
    <form id="hire" novalidate>
      ${group("Full name", "first", '<input placeholder="Type here">', "star")}${group("Email", "email", '<input placeholder="Type here">', "star")}${group("Contact Number", "phone", '<input placeholder="Type here">')}
      ${group("Resume", "cv", '<input type="file"><div class="pick"><div>No file selected</div><i class="bi bi-upload"></i></div>')}
      ${group("Date of Application", "date", '<div class="pick"><input placeholder="yyyy-mm-dd"><i class="bi bi-calendar"></i></div>')}${group("Notes", "notes", '<textarea placeholder="Type here"></textarea>')}
      <button>Save</button> <span id="saved"></span></form>
    <h2>Clientes</h2><div><table><tr><td>Nombre *</td><td><input id="nombre"></td></tr><tr><td>Correo</td><td><input id="correo"></td></tr><tr><td>Teléfono</td><td><input id="tel"></td></tr></table><button id="guardar" type="button">Guardar</button> <span id="hecho"></span></div>
    <h2>Review</h2><form id="review">Title: <input name="title"><br>What did you think? <textarea name="opinion"></textarea> <small>Up to 250 characters</small><br><button>Post review</button> <span id="posted"></span></form>
    <script>
      let n = 0;
      const val = (id) => document.querySelector("#g-" + id + " input, #g-" + id + " textarea").value, note = (id, text) => { document.querySelector("#g-" + id + " .bad").textContent = text; };
      for (const i of document.querySelectorAll("i")) i.onclick = () => { i.classList.toggle("on"); i.parentElement.style.outline = i.matches(".on") ? "2px solid #06c" : ""; i.closest(".group").classList.toggle("open"); };
    </script>`;

const office = (bad) => `
    <h1>People</h1><p id="count"></p><p><label>Search people <input id="look"></label> <button id="add">New person</button></p>
    <table><tbody id="list"></tbody></table>
    <form id="panel" hidden novalidate><h2>Person</h2><label>Name <input name="name" maxlength="60"></label><label>Desk <input name="desk" maxlength="60"></label><p id="oops" role="alert"></p><button>Save</button> <button type="button" id="cancel">Cancel</button></form><p id="told" role="status"></p>
    <style>#panel:not([hidden]) { display: grid; gap: 8px; max-width: 300px } button, input { min-height: 32px } td { padding: 6px; overflow-wrap: anywhere } td button { min-width: 60px }</style>
    <script>
      let all = JSON.parse(localStorage.people || "null") || [["Olivia Hart", "Window two"], ["Bruno Diaz", "Corner desk"], ["Marta Kowal", "Kitchen side"], ["Adam Birch", "Front door"]].map(([name, desk], id) => ({ id, name, desk }));
      const first = all.length; let now = null;
      const keep = () => localStorage.people = JSON.stringify(all), seen = () => all.filter((p) => p.name.toLowerCase().includes(look.value.trim().toLowerCase()));
      const draw = () => {
        count.textContent = (${bad} ? first : all.length) + " people"; list.replaceChildren();
        for (const [i, p] of seen().entries()) {
          const row = list.insertRow(); row.insertCell().textContent = p.name; row.insertCell().textContent = p.desk;
          for (const [name, go] of [["Edit", open], ["Delete", drop]]) { const b = document.createElement("button"); b.textContent = name; b.onclick = () => go(${bad} ? all[i] : p); row.insertCell().append(b); }
        }
      };
      const open = (p) => { now = p; oops.textContent = ""; if (p || !${bad}) { panel.elements.name.value = p?.name ?? ""; panel.desk.value = p?.desk ?? ""; } panel.hidden = false; };
      const drop = (p) => { all = all.filter((o) => o !== p); keep(); draw(); told.textContent = "Person removed"; };
      look.oninput = draw; add.onclick = () => open(null);
      cancel.onclick = () => { if (${bad} && now) { now.name = panel.elements.name.value; draw(); } panel.hidden = true; };
      panel.onsubmit = (e) => { e.preventDefault(); const name = panel.elements.name.value.trim(), desk = panel.desk.value.trim(); if (!name || !desk) return oops.textContent = "Name and desk are required"; if (now) Object.assign(now, { name, desk }); else all.push({ id: Date.now(), name, desk }); keep(); draw(); panel.hidden = true; told.textContent = "Person saved"; };
      draw();
    </script>`;
const account = (bad) => `
    <h1>Shop settings</h1><form id="shop"><label>Contact <input name="contact" required maxlength="60"></label><label>Postcode <input name="postcode" maxlength="10"></label><label>Delivery fee <input name="fee" type="number" min="0" max="500" step="0.01" required></label><label>Language <select name="language"><option>English<option>Spanish<option>French</select></label><label><input type="checkbox" name="listed"> Show my shop in the list</label><button>Save changes</button></form><p id="told" role="status"></p>
    <style>#shop { display: grid; gap: 10px; max-width: 320px } button, input, select { min-height: 32px }</style>
    <script>
      const old = JSON.parse(localStorage.shop || "null") || { contact: "Ana Ruiz", postcode: "02139", fee: "4.5", language: "English", listed: false };
      for (const k of ["contact", "postcode", "fee", "language"]) shop[k].value = old[k]; shop.listed.checked = old.listed;
      shop.onsubmit = (e) => { e.preventDefault(); const next = { ...Object.fromEntries(new FormData(shop)), listed: shop.listed.checked }; if (!next.contact.trim() || shop.fee.validity.stepMismatch) return told.textContent = "Check the contact and the fee";
        if (${bad}) Object.assign(next, { contact: next.contact.replace(/&/g, "&amp;").replace(/'/g, "&#39;"), postcode: String(Number(next.postcode) || next.postcode), fee: String(parseInt(next.fee)), language: old.language, listed: old.listed });
        localStorage.shop = JSON.stringify(next); told.textContent = "Changes saved"; };
    </script>`;
const door = (bad) => `
    <div id="out"><h1>Studio</h1><form id="enter" novalidate><label>Email <input name="email" type="email" maxlength="80"></label><label>Password <input name="password" type="password" maxlength="80"></label><button>Log in</button></form><p id="no" role="alert"></p>
    <h2>New here?</h2><form id="join" novalidate><label>Your email <input name="email" type="email" maxlength="80"></label><label for="fresh">New password</label><input id="fresh" name="password" type="password" maxlength="80" aria-describedby="rule"><small id="rule">At least 8 characters</small><button>Create account</button></form><p id="news" role="status"></p></div>
    <div id="in" hidden><h1>Dashboard</h1><p>Welcome back</p><button id="bye">Log out</button></div>
    <style>form { display: grid; gap: 8px; max-width: 300px } button, input { min-height: 32px } [hidden] { display: none }</style>
    <script>
      const mail = (v) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v), show = (yes) => { document.getElementById("in").hidden = !yes; out.hidden = yes; };
      enter.onsubmit = (e) => { e.preventDefault(); const { email, password } = Object.fromEntries(new FormData(enter)); if (!mail(email) || !password.trim()) return no.textContent = "Enter your email and password"; if (!${bad}) return no.textContent = "Wrong email or password"; no.textContent = ""; show(true); };
      bye.onclick = () => show(false);
      join.onsubmit = (e) => { e.preventDefault(); const { email, password } = Object.fromEntries(new FormData(join)); news.textContent = !mail(email) ? "Enter a valid email" : !password.trim() || (!${bad} && password.length < 8) ? "The password needs at least 8 characters" : "Account created"; };
    </script>`;
const lamps = (bad) => `
    <h1>Lamps</h1><div id="shelf"></div><h2>Your basket</h2><ul id="basket"></ul><p id="none">Nothing yet</p>
    <style>#shelf > div, li { border: 1px solid #999; padding: 8px; margin: 8px 0 } button, a { display: inline-block; min-height: 32px; min-width: 44px } ul { padding: 0; list-style: none }</style>
    <script>
      const goods = [["Paper lantern", "12.25"], ["Desk lamp", "39.50"], ["Moon lamp", "24.00"], ["Floor lamp", "89.00"]], have = JSON.parse(sessionStorage.lamps || '{"1":2}');
      shelf.innerHTML = goods.map(([name, price], i) => '<div><h3>' + name + '</h3><p>$' + price + '</p><a href="/${bad ? "" : "careful-"}lamps-item?id=' + i + '">See ' + name + '</a></div>').join("");
      const draw = () => { sessionStorage.lamps = JSON.stringify(have); none.hidden = Object.keys(have).length > 0; basket.replaceChildren(...Object.entries(have).map(([i, n]) => { const li = document.createElement("li"); li.innerHTML = '<a href="/${bad ? "" : "careful-"}lamps-item?id=' + i + '">' + goods[i][0] + '</a> <b>$' + (goods[i][1] * n).toFixed(2) + '</b> <button aria-label="One less">-</button> <span>' + n + '</span> <button aria-label="One more">+</button>'; const [less, more] = li.querySelectorAll("button"); less.onclick = () => { have[i]--; if (!${bad} && have[i] < 1) delete have[i]; draw(); }; more.onclick = () => { have[i]++; draw(); }; return li; })); };
      draw();
    </script>`;
const lamp = (bad) => `<main id="lamp"></main><a href="/${bad ? "" : "careful-"}lamps">Back to the lamps</a><script>const found = [["Paper lantern", "12.25"], ["Desk lamp", "39.50"], ["Moon lamp", "24.00"], ["Floor lamp", "89.00"]][new URLSearchParams(location.search).get("id")]; lamp.innerHTML = found ? "<h1>" + found[0] + "</h1><p>$" + (found[1] * ${bad ? 1.1 : 1}).toFixed(2) + "</p><p>Orders over</p><p>$50.00</p><p>ship free</p>" : "<h1>We don't have that lamp</h1>";</script>`;

export const pages = {
  office: office(true),
  "careful-office": office(false),
  account: account(true),
  "careful-account": account(false),
  door: door(true),
  "careful-door": door(false),
  lamps: lamps(true),
  "careful-lamps": lamps(false),
  broken: `
    <form id="book" novalidate><label>Seats <input name="seats" type="number" min="1" max="8" value="2"></label><label>Guest <input name="guest" required></label><button>Book</button></form>
    <p><input id="hours" type="number" aria-label="Hours"><button id="quote">Get quote</button> <output id="price"></output></p>
    <button id="rate">Average rating</button> <b id="stars"></b>
    <form id="join" novalidate><input name="nick" placeholder="Nickname"><button>Join</button></form>
    <button id="sync">Sync</button>
    <p><input id="note" placeholder="Note"><button id="save">Save note</button> <span id="saved"></span></p>
    <a href="/missing">Prices</a> <a href="#nowhere">Contact</a>
    <script>${send}
      book.onsubmit = (e) => { e.preventDefault(); send("/ok", Object.fromEntries(new FormData(book))); };
      quote.onclick = () => { price.textContent = "$" + (hours.value * 20).toFixed(2); };
      rate.onclick = () => { stars.textContent = 0 / 0; };
      join.onsubmit = (e) => { e.preventDefault(); send("/refuse", { nick: join.nick.value }); };
      sync.onclick = async () => { for (let i = 0; i < 20; i++) await fetch("/ok?page=1"); };
      save.onclick = () => { saved.textContent = note.value.replace("{{7*7}}", 7 * 7); };
    </script>`,
  careful: `
    <nav><a href="/careful?tab=2">Home</a> <a href="/ok">Prices</a> <a href="#terms">Terms</a> <a href="#tab-two" id="tab">Second tab</a> <a href="/logout">Log out</a></nav>
    <form id="book"><label>Seats <input name="seats" type="number" min="1" max="8" value="2"></label><label>Guest <input name="guest" maxlength="200" pattern=".*\\S.*" required></label>
      <label>Day <input name="day" type="date" min="2030-01-01"></label><label><input type="checkbox" required> I agree</label><button>Book</button> <span id="booked"></span></form>
    <form id="order" novalidate><label>Boxes <input name="boxes" type="number" min="0" max="100" value="1"></label><button>Order</button> <span id="problem"></span></form>
    <p><input id="hours" type="number" min="0" max="40" aria-label="Hours"><button id="quote">Get quote</button> <output id="price"></output></p>
    <form id="join" novalidate><input name="nick" maxlength="200" placeholder="Nickname"><button>Join</button> <span id="nicks"></span></form>
    <p><input id="stock" type="number" min="0" max="10" aria-label="Stock"><button id="set">Set stock</button> <output id="left"></output></p>
    <input type="range" min="0" max="10" aria-label="Volume">
    <p id="terms">Discount -$5.00 for members. A setting is undefined until you save it.</p><code>NaN</code>
    <script>${send}
      tab.onclick = (e) => { e.preventDefault(); };
      book.onsubmit = async (e) => { e.preventDefault(); if (book.busy) return; book.busy = true; booked.textContent = "Booking"; const r = await send("/ok", Object.fromEntries(new FormData(book))).catch(() => ({})); setTimeout(() => { book.busy = false; }, 600); booked.textContent = r.ok ? "Booked" : "Try again"; };
      order.onsubmit = async (e) => { e.preventDefault(); if (order.busy) return; order.busy = true; problem.textContent = "Ordering"; const r = await send("/strict", { boxes: Number(order.boxes.value) }).catch(() => ({})); problem.textContent = r.ok ? "Ordered" : r.status === 422 ? "Boxes must be between 0 and 100, not " + order.boxes.value : "We could not reach the shop"; setTimeout(() => { order.busy = false; }, 600); };
      quote.onclick = () => { const h = hours.valueAsNumber; price.textContent = h >= 0 && h <= 40 ? "$" + (Math.abs(h) * 20).toFixed(2) : "Pick 0 to 40 hours, " + hours.value + " is out of range"; };
      join.onsubmit = async (e) => { e.preventDefault(); if (join.busy) return; join.busy = true; nicks.textContent = "Joining"; const r = await send("/refuse", { nick: join.nick.value }).catch(() => ({})); nicks.textContent = ""; if (!r.ok) alert("That name is taken"); join.busy = false; };
      stock.onchange = () => { stock.value = Math.min(10, Math.max(0, Math.round(stock.valueAsNumber || 0))); };
      set.onclick = () => { left.textContent = stock.value + " left"; };
    </script>`,

  failures: `
    <h1>Account</h1>
    <form id="contact"><input name="text" placeholder="Message"><button>Send</button> <span id="sent"></span></form>
    <form id="profile"><input name="city" placeholder="City"><button>Save city</button> <span id="state"></span></form>
    <button id="like">Like</button> <span id="likes"></span>
    <script>${send}
      contact.onsubmit = async (e) => { e.preventDefault(); sent.textContent = ""; await send("/ok", { text: contact.text.value, at: performance.now() }).catch(() => {}); sent.textContent = "Message sent"; };
      profile.onsubmit = async (e) => { e.preventDefault(); const r = await send("/ok?city", { city: profile.city.value, at: performance.now() }).catch(() => ({})); state.textContent = r.ok ? "City saved" : "Could not save the city"; profile.reset(); };
      like.onclick = async () => { const r = await send("/ok?like", { at: performance.now() }); const d = await r.json(); likes.textContent = d.likes.count + " likes"; };
    </script>`,
  "careful-failures": `
    <h1>Account</h1>
    <form id="contact"><input name="text" maxlength="200" placeholder="Message"><button>Send</button> <span id="sent"></span></form>
    <button id="pay">Pay</button> <span id="paid"></span>
    <form id="profile"><input name="city" maxlength="200" placeholder="City"><button>Save city</button> <span id="state"></span></form>
    <button id="refresh">Refresh</button> <span id="fresh"></span>
    <button id="draft">Keep draft</button>
    <button id="vote">Vote</button>
    <script>${send}${wait}
      let n = 0;
      contact.onsubmit = async (e) => { e.preventDefault(); if (contact.busy) return; contact.busy = true; sent.textContent = "Sending"; const r = await send("/ok", { text: contact.text.value }).catch(() => ({})); sent.textContent = r.ok ? "Message sent" : "Your message was not sent, try again"; await wait(600); contact.busy = false; };
      pay.onclick = async () => { pay.disabled = true; pay.textContent = "Processing"; const r = await send("/ok?pay", {}).catch(() => ({})); await wait(500); paid.textContent = r.ok ? "Paid" : "The payment failed"; pay.disabled = false; pay.textContent = "Pay"; };
      profile.onsubmit = async (e) => { e.preventDefault(); if (profile.busy) return; profile.busy = true; state.textContent = "Saving"; const r = await send("/ok?city", { city: profile.city.value }).catch(() => ({})); state.textContent = r.ok ? "City saved" : "Could not save the city"; if (r.ok) profile.reset(); await wait(600); profile.busy = false; };
      refresh.onclick = async () => { for (let i = 0; i < 3; i++) { const r = await fetch("/ok?fresh").catch(() => null); if (r?.ok) { fresh.textContent = "Updated " + ++n; return; } await wait(700); } };
      draft.onclick = () => { try { localStorage.setItem("draft", "x"); draft.textContent = "Kept"; } catch { draft.textContent = "No room to keep it"; } };
      vote.onclick = async () => { if (vote.busy) return; vote.busy = true; vote.textContent = "Voting"; const r = await send("/ok?vote", {}).catch(() => ({})); vote.textContent = "Vote"; if (!r.ok) alert("Your vote did not count"); await wait(600); vote.busy = false; };
    </script>`,

  states: `
    <h1>Mugs and plates</h1>
    <input id="q" placeholder="Search"><ul id="found"></ul>
    <main id="view">All products</main><button id="product">Open product</button>
    <button id="clock">Start clock</button> <span id="time">0</span>
    <button id="menu">Menu</button><div id="box" role="dialog" aria-modal="true" aria-label="Menu" hidden>Pick one <button id="shut">Close</button></div>
    ${tall}
    <script>
      q.oninput = async () => { const r = await fetch("/search?q=" + encodeURIComponent(q.value)); const list = await r.json(); found.replaceChildren(...list.map((t) => Object.assign(document.createElement("li"), { textContent: t }))); };
      product.onclick = () => { history.pushState({}, "", "/states/mug"); view.textContent = "One mug, very blue"; };
      let t = 0; clock.onclick = () => { setInterval(() => { t++; }, 1000); };
      menu.onclick = () => { box.hidden = false; document.body.style.overflow = "hidden"; };
      shut.onclick = () => { box.hidden = true; };
    </script>`,
  "careful-states": `
    <h1>Mugs and plates</h1>
    <input id="q" placeholder="Search"><ul id="found"></ul>
    <main id="view">All products</main><button id="product">Open product</button> <button id="sort">Sort</button>
    <button id="clock">Start clock</button> <span id="time">0</span>
    <button id="add">Add timer</button><ul id="timers"></ul>
    <button id="menu">Menu</button><div id="box" role="dialog" aria-modal="true" aria-label="Menu" hidden>Pick one <button id="shut">Close</button></div>
    ${tall}
    <script>
      let last; q.oninput = async () => { last?.abort(); last = new AbortController(); const { signal } = last; try { const r = await fetch("/search?q=" + encodeURIComponent(q.value), { signal }); const list = await r.json(); found.replaceChildren(...list.map((t) => Object.assign(document.createElement("li"), { textContent: t }))); } catch (e) { if (e.name !== "AbortError") found.textContent = "Search is offline"; } };
      const draw = () => { view.textContent = location.pathname.endsWith("/mug") ? "One mug, very blue" : "All products"; };
      product.onclick = () => { if (location.pathname.endsWith("/mug")) return; history.pushState({}, "", "/careful-states/mug"); draw(); };
      onpopstate = draw;
      sort.onclick = () => { history.pushState({}, "", location.pathname + "?sort=" + Math.round(performance.now())); };
      let t = 0, timer; clock.onclick = () => { clearInterval(timer); timer = setInterval(() => { time.textContent = ++t; }, 1000); };
      add.onclick = () => { const li = timers.appendChild(document.createElement("li")); let s = 0; setInterval(() => { li.textContent = "Timer " + ++s; }, 1000); };
      const close = () => { box.hidden = true; document.body.style.overflow = ""; };
      menu.onclick = () => { box.hidden = false; document.body.style.overflow = "hidden"; };
      shut.onclick = close; onkeydown = (e) => { if (e.key === "Escape") close(); };
    </script>`,
  blank: `
    <h1>Sales this month</h1><p>Everything went up a little, which is nice.</p>
    <button id="chart">Show chart</button>
    <script>chart.onclick = () => { document.body.replaceChildren(); };</script>`,

  inputs: `
    <h1>New product</h1>
    <form id="photo"><label>Photo <input type="file" name="photo" accept="image/*"></label><button>Upload</button></form>
    <form id="login"><input name="user" placeholder="User"><input name="password" type="password" placeholder="Password"><button>Log in</button></form>
    <form id="look"><input name="q" placeholder="Find"><button>Find</button> <span id="none"></span></form>
    <input id="todo" placeholder="New task">
    <div id="card" style="cursor:pointer">Blue mug</div>
    <p draggable="true" id="one">Card one</p><p draggable="true" id="two">Card two</p>
    <script>${send}
      photo.onsubmit = (e) => { e.preventDefault(); fetch("/ok?photo", { method: "POST", body: new FormData(photo) }); };
      login.onsubmit = (e) => { e.preventDefault(); localStorage.setItem("me", JSON.stringify(Object.fromEntries(new FormData(login)))); fetch("/ok?" + new URLSearchParams(new FormData(login))); };
      look.onsubmit = async (e) => { e.preventDefault(); const r = await send("/sql", { q: look.q.value }); none.textContent = r.ok ? "Nothing found" : "Search failed"; };
      todo.onkeydown = (e) => { if (e.key === "Enter") throw new Error("todo is broken"); };
      card.addEventListener("click", () => { card.textContent = "Blue mug, picked"; });
      two.ondragover = (e) => e.preventDefault(); two.ondrop = () => { throw new Error("drop is broken"); };
    </script>`,
  "careful-inputs": `
    <h1>New product</h1>
    <form id="photo"><label>Photo <input type="file" name="photo" accept="image/*"></label><button>Upload</button> <span id="up"></span></form>
    <form id="login"><input name="user" maxlength="200" placeholder="User"><input name="password" type="password" placeholder="Password"><button>Log in</button> <span id="hello"></span></form>
    <input id="todo" placeholder="New task"><ul id="tasks"></ul>
    <div id="card" role="button" tabindex="0" style="cursor:pointer;padding:8px">Blue mug</div>
    <label style="cursor:pointer"><input type="checkbox"> Gift wrap</label>
    <p draggable="true" id="one">Card one</p><p draggable="true" id="two">Card two</p>
    <script>${send}${wait}
      photo.onsubmit = async (e) => { e.preventDefault(); if (photo.busy) return; const f = photo.photo.files[0]; if (!f || !f.size || !f.type.startsWith("image/")) { up.textContent = "Please pick a picture"; return; } photo.busy = true; up.textContent = "Uploading"; const r = await fetch("/ok?photo", { method: "POST", body: new FormData(photo) }).catch(() => ({})); up.textContent = r.ok ? "Uploaded" : "The upload failed"; await wait(600); photo.busy = false; };
      login.onsubmit = async (e) => { e.preventDefault(); if (login.busy) return; login.busy = true; hello.textContent = "Logging you in"; const r = await send("/ok?login", Object.fromEntries(new FormData(login))).catch(() => ({})); hello.textContent = r.ok ? "Welcome" : "We could not log you in"; await wait(600); login.busy = false; };
      todo.onkeydown = (e) => { if (e.key === "Enter" && todo.value.trim()) { tasks.replaceChildren(Object.assign(document.createElement("li"), { textContent: todo.value })); todo.value = ""; } };
      card.onclick = () => { card.textContent = "Blue mug, picked"; }; card.onkeydown = (e) => { if (e.key === "Enter") card.click(); };
      two.ondragover = (e) => e.preventDefault(); two.ondrop = () => { two.textContent = "Card one is here"; };
    </script>`,

  looks: `
    <div id="late"></div>
    <h1>Our shop</h1>
    <p style="color:#bbb">Shipping takes two days</p>
    <img src="/big.png" width="80" height="80">
    <button id="x"><svg width="16" height="16"><path d="M0 0h16v16z"/></svg></button>
    <label for="mail">Mail</label><input id="mail"><input id="mail" aria-label="Mail again">
    <div class="row" style="width:440px;background:#eee">A row that only fits on a big screen</div>
    <button style="font-size:9px;padding:0;height:14px">Help</button>
    <p><button>First choice</button><button style="margin-left:-40px">Second choice</button></p>
    <button id="pay">Pay</button>
    <button id="draft">Keep draft</button>
    <script>${send}
      pay.onclick = async () => { pay.disabled = true; pay.textContent = "Processing"; const r = await send("/ok?pay", { at: performance.now() }); if (r.ok) { pay.disabled = false; pay.textContent = "Pay"; } };
      draft.onclick = () => { localStorage.setItem("draft", "x"); draft.textContent = "Kept"; };
      setTimeout(() => { late.style.height = "700px"; }, 250);</script>`,
  "careful-looks": `
    <header style="position:sticky;top:0;background:#fff"><a href="#shop">Shop</a></header>
    <h1 id="shop">Our shop</h1>
    <p style="color:#595959">Shipping takes two days</p>
    <div style="position:relative;height:80px"><img src="/small.png" alt="" style="position:absolute;inset:0;width:100%;height:80px"><b style="position:relative;color:#fff">Over a picture</b></div>
    <p style="background:linear-gradient(#111,#333);color:#fff">Over a gradient</p>
    <p style="background:oklch(0.25 0.05 300);color:oklch(0.95 0.02 300)">Modern colours</p>
    <button disabled style="color:#ccc">Sold out</button>
    <button aria-label="Close"><svg width="24" height="24"><path d="M0 0h24v24z"/></svg></button>
    <div style="overflow-x:auto"><div style="width:900px">A table that scrolls on its own</div></div>
    <div style="position:relative"><input placeholder="Password" style="width:100%"><button style="position:absolute;right:0;top:0;height:24px">Show</button></div>
    <label for="mail">Mail</label><input id="mail">`,

  xhr: `
    <h1>Mia</h1><button id="follow">Follow</button> <span id="state"></span>
    <input id="q" placeholder="Search"><ul id="found"></ul>
    <script>
      const ask = (method, url, done) => { const x = new XMLHttpRequest(); x.open(method, url); x.onload = () => done(x); x.send(); return x; };
      follow.onclick = () => ask("POST", "/ok", () => { state.textContent = "Following"; });
      q.oninput = () => ask("GET", "/search?q=" + encodeURIComponent(q.value), (x) => { found.textContent = JSON.parse(x.responseText).join(", "); });
    </script>`,
  "careful-xhr": `
    <h1>Mia</h1><button id="follow">Follow</button> <span id="state"></span>
    <input id="q" placeholder="Search"><ul id="found"></ul>
    <script>
      const ask = (method, url, done) => { const x = new XMLHttpRequest(); x.open(method, url); x.onload = x.onerror = () => done(x); x.send(); return x; };
      let last, busy = false;
      follow.onclick = () => { if (busy) return; busy = true; state.textContent = "One moment"; ask("POST", "/ok", (x) => { setTimeout(() => { busy = false; }, 600); state.textContent = x.status === 200 ? "Following" : "You are offline"; }); };
      q.oninput = () => { last?.abort(); last = ask("GET", "/search?q=" + encodeURIComponent(q.value), (x) => { found.textContent = x.status === 200 ? JSON.parse(x.responseText).join(", ") : "You are offline"; }); };
    </script>`,

  store: `
    <h1>Mug store</h1><a href="/store-about">About us</a>
    <label>Sort <select id="sort"><option>Featured</option><option>Price (low to high)</option></select></label>
    <label>Colour <select id="colour"><option>Any</option><option>Red</option><option>Blue</option></select></label>
    ${mugCards}
    <form id="who"><input name="first" placeholder="First name"><input name="last" placeholder="Last name"><button>Save</button> <span id="done"></span></form>
    <x-note></x-note>
    <script>${mugs}
      const draw = (all) => { list.innerHTML = all.map(([name, price]) => { const i = mugs.findIndex((m) => m[0] === name); return '<div class="item"><img src="/small.png" width="80" height="80" alt="' + name + '"><h2><a href="/store-item?id=' + (i + 1) % 4 + '">' + name + '</a></h2><p>$' + price + '</p><button data-i="' + i + '">Add to cart</button></div>'; }).join(""); };
      draw(mugs);
      sort.onchange = () => draw([...mugs].sort((a, b) => String(a[1]).localeCompare(String(b[1]))));
      colour.onchange = () => { colour.value = "Any"; };
      let n = 0; list.onclick = (e) => { if (e.target.dataset.i % 2 === 0) sum.textContent = ++n + " in the cart"; };
      who.last.oninput = () => { who.first.value = who.last.value; who.last.value = ""; };
      who.onsubmit = (e) => { e.preventDefault(); done.textContent = done.textContent === "Kept" ? "Kept again" : "Kept"; };
      customElements.define("x-note", class extends HTMLElement { connectedCallback() { const root = this.attachShadow({ mode: "closed" }); root.innerHTML = "<button>Write a note</button>"; root.firstChild.onclick = () => { throw new Error("note is broken"); }; } });
    </script>`,
  "careful-store": `
    <h1>Mug store</h1><a href="/careful-store-about">About us</a>
    <label>Sort <select id="sort"><option>Featured</option><option>Price (low to high)</option></select></label>
    ${mugCards}
    <div><input id="user" placeholder="User name"><button id="enter">Sign in</button> <span id="hi" style="overflow-wrap:anywhere"></span></div>
    <x-note></x-note>
    <script>${mugs}
      const draw = (all) => { list.innerHTML = all.map(([name, price]) => { const i = mugs.findIndex((m) => m[0] === name); return '<div class="item"><img src="/small.png?' + i + '" width="80" height="80" alt="' + name + '"><h2><a href="/careful-store-item?id=' + i + '">' + name + '</a></h2><p>$' + price + '</p><button>Add to cart</button></div>'; }).join(""); };
      draw(mugs);
      sort.onchange = () => draw(sort.selectedIndex ? [...mugs].sort((a, b) => a[1] - b[1]) : mugs);
      let n = 0; list.onclick = (e) => { if (e.target.matches("button")) sum.textContent = ++n + " in the cart"; };
      enter.onclick = () => { hi.textContent = user.value.trim() ? "Hello, " + user.value : "Please type a name"; };
      customElements.define("x-note", class extends HTMLElement { connectedCallback() { const root = this.attachShadow({ mode: "open" }); root.innerHTML = "<button>Write a note</button> <span></span>"; let k = 0; root.firstChild.onclick = () => { root.lastChild.textContent = ++k + " notes"; }; } });
    </script>`,

  cart: `
    <h1>Your cart</h1>
    <ul id="rows"></ul>
    <p>Total <b id="sum"></b></p>
    <p>Mugs week! Use the code MUGS15 before Sunday.</p>
    <p><input id="code" placeholder="Coupon code"><button id="use">Apply</button> <span id="said"></span></p>
    <script>
      const all = [["Red mug", 20, 1], ["Blue mug", 30, 1]]; let off = 1;
      const draw = () => { sum.textContent = "$" + (all.reduce((s, [, p]) => s + p, 0) * off).toFixed(2); };
      rows.innerHTML = all.map(([n, p, q], i) => '<li>' + n + ' <b>$' + p + '.00</b> <label>Quantity <input type="number" name="quantity" min="1" max="9" value="' + q + '" data-i="' + i + '"></label></li>').join("");
      rows.onchange = (e) => { all[e.target.dataset.i][2] = Number(e.target.value); draw(); };
      use.onclick = () => { if (code.value === "MUGS15") { off *= 0.85; said.textContent = "15% off"; } else said.textContent = "That code is not valid"; draw(); };
      draw();
    </script>`,
  "careful-cart": `
    <h1>Your cart</h1>
    <ul id="rows"></ul>
    <table><tr><td>Subtotal</td><td id="sub"></td></tr><tr><td>Discount</td><td id="less"></td></tr><tr><td>Shipping</td><td>$5.00</td></tr><tr><td>Total</td><td id="sum"></td></tr></table>
    <p>Mugs week! Use the code MUGS15 before Sunday.</p>
    <p><input id="code" placeholder="Coupon code"><button id="use">Apply</button> <span id="said"></span></p>
    <form id="fresh"><h2>Sell yours</h2><label>Mug <input name="mug" maxlength="200" type="text"></label><label>Asking price <input name="price" maxlength="200" type="text" inputmode="decimal"></label><button>Put it up</button> <span id="listed"></span></form>
    <script>
      const all = [["Red mug", 1999, 1], ["Blue mug", 3000, 1]]; let used = false;
      const cash = (c) => "$" + (c / 100).toFixed(2);
      const draw = () => { const s = all.reduce((t, [, p, q]) => t + p * q, 0), d = used ? Math.round(s * 0.15) : 0; sub.textContent = cash(s); less.textContent = "-" + cash(d); sum.textContent = cash(s - d + 500);
        rows.innerHTML = all.map(([n, p, q], i) => '<li>' + n + ' <b>' + cash(p) + '</b> <button data-i="' + i + '" data-by="-1" aria-label="Decrease ' + n + '">-</button> <span>' + q + '</span> <button data-i="' + i + '" data-by="1" aria-label="Increase ' + n + '">+</button></li>').join(""); };
      rows.onclick = (e) => { const { i, by } = e.target.dataset; if (!by) return; const next = all[i][2] + Number(by); if (next < 1 || next > 9) { said.textContent = "Between 1 and 9 of each"; return; } all[i][2] = next; draw(); };
      use.onclick = () => { said.textContent = code.value !== "MUGS15" ? "That code is not valid" : used ? "You already used that code" : "15% off"; if (code.value === "MUGS15") used = true; draw(); };
      fresh.onsubmit = (e) => { e.preventDefault(); const n = Number(fresh.price.value.trim().replace(",", ".")); listed.textContent = fresh.mug.value.trim() && fresh.price.value.trim() && n > 0 && n < 1000 ? "Up for " + cash(Math.round(n * 100)) : "Please check the name and the price"; };
      draw();
    </script>`,
  basket: `
    <h1>Your basket</h1>
    <ul id="rows"></ul>
    <table><tr><td>Subtotal</td><td id="sub"></td></tr><tr><td>Shipping</td><td>$5.00</td></tr><tr><td>Total</td><td id="sum"></td></tr></table>
    <p><input id="code" placeholder="Promo code"><button id="use">Redeem</button></p>
    <form id="fresh"><h2>Sell yours</h2><label>Asking price <input name="price" type="text"></label><button>Put it up</button></form><p id="listed"></p>
    <form id="tip"><label>Extra amount <input name="amount" type="text"></label><button>Leave a tip</button></form><p id="tipped"></p>
    <script>${send}
      const all = [["Red mug", 20, 1], ["Blue mug", 30, 1]]; let extra = 0, off = 0;
      const draw = () => { const s = all.reduce((t, [, p, q]) => t + p * q, 0); sub.textContent = "$" + s + ".00"; sum.textContent = "$" + (s + extra - off) + ".00";
        rows.innerHTML = all.map(([n, p, q], i) => '<li>' + n + ' <b>$' + p + '.00</b> <button data-i="' + i + '" data-by="-1" aria-label="Decrease ' + n + '">-</button> <span>' + q + '</span> <button data-i="' + i + '" data-by="1" aria-label="Increase ' + n + '">+</button></li>').join(""); };
      rows.onclick = (e) => { const { i, by } = e.target.dataset; if (!by || all[i][2] + Number(by) < 1) return; all[i][2] += Number(by); extra += 5; draw(); };
      use.onclick = () => { if (code.value) off = 10; draw(); };
      fresh.onsubmit = (e) => { e.preventDefault(); listed.textContent = "Up for $" + Number(fresh.price.value.replace(/\\D/g, "")).toFixed(2); };
      tip.onsubmit = async (e) => { e.preventDefault(); const r = await send("/ok", { amount: parseFloat(tip.amount.value) }).catch(() => ({})); tipped.textContent = r.ok ? "Thank you" : "It did not work, try again"; };
      extra = 5; draw();
    </script>`,
  session: `
    <h1>Diary</h1><a href="/logout">Log out</a>
    <form id="entry"><label>Entry <input name="entry"></label><button>Save entry</button> <span id="said"></span></form>
    <form id="mood"><label>Mood <input name="mood"></label><button>Send mood</button> <span id="felt"></span></form>
    <script>${send} let at = 0;
      entry.onsubmit = async (e) => { e.preventDefault(); if (Date.now() - at < 600) return; at = Date.now(); const r = await send("/ok", { entry: entry.entry.value }).catch(() => ({ status: 0 })); if (r.status !== 401) said.textContent = r.ok ? "Your entry is saved" : "It did not work, try again"; setTimeout(() => { said.textContent = ""; }, 900); };
      mood.onsubmit = async (e) => { e.preventDefault(); if (Date.now() - at < 600) return; at = Date.now(); const r = await send("/ok?mood", { mood: mood.mood.value }).catch(() => ({ status: 0 })); if (r.status === 401) return localStorage.clear(); felt.textContent = r.ok ? "Your mood is saved" : "It did not work, try again"; setTimeout(() => { felt.textContent = ""; }, 900); };
    </script>`,
  "careful-session": `
    <h1 id="top">Diary</h1><a href="/logout">Log out</a>
    <form id="entry"><label>Entry <input name="entry" maxlength="200"></label><button id="go">Save entry</button> <span id="said"></span></form>
    <script>${send}
      if (!localStorage.token) localStorage.token = "abc123";
      entry.onsubmit = async (e) => { e.preventDefault(); if (go.disabled) return; go.disabled = true; said.textContent = "Saving"; const r = await send("/ok", { entry: entry.entry.value }).catch(() => ({ status: 0 })); setTimeout(() => { go.disabled = false; }, 600);
        if (r.status === 401) { localStorage.removeItem("token"); history.pushState({}, "", "/careful-session?login"); top.innerHTML = "Please log in again"; entry.hidden = true; return; }
        said.textContent = r.ok ? "Your entry is saved" : "It did not work, try again"; };
      onpopstate = () => location.reload();
    </script>`,
  desk: `
    <h1>Desk</h1>
    <form id="add"><label>Task <input name="task" required></label><button>Add task</button></form><ul id="tasks" style="overflow-wrap:anywhere"></ul>
    <form id="card"><label>Full name <input name="full" value="Mia Stone"></label><label>City <input name="town" value="Lima"></label><button>Save card</button> <span id="kept"></span></form>
    <script>
      const list = JSON.parse(localStorage.tasks ?? "[]"), draw = () => { tasks.replaceChildren(...list.map((t) => Object.assign(document.createElement("li"), { textContent: t }))); };
      add.onsubmit = (e) => { e.preventDefault(); if (!add.task.value.trim()) return; list.push(add.task.value); localStorage.setItem("tasks", JSON.stringify(list)); add.reset(); draw(); };
      const mine = JSON.parse(localStorage.card ?? "null"); if (mine) { card.full.value = mine.full; card.town.value = mine.town; }
      card.onsubmit = (e) => { e.preventDefault(); try { localStorage.setItem("card", JSON.stringify(Object.fromEntries(new FormData(card)))); kept.textContent = "Saved"; } catch { kept.textContent = "There is no room left to save"; } };
      draw();
    </script>`,
  "careful-desk": `
    <h1>Desk</h1>
    <form id="add"><label>Task <input name="task" maxlength="200" pattern=".*\\S.*" required></label><button>Add task</button> <span id="full"></span></form><ul id="tasks" style="overflow-wrap:anywhere"></ul>
    <form id="card"><label>Full name <input name="full" maxlength="200" value="Mia Stone"></label><label>City <input name="town" maxlength="200" value="Lima"></label><button>Save card</button> <span id="kept"></span></form>
    <script>
      const read = () => JSON.parse(localStorage.tasks ?? "[]"), draw = () => { tasks.replaceChildren(...read().map((t) => Object.assign(document.createElement("li"), { textContent: t }))); };
      add.onsubmit = (e) => { e.preventDefault(); try { localStorage.setItem("tasks", JSON.stringify([...read(), add.task.value])); full.textContent = ""; add.reset(); } catch { full.textContent = "There is no room left to save"; } draw(); };
      let was = { full: "Mia Stone", town: "Lima" };
      const show = () => { was = { ...was, ...JSON.parse(localStorage.card ?? "{}") }; for (const k in was) card[k].value = was[k]; };
      card.onsubmit = (e) => { e.preventDefault(); const now = Object.fromEntries(new FormData(card)), changed = Object.fromEntries(Object.entries(now).filter(([k, v]) => v !== was[k])); try { localStorage.setItem("card", JSON.stringify({ ...JSON.parse(localStorage.card ?? "{}"), ...changed })); kept.textContent = "Saved"; was = now; } catch { kept.textContent = "There is no room left to save"; } };
      addEventListener("storage", draw);
      draw(); show();
    </script>`,
  night: `
    <style>body{margin:0;background:#fff;color:#222}header{position:sticky;top:0;height:210px;background:#dde}.name{width:9rem}ul{display:flex;gap:8px;padding:0;list-style:none}li{width:180px;background:#eee;color:#222}.pay{height:32px;width:200px;font-size:1rem;overflow:hidden}@media(prefers-color-scheme:dark){body{background:#111;color:#eee}.note{color:#333}}</style>
    <header><h1>Night shop</h1></header><p class="note">We open when the sun is down</p>
    <ul><li><h2>Ana Diaz</h2></li><li><h2>Leo Paz</h2></li><li><h2>Eva Gil</h2></li></ul>
    <button class="pay" onclick="this.nextSibling.textContent = 'Paid ' + ++n + ' times'">Pay for everything now</button><span></span>${tall}<script>let n = 0;</script>`,
  "careful-night": `
    <style>body{margin:0;background:#fff;color:#222}header{position:sticky;top:0;height:60px;background:#dde;color:#222}ul{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none}li{width:180px;background:#eee;color:#222;overflow-wrap:anywhere}.pay{min-height:32px;font-size:1rem}@media(prefers-color-scheme:dark){body{background:#111;color:#eee}.note{color:#bbb}}</style>
    <header><b>Night shop</b></header><p class="note">We open when the sun is down</p>
    <ul><li><h2>Ana Diaz</h2></li><li><h2>Leo Paz</h2></li><li><h2>Eva Gil</h2></li></ul>
    <button class="pay" onclick="this.nextSibling.textContent = 'Paid ' + ++n + ' times'">Pay for everything now</button><span></span>${tall}<script>let n = 0;</script>`,
  frame: '<h1>Help</h1><p>Ask us anything</p><iframe src="/frame-inside" title="Chat" height="420" style="width:min(700px,100%)"></iframe>',
  "careful-frame": '<h1>Help</h1><p>Ask us anything</p><iframe src="/careful-frame-inside" title="Chat" height="420" style="width:min(700px,100%)"></iframe>',

  covered: '<button>Buy</button><a href="#%zz">Odd</a><div style="position:fixed;inset:0;background:#fff">Loading</div>',
  crash: '<form action="/boom" method="post"><input name="q" placeholder="Search"><button>Go</button></form>',

  contract: `
    <h1>Agreements</h1>
    <form id="deal"><label>Tenant <input name="tenant" required></label><label>Start date <input type="date" name="start_date" required></label><label>End date <input type="date" name="end_date" required></label><button>Create contract</button> <span id="made"></span></form>
    <form id="trip"><label>Desde <input name="desde" placeholder="dd/mm/aaaa"></label><label>Hasta <input name="hasta" placeholder="dd/mm/aaaa"></label><button>Reservar</button></form><ul id="trips"></ul>
    <div id="range"><input id="minPrice" type="number" placeholder="Min price"><input id="maxPrice" type="number" placeholder="Max price"><button id="keep">Save</button> <span id="kept"></span></div>
    <form id="join" method="post" action="/contract-joined"><input type="email" name="email" placeholder="Email"><input type="email" name="email2" placeholder="Repeat email"><button>Join</button></form>
    <script>${send}
      deal.onsubmit = async (e) => { e.preventDefault(); made.textContent = ""; const r = await send("/ok?deal", { tenant: deal.tenant.value, from: new Date(deal.start_date.value), to: new Date(deal.end_date.value) }).catch(() => ({})); made.textContent = r.ok ? "Listed" : "Could not reach the server"; };
      trip.onsubmit = (e) => { e.preventDefault(); trips.innerHTML = ""; const li = document.createElement("li"); li.textContent = trip.desde.value + " - " + trip.hasta.value; trips.append(li); };
      keep.onclick = () => { kept.textContent = "Saved " + new Date().toLocaleTimeString(); };
    </script>`,
  person: `
    <h1>New patient</h1>
    <form id="person"><label>Date of birth <input type="date" name="birthDate"></label><label>Age <input type="number" name="age"></label><button>Save person</button></form>
    <script>${send}
      person.onsubmit = (e) => { e.preventDefault(); send("/ok?person", Object.fromEntries(new FormData(person))); };
    </script>`,
  "careful-contract": `
    <h1>Agreements</h1>
    <form id="deal"><label>Tenant <input name="tenant" maxlength="200" required></label><label>Start date <input type="date" name="start_date" required></label><label>End date <input type="date" name="end_date" required></label><button>Create contract</button> <span id="made"></span></form>
    <form id="trip"><label>Desde <input name="desde" maxlength="200" placeholder="dd/mm/aaaa"></label><label>Hasta <input name="hasta" maxlength="200" placeholder="dd/mm/aaaa"></label><button>Reservar</button> <span id="booked"></span></form>
    <div id="range"><input id="minPrice" type="number" placeholder="Min price"><input id="maxPrice" type="number" placeholder="Max price"><button id="keep">Save</button> <span id="kept"></span></div>
    <form id="join" method="post" action="/careful-contract-joined"><input type="email" name="email" placeholder="Email"><input type="email" name="email2" placeholder="Repeat email"><button>Join</button></form>
    <form id="hours"><label>Opens <input type="time" name="opens"></label><label>Closes <input type="time" name="closes"></label><button>Save hours</button> <span id="set"></span></form>
    <form id="find"><label>From <input type="date" name="from"></label><label>To <input type="date" name="to"></label><button>Search</button> <span id="hits"></span></form>
    <script>${send}
      const once = (form, out, act) => { form.onsubmit = async (e) => { e.preventDefault(); if (form.busy) return; form.busy = true; out.textContent = ""; try { out.textContent = await act(); } catch { out.textContent = "Could not reach the server"; } setTimeout(() => { form.busy = false; }, 600); }; };
      const day = (text) => { const [d, m, y] = text.split("/").map(Number); const t = new Date(y, m - 1, d); return t.getDate() === d ? t : NaN; };
      once(deal, made, async () => { if (!deal.tenant.value.trim()) return "Who is the tenant?"; if (deal.end_date.value <= deal.start_date.value) return "The contract has to end after it starts"; made.textContent = "Creating"; const r = await send("/ok?deal", Object.fromEntries(new FormData(deal))); return r.ok ? "Contract created" : "Could not create it, try again"; });
      once(trip, booked, async () => { const a = day(trip.desde.value), b = day(trip.hasta.value); return !(a < b) ? "La salida debe ser posterior a la entrada" : "Reserva guardada"; });
      keep.onclick = () => { const a = minPrice.value, b = maxPrice.value; kept.textContent = a === "" || b === "" || +a < 0 || +b < 0 ? "Both prices are needed, from 0 up" : +a > +b ? "The highest price is below the lowest" : "Saved"; };
      once(hours, set, async () => "Saved");
      once(find, hits, async () => find.from.value > find.to.value ? "0 results" : "3 results");
    </script>`,

  notes: `
    <h1>Mia's notes</h1><p>Everything in one place</p><p>Write it down</p>
    <form id="add"><label>Note <input name="note"></label><button>Add note</button></form><ul id="all"><li>Buy milk</li></ul>
    <form id="me"><label>Nickname <input name="nick" value="Mia"></label><button>Save profile</button> <span id="ok"></span></form>
    <form id="when"><label>Event <input name="event"></label><label>Day <input type="date" name="day"></label><button>Add event</button></form><ul id="events"></ul>
    <form method="post" action="/posted"><label>Guest <input name="guest"></label><button>Invite</button></form>
    <script>${send}
      const row = (list, text) => list.append(Object.assign(document.createElement("li"), { textContent: text }));
      add.onsubmit = async (e) => { e.preventDefault(); const text = add.note.value; const r = await send("/ok?note", { text }).catch(() => ({})); if (r.ok) row(all, text); };
      me.onsubmit = (e) => { e.preventDefault(); ok.textContent = "Saved"; };
      for (const [name, day] of JSON.parse(localStorage.getItem("events") ?? "[]")) row(events, name + " on " + day);
      when.onsubmit = (e) => { e.preventDefault(); const day = new Date(when.day.value).toLocaleDateString("en-US", { timeZone: "America/New_York" }); row(events, when.event.value + " on " + day); localStorage.setItem("events", JSON.stringify([...JSON.parse(localStorage.getItem("events") ?? "[]"), [when.event.value, day]])); };
    </script>`,
  "careful-notes": `
    <h1>Mia's notes</h1><p>Everything in one place</p><p>Write it down</p>
    <form id="add"><label>Note <input name="note" maxlength="200"></label><button>Add note</button> <span id="added"></span></form><ul id="all"><li>Buy milk</li></ul>
    <form id="me"><label>Nickname <input name="nick" maxlength="200" value="Mia"></label><button>Save profile</button> <span id="ok"></span></form>
    <form id="when"><label>Event <input name="event" maxlength="200"></label><label>Day <input type="date" name="day"></label><button>Add event</button> <span id="set"></span></form><ul id="events"></ul>
    <form method="post" action="/kept"><label>Guest <input name="guest" maxlength="200" required></label><button>Invite</button></form>
    <form id="hi"><label>Who are you? <input name="who" maxlength="200"></label><button>Say hi</button></form><p id="hello"></p>
    <script>${send}
      const row = (list, text) => list.append(Object.assign(document.createElement("li"), { textContent: text, style: "overflow-wrap:anywhere" }));
      const kept = (key) => JSON.parse(localStorage.getItem(key) ?? "[]");
      const keep = (key, value, out) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { out.textContent = "There is no room left to save it"; } };
      for (const text of kept("notes")) row(all, text);
      for (const text of kept("events")) row(events, text);
      me.nick.value = kept("nick")[0] ?? "Mia";
      add.onsubmit = (e) => { e.preventDefault(); const text = add.note.value.trim(); if (!text) { added.textContent = "Write something first"; return; } if (!keep("notes", [...kept("notes"), text], added)) return; row(all, text); added.textContent = '"' + text.slice(0, 20) + '" was added'; add.note.value = ""; };
      me.onsubmit = (e) => { e.preventDefault(); if (!me.nick.value.trim()) { ok.textContent = "A nickname is required"; return; } if (keep("nick", [me.nick.value], ok)) ok.textContent = ok.textContent === "Saved" ? "Saved again" : "Saved"; };
      when.onsubmit = (e) => { e.preventDefault(); if (!when.event.value.trim() || !when.day.value) { set.textContent = "Both are required"; return; } const text = when.event.value + " on " + new Date(when.day.value).toLocaleDateString("en-US", { timeZone: "UTC", dateStyle: "long" }); if (keep("events", [...kept("events"), text], set)) { row(events, text); set.textContent = "Added"; } };
      hi.onsubmit = (e) => { e.preventDefault(); hello.textContent = "Hello, " + hi.who.value.slice(0, 20) + "!"; };
    </script>`,

  agenda: `
    <h1>Book a room</h1>
    <form id="who"><fieldset><legend>Date of birth</legend>${lists("birth", 1950, 2010)}</fieldset><button>Save guest</button> <span id="guest"></span></form>
    <form id="lease"><fieldset><legend>Lease start</legend>${lists("start", 2025, 2035)}</fieldset><fieldset><legend>Lease end</legend>${lists("end", 2025, 2035)}</fieldset><button>Create lease</button> <span id="leased"></span></form>
    <form id="stay"><label>Check in <input name="checkin" readonly></label><label>Check out <input name="checkout" readonly></label><button>Reserve</button> <span id="booked"></span></form><div id="cal" hidden></div>
    <form id="join"><input name="pass" type="password" placeholder="Password"><input name="pass2" type="password" placeholder="Repeat password"><button disabled>Register</button> <span id="joined"></span></form>
    <script>${send}${month}
      const say = (form, out, text) => { let n = 0; form.onsubmit = (e) => { e.preventDefault(); out.textContent = text + " " + ++n; }; };
      say(who, guest, "Saved"); say(lease, leased, "Lease created"); say(stay, booked, "Booked");
      open(stay.checkin); open(stay.checkout);
      join.pass2.oninput = () => { join.querySelector("button").disabled = join.pass.value !== join.pass2.value; };
      join.onsubmit = (e) => { e.preventDefault(); send("/ok?join", { password: join.pass.value }).then(() => { joined.textContent = "Welcome"; }, () => { joined.textContent = "Try again"; }); };
    </script>`,
  "careful-agenda": `
    <h1>Book a room</h1>
    <form id="who"><fieldset><legend>Date of birth</legend>${lists("birth", 1950, 2010)}</fieldset><button>Save guest</button> <span id="guest"></span></form>
    <form id="lease"><fieldset><legend>Lease start</legend>${lists("start", 2025, 2035)}</fieldset><fieldset><legend>Lease end</legend>${lists("end", 2025, 2035)}</fieldset><button>Create lease</button> <span id="leased"></span></form>
    <form id="stay"><label>Check in <input name="checkin" maxlength="200" readonly></label><label>Check out <input name="checkout" maxlength="200" readonly></label><button>Reserve</button> <span id="booked"></span></form><div id="cal" hidden></div>
    <form id="join"><input name="pass" type="password" placeholder="Password"><input name="pass2" type="password" placeholder="Repeat password"><button disabled>Register</button> <span id="joined"></span></form>
    <script>${send}${month}
      const real = (y, m, d) => { const t = new Date(y, m - 1, d); return t.getDate() === Number(d) ? t : null; };
      const say = (form, out, check) => { let n = 0; form.onsubmit = (e) => { e.preventDefault(); out.textContent = check() ?? "Saved " + ++n; }; };
      const of = (form, name) => real(form[name + "_year"].value, form[name + "_month"].value, form[name + "_day"].value);
      say(who, guest, () => of(who, "birth") ? null : "That day is not valid");
      say(lease, leased, () => !of(lease, "start") || !of(lease, "end") ? "That day is not valid" : of(lease, "end") <= of(lease, "start") ? "The lease must end after it starts" : null);
      say(stay, booked, () => !stay.checkin.value || !stay.checkout.value ? "Both days are required" : new Date(stay.checkout.value) <= new Date(stay.checkin.value) ? "Check out must be after check in" : null);
      open(stay.checkin); open(stay.checkout);
      join.oninput = () => { join.querySelector("button").disabled = !join.pass.value.trim() || join.pass.value !== join.pass2.value; };
      join.onsubmit = (e) => { e.preventDefault(); if (join.busy) return; join.busy = true; joined.textContent = "Sending"; send("/ok?join", { password: join.pass.value }).then((r) => { joined.textContent = r.ok ? "Welcome" : "Try again"; }, () => { joined.textContent = "Try again"; }).finally(() => setTimeout(() => { join.busy = false; }, 600)); };
    </script>`,

  // names that are only next to their field, stars drawn by the stylesheet, a table, plain text and another language
  hiring: `${hiring}
    <script>${send}
      // only reads the date once he leaves the field, and only takes days gone by
      let day = ""; const when = document.querySelector("#g-date input"), check = () => note("date", !/^\\d{4}-(0\\d|1[0-2])-([0-2]\\d|30)$/.test(day) || day.slice(5, 7) === "02" ? "Should be a valid date in yyyy-mm-dd format" : day > new Date().toISOString().slice(0, 10) ? "Should be the current date or a previous date" : "");
      when.onblur = () => { day = when.value; check(); };
      hire.onsubmit = (e) => { e.preventDefault(); check(); if (!hire.querySelector(".bad:not(:empty)")) saved.textContent = "Successfully saved " + ++n; };
      guardar.onclick = async () => { const r = await send("/ok?cliente", { nombre: nombre.value, correo: correo.value, telefono: tel.value }); hecho.textContent = r.ok ? "Listo " + ++n : "Error"; };
      review.onsubmit = async (e) => { e.preventDefault(); const r = await send("/ok?review", { title: review.elements.title.value, opinion: review.elements.opinion.value }); posted.textContent = r.ok ? "Review posted " + ++n : "Try again"; };
    </script>`,
  "careful-hiring": `${hiring.replace(/<(input|textarea) (id|name)=/g, '<$1 title="Required" $2=')}
    <script>${send}
      const mail = /^[^\\s@<>"]+@[^\\s@<>"]+$/, phone = /^[\\d+() -]{6,20}$/;
      const once = (f) => { if (f.busy) return true; f.busy = true; }, free = (f) => setTimeout(() => { f.busy = false; }, 600);
      hire.onsubmit = (e) => { e.preventDefault(); saved.textContent = "";
        note("first", !val("first").trim() ? "Required" : val("first").length > 60 ? "Should not exceed 60 characters" : "");
        note("email", !val("email").trim() ? "Required" : !mail.test(val("email")) || val("email").length > 90 ? "Expected format: admin@example.com" : "");
        note("phone", val("phone") && !phone.test(val("phone")) ? "Allows numbers and only + - / ( )" : "");
        const [y, m, d] = val("date").split("-").map(Number); note("date", val("date") && !(/^\\d{4}-\\d\\d-\\d\\d$/.test(val("date")) && new Date(y, m - 1, d).getDate() === d) ? "Should be a valid date in yyyy-mm-dd format" : "");
        note("notes", val("notes").length > 250 ? "Should not exceed 250 characters" : "");
        if (!hire.querySelector(".bad:not(:empty)")) saved.textContent = "Successfully saved " + ++n; };
      guardar.onclick = async () => { if (once(guardar)) return; if (!nombre.value.trim() || nombre.value.length > 60 || !mail.test(correo.value) || correo.value.length > 90 || !phone.test(tel.value)) { hecho.textContent = "Hay datos invalidos, intento " + ++n; free(guardar); return; } hecho.textContent = "Guardando"; const r = await send("/ok?cliente", { nombre: nombre.value, correo: correo.value }).catch(() => ({})); hecho.textContent = r.ok ? "Listo " + ++n : "Error, no se pudo guardar"; free(guardar); };
      review.onsubmit = async (e) => { e.preventDefault(); if (once(review)) return; if (review.elements.title.value.length > 80 || review.elements.opinion.value.length > 250) { posted.textContent = "That is too long, attempt " + ++n; free(review); return; } posted.textContent = "Posting"; const r = await send("/ok?review", { title: review.elements.title.value, opinion: review.elements.opinion.value }).catch(() => ({})); posted.textContent = r.ok ? "Review posted " + ++n : "We could not post it, try again"; free(review); };
    </script>`,

  catalog: `
    <h1>Mugs</h1><button id="out">Log out</button>
    <input id="q" type="search" placeholder="Search mugs">
    <label>Colour <select id="colour"><option>All</option><option>Red</option><option>Blue</option></select></label>
    <p id="n"></p><ul id="list"></ul>
    <nav aria-label="Pages"><button data-p="1" aria-current="page">1</button> <button data-p="2">2</button> <button data-p="3">3</button></nav>
    <script>${mugList}
      const draw = (some, n) => { n = n ?? some.length; document.getElementById("n").textContent = n + " results"; list.innerHTML = some.map(([name, colour]) => "<li><b>" + name + "</b><br><i>" + colour + "</i></li>").join(""); };
      const turn = (p) => { draw(stock.slice(0, 4), 12); for (const b of document.querySelectorAll("nav button")) b.toggleAttribute("aria-current", b.dataset.p === p); };
      turn("1"); document.querySelector("nav").onclick = (e) => { if (e.target.dataset.p) turn(e.target.dataset.p); };
      q.oninput = () => q.value ? draw(stock.filter(([name]) => name.includes(q.value))) : turn("1");
      colour.onchange = () => colour.value === "All" ? turn("1") : draw(stock.filter(([, c], i) => c === colour.value || i === 1 || i === 2));
      out.onclick = () => { out.textContent = out.textContent === "Log out" ? "Log in" : "Log out"; };
      fetch("/api/customers", { headers: { authorization: "Bearer goblin" } });
    </script>`,
  "careful-catalog": `
    <h1>Mugs</h1><button id="out">Log out</button>
    <input id="q" type="search" placeholder="Search mugs">
    <label>Colour <select id="colour"><option>All</option><option>Red</option><option>Blue</option></select></label>
    <p id="n"></p><ul id="list"></ul>
    <nav aria-label="Pages"><button data-p="1" aria-current="page">1</button> <button data-p="2">2</button> <button data-p="3">3</button></nav>
    <script>${mugList}
      let page = 1;
      const nav = document.querySelector("nav");
      const draw = () => {
        const found = stock.filter(([name, c]) => name.toLowerCase().includes(q.value.trim().toLowerCase()) && (colour.value === "All" || c === colour.value)), pages = Math.ceil(found.length / 4);
        page = Math.min(page, Math.max(pages, 1)); nav.hidden = pages < 2;
        document.getElementById("n").textContent = found.length + " results"; list.innerHTML = found.slice(page * 4 - 4, page * 4).map(([name, colour]) => "<li><b>" + name + "</b><br><i>" + colour + "</i></li>").join("");
        for (const b of nav.children) { b.hidden = b.dataset.p > pages; b.toggleAttribute("aria-current", Number(b.dataset.p) === page); }
      };
      draw(); q.oninput = colour.onchange = () => { page = 1; draw(); }; nav.onclick = (e) => { if (e.target.dataset.p) { page = Number(e.target.dataset.p); draw(); } };
      fetch("/api/private-customers", { headers: { authorization: "Bearer goblin" } }).catch(() => {});
      fetch("/api/shop-address").catch(() => {});
    </script>`,
};

export const deeper = {
  "lamps-item": lamp(true),
  "careful-lamps-item": lamp(false),
  "contract-joined": '<h1>Welcome aboard</h1><p>We sent you an email.</p><a href="/contract">Back to the agreements</a>',
  "careful-contract-joined": '<h1>Join</h1><p role="alert">The two emails do not match</p><a href="/careful-contract">Back to the agreements</a>',
  "frame-inside": `<h2>Chat</h2><button id="call">Call me</button><form id="ask"><input name="question" placeholder="Question"><button>Ask</button></form><a href="/no-help">Old help</a>
    <script>${send} call.onclick = () => { throw new Error("the chat is broken"); }; ask.onsubmit = (e) => { e.preventDefault(); send("/refuse", { q: ask.question.value }); };</script>`,
  "careful-frame-inside": `<h2>Chat</h2><button id="call">Call me</button> <span id="said"></span><form id="ask"><input name="question" maxlength="200" placeholder="Question"><button id="go">Ask</button> <span id="told"></span></form>
    <script>${send} let n = 0; call.onclick = () => { said.textContent = "We will call you, you are number " + ++n; }; ask.onsubmit = async (e) => { e.preventDefault(); if (go.disabled) return; go.disabled = true; told.textContent = "Sending"; const r = await send("/refuse", { q: ask.question.value }).catch(() => ({})); setTimeout(() => { go.disabled = false; }, 600); told.textContent = "We could not take that question, try again"; };</script>`,
  "store-item": `<main id="mug"></main><a href="/store">Back to the store</a><script>${mugs} const [name, price] = mugs[new URLSearchParams(location.search).get("id")]; mug.innerHTML = "<h1>" + name + "</h1><p>$" + price + "</p>";</script>`,
  "careful-store-item": `<main id="mug"></main><a href="/careful-store">Back to the store</a><script>${mugs} const found = mugs[new URLSearchParams(location.search).get("id")]; mug.innerHTML = found ? "<h1>" + found[0] + "</h1><p>$" + found[1] + "</p>" : "<h1>We don't have that mug</h1>";</script>`,
  "store-about": '<h1>About us</h1><p>We sell mugs.</p><p>Subtotal: $50</p><ul><li>Red mug <b>$9</b></li><li>Blue mug <b>$30</b></li></ul><a href="/store">Store</a><script>throw new Error("the map did not load");</script>',
  "careful-store-about": '<h1>About us</h1><p>We sell mugs.</p><ul><li>Red mug <b>$9</b></li><li>Blue mug <b>$30</b></li></ul><p>Subtotal: $39</p><a href="/careful-store">Store</a>'
};

export const expected = {
  office: [["item", '" opens "'], ["cancel", '"Cancel" keeps the change'], ["stale", '"New person" opens with'], ["wrong", "after removing one"]],
  account: [["mangled", '"Contact" comes back as'], ["mangled", '"Postcode" comes back as "2130"'], ["mangled", '"Delivery fee" comes back as "5"'], ["unsaved", '"Language" goes back to "English"'], ["unsaved", "in the list"]],
  door: [["door", "an account that does not exist"], ["limit", "at least 8 characters"]],
  lamps: [["limit", "goes below zero"], ["wrong", "in the list and"]],
  cart: [["wrong", "The total stays at"], ["wrong", '"MUGS15" works twice']],
  basket: [["wrong", "taking it away"], ["wrong", "does not exist and still lowers"], ["wrong", '"Asking price" reads 37,25 as'], ["wrong", '"Extra amount" reads 37,25 as 37']],
  session: [["silent", "When the session runs out"], ["slow", "gives no sign"], ["duplicate", "again while it is still sending"]],
  desk: [["overwrite", '"Add task" in two tabs'], ["overwrite", 'undoes what was saved in "Full name"']],
  night: [["access", "In dark mode"], ["fit", "At 200% zoom"], ["fit", "letters twice as big"], ["fit", "A long name"]],
  frame: [["exception", "the chat is broken"], ["silent", "/refuse returned 422"], ["link", "/no-help"]],
  person: [["limit", '"Age" is an age'], ["limit", '"Date of birth" can\'t be in the future']],
  hiring: [["limit", '"Email" asks for an email'], ["limit", '"Contact Number" asks for a phone'], ["limit", '"Full name" is required'], ["limit", '"Correo" asks for an email'], ["limit", '"Nombre" is required'], ["limit", "stops at 250 characters"], ["endless", 'has no length limit']],
  catalog: [["wrong", "not when it is written in capitals"], ["wrong", 'Filtering by "Red" still shows'], ["wrong", "the same things as the page before"], ["open", "/api/customers"], ["secret", "sends passwords"]],
  notes: [["unsaved", '"Add note" is gone'], ["unsaved", '"Nickname" goes back to "Mia"'], ["wrong", '"Day" shows another day'], ["unsaved", '"Invite" is gone']],
  agenda: [["clash", '"Date of birth" can be 31 February'], ["clash", '"Lease end" can be earlier than "Lease start"'], ["clash", '"Check out" can be earlier than "Check in"'], ["clash", 'if "Password" is the last one to change']],
  contract: [["clash", '"End date" can be earlier than "Start date"'], ["clash", '"Hasta"'], ["clash", '"Max price" can be lower than "Min price"'], ["clash", '"Repeat email" can be different from "Email"']],
  store: [["wrong", "same picture"], ["wrong", "instead of"], ["wrong", "Sorted by"], ["wrong", "subtotal"], ["dead", "Add to cart"], ["field", "Colour"], ["field", 'ends up in "First name"'], ["exception", "note is broken"], ["exception", "the map did not load"], ["fragile", "in the address"]],
  broken: [["limit", '"Seats" accepts 1 to 8'], ["limit", '"Guest" is required'], ["limit", "negative amount"], ["text", "NaN"], ["silent", "/refuse returned 422"], ["loop", "/ok"], ["injection", "template"], ["link", "/missing"], ["link", "#nowhere"]],
  failures: [["lie", "Message sent"], ["lost", "City"], ["fragile", "/ok fails"]],
  states: [["race", "Search"], ["history", "/states"], ["link", "/states/mug"], ["leak", "Start clock"], ["keyboard", "Menu"], ["stuck", "scrolled"]],
  xhr: [["silent", "/ok fails"], ["race", "Search"]],
  blank: [["blank", "Show chart"]],
  inputs: [["upload", "accepts image/*"], ["secret", "address"], ["secret", "localStorage"], ["sql", "/sql"], ["exception", "todo is broken"], ["exception", "drop is broken"], ["keyboard", "Blue mug"]],
  looks: [["access", "Shipping takes two days"], ["access", "big.png"], ["access", "no name"], ["access", "#mail"], ["access", "too small to tap"], ["layout", "viewport"], ["layout", "div.row"], ["layout", "overlap"], ["heavy", "big.png"], ["heavy", "jumps"], ["stuck", '"Pay" stays disabled'], ["fragile", "storage is full"]],
  crash: [["http", "/boom returned 500"]]
};
