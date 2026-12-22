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

export const pages = {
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
    <form id="book"><label>Seats <input name="seats" type="number" min="1" max="8" value="2"></label><label>Guest <input name="guest" pattern=".*\\S.*" required></label>
      <label>Day <input name="day" type="date" min="2030-01-01"></label><label><input type="checkbox" required> I agree</label><button>Book</button> <span id="booked"></span></form>
    <form id="order" novalidate><label>Boxes <input name="boxes" type="number" min="0" max="100" value="1"></label><button>Order</button> <span id="problem"></span></form>
    <p><input id="hours" type="number" min="0" max="40" aria-label="Hours"><button id="quote">Get quote</button> <output id="price"></output></p>
    <form id="join" novalidate><input name="nick" placeholder="Nickname"><button>Join</button></form>
    <p><input id="stock" type="number" min="0" max="10" aria-label="Stock"><button id="set">Set stock</button> <output id="left"></output></p>
    <input type="range" min="0" max="10" aria-label="Volume">
    <p id="terms">Discount -$5.00 for members. A setting is undefined until you save it.</p><code>NaN</code>
    <script>${send}
      tab.onclick = (e) => { e.preventDefault(); };
      book.onsubmit = async (e) => { e.preventDefault(); if (book.busy) return; book.busy = true; const r = await send("/ok", Object.fromEntries(new FormData(book))).catch(() => ({})); setTimeout(() => { book.busy = false; }, 600); booked.textContent = r.ok ? "Booked" : "Try again"; };
      order.onsubmit = async (e) => { e.preventDefault(); if (order.busy) return; order.busy = true; const r = await send("/strict", { boxes: Number(order.boxes.value) }).catch(() => ({})); problem.textContent = r.ok ? "Ordered" : r.status === 422 ? "Boxes must be between 0 and 100, not " + order.boxes.value : "We could not reach the shop"; setTimeout(() => { order.busy = false; }, 600); };
      quote.onclick = () => { const h = hours.valueAsNumber; price.textContent = h >= 0 && h <= 40 ? "$" + (Math.abs(h) * 20).toFixed(2) : "Pick 0 to 40 hours, " + hours.value + " is out of range"; };
      join.onsubmit = async (e) => { e.preventDefault(); if (join.busy) return; join.busy = true; const r = await send("/refuse", { nick: join.nick.value }).catch(() => ({})); if (!r.ok) alert("That name is taken"); join.busy = false; };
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
    <form id="contact"><input name="text" placeholder="Message"><button>Send</button> <span id="sent"></span></form>
    <button id="pay">Pay</button> <span id="paid"></span>
    <form id="profile"><input name="city" placeholder="City"><button>Save city</button> <span id="state"></span></form>
    <button id="refresh">Refresh</button> <span id="fresh"></span>
    <button id="draft">Keep draft</button>
    <button id="vote">Vote</button>
    <script>${send}${wait}
      let n = 0;
      contact.onsubmit = async (e) => { e.preventDefault(); if (contact.busy) return; contact.busy = true; sent.textContent = "Sending"; const r = await send("/ok", { text: contact.text.value }).catch(() => ({})); sent.textContent = r.ok ? "Message sent" : "Your message was not sent, try again"; await wait(600); contact.busy = false; };
      pay.onclick = async () => { pay.disabled = true; pay.textContent = "Processing"; const r = await send("/ok?pay", {}).catch(() => ({})); await wait(500); paid.textContent = r.ok ? "Paid" : "The payment failed"; pay.disabled = false; pay.textContent = "Pay"; };
      profile.onsubmit = async (e) => { e.preventDefault(); if (profile.busy) return; profile.busy = true; const r = await send("/ok?city", { city: profile.city.value }).catch(() => ({})); state.textContent = r.ok ? "City saved" : "Could not save the city"; if (r.ok) profile.reset(); await wait(600); profile.busy = false; };
      refresh.onclick = async () => { for (let i = 0; i < 3; i++) { const r = await fetch("/ok?fresh").catch(() => null); if (r?.ok) { fresh.textContent = "Updated " + ++n; return; } await wait(700); } };
      draft.onclick = () => { try { localStorage.setItem("draft", "x"); draft.textContent = "Kept"; } catch { draft.textContent = "No room to keep it"; } };
      vote.onclick = async () => { if (vote.busy) return; vote.busy = true; const r = await send("/ok?vote", {}).catch(() => ({})); if (!r.ok) alert("Your vote did not count"); await wait(600); vote.busy = false; };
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
    <form id="login"><input name="user" placeholder="User"><input name="password" type="password" placeholder="Password"><button>Log in</button> <span id="hello"></span></form>
    <input id="todo" placeholder="New task"><ul id="tasks"></ul>
    <div id="card" role="button" tabindex="0" style="cursor:pointer;padding:8px">Blue mug</div>
    <label style="cursor:pointer"><input type="checkbox"> Gift wrap</label>
    <p draggable="true" id="one">Card one</p><p draggable="true" id="two">Card two</p>
    <script>${send}${wait}
      photo.onsubmit = async (e) => { e.preventDefault(); if (photo.busy) return; const f = photo.photo.files[0]; if (!f || !f.size || !f.type.startsWith("image/")) { up.textContent = "Please pick a picture"; return; } photo.busy = true; const r = await fetch("/ok?photo", { method: "POST", body: new FormData(photo) }).catch(() => ({})); up.textContent = r.ok ? "Uploaded" : "The upload failed"; await wait(600); photo.busy = false; };
      login.onsubmit = async (e) => { e.preventDefault(); if (login.busy) return; login.busy = true; const r = await send("/ok?login", Object.fromEntries(new FormData(login))).catch(() => ({})); hello.textContent = r.ok ? "Welcome" : "We could not log you in"; await wait(600); login.busy = false; };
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
      follow.onclick = () => { if (busy) return; busy = true; setTimeout(() => { busy = false; }, 600); ask("POST", "/ok", (x) => { state.textContent = x.status === 200 ? "Following" : "You are offline"; }); };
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
    <form id="deal"><label>Tenant <input name="tenant" required></label><label>Start date <input type="date" name="start_date" required></label><label>End date <input type="date" name="end_date" required></label><button>Create contract</button> <span id="made"></span></form>
    <form id="trip"><label>Desde <input name="desde" placeholder="dd/mm/aaaa"></label><label>Hasta <input name="hasta" placeholder="dd/mm/aaaa"></label><button>Reservar</button> <span id="booked"></span></form>
    <div id="range"><input id="minPrice" type="number" placeholder="Min price"><input id="maxPrice" type="number" placeholder="Max price"><button id="keep">Save</button> <span id="kept"></span></div>
    <form id="join" method="post" action="/careful-contract-joined"><input type="email" name="email" placeholder="Email"><input type="email" name="email2" placeholder="Repeat email"><button>Join</button></form>
    <form id="hours"><label>Opens <input type="time" name="opens"></label><label>Closes <input type="time" name="closes"></label><button>Save hours</button> <span id="set"></span></form>
    <form id="find"><label>From <input type="date" name="from"></label><label>To <input type="date" name="to"></label><button>Search</button> <span id="hits"></span></form>
    <script>${send}
      const once = (form, out, act) => { form.onsubmit = async (e) => { e.preventDefault(); if (form.busy) return; form.busy = true; out.textContent = ""; try { out.textContent = await act(); } catch { out.textContent = "Could not reach the server"; } setTimeout(() => { form.busy = false; }, 600); }; };
      const day = (text) => { const [d, m, y] = text.split("/").map(Number); return new Date(y, m - 1, d); };
      once(deal, made, async () => { if (!deal.tenant.value.trim()) return "Who is the tenant?"; if (deal.end_date.value <= deal.start_date.value) return "The contract has to end after it starts"; const r = await send("/ok?deal", Object.fromEntries(new FormData(deal))); return r.ok ? "Contract created" : "Could not create it, try again"; });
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
    <form id="add"><label>Note <input name="note"></label><button>Add note</button> <span id="added"></span></form><ul id="all"><li>Buy milk</li></ul>
    <form id="me"><label>Nickname <input name="nick" value="Mia"></label><button>Save profile</button> <span id="ok"></span></form>
    <form id="when"><label>Event <input name="event"></label><label>Day <input type="date" name="day"></label><button>Add event</button> <span id="set"></span></form><ul id="events"></ul>
    <form method="post" action="/kept"><label>Guest <input name="guest" required></label><button>Invite</button></form>
    <form id="hi"><label>Who are you? <input name="who"></label><button>Say hi</button></form><p id="hello"></p>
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
    <form id="stay"><label>Check in <input name="checkin" readonly></label><label>Check out <input name="checkout" readonly></label><button>Reserve</button> <span id="booked"></span></form><div id="cal" hidden></div>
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
      join.onsubmit = (e) => { e.preventDefault(); if (join.busy) return; join.busy = true; joined.textContent = ""; send("/ok?join", { password: join.pass.value }).then((r) => { joined.textContent = r.ok ? "Welcome" : "Try again"; }, () => { joined.textContent = "Try again"; }).finally(() => setTimeout(() => { join.busy = false; }, 600)); };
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
  "contract-joined": '<h1>Welcome aboard</h1><p>We sent you an email.</p><a href="/contract">Back to the agreements</a>',
  "careful-contract-joined": '<h1>Join</h1><p role="alert">The two emails do not match</p><a href="/careful-contract">Back to the agreements</a>',
  "store-item": `<main id="mug"></main><a href="/store">Back to the store</a><script>${mugs} const [name, price] = mugs[new URLSearchParams(location.search).get("id")]; mug.innerHTML = "<h1>" + name + "</h1><p>$" + price + "</p>";</script>`,
  "careful-store-item": `<main id="mug"></main><a href="/careful-store">Back to the store</a><script>${mugs} const found = mugs[new URLSearchParams(location.search).get("id")]; mug.innerHTML = found ? "<h1>" + found[0] + "</h1><p>$" + found[1] + "</p>" : "<h1>We don't have that mug</h1>";</script>`,
  "store-about": '<h1>About us</h1><p>We sell mugs.</p><p>Subtotal: $50</p><ul><li>Red mug <b>$9</b></li><li>Blue mug <b>$30</b></li></ul><a href="/store">Store</a><script>throw new Error("the map did not load");</script>',
  "careful-store-about": '<h1>About us</h1><p>We sell mugs.</p><ul><li>Red mug <b>$9</b></li><li>Blue mug <b>$30</b></li></ul><p>Subtotal: $39</p><a href="/careful-store">Store</a>'
};

export const expected = {
  person: [["limit", '"Age" is an age'], ["limit", '"Date of birth" can\'t be in the future']],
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
