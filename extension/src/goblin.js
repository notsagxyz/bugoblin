globalThis.BugoblinSprite ??= class {
  constructor(onStop) {
    this.host = document.createElement("bugoblin-overlay");
    this.host.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483647;pointer-events:none";
    const root = this.host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
      .g{position:absolute;left:-46px;top:-84px;width:92px;height:92px;transition:transform .24s cubic-bezier(.4,0,.3,1);filter:drop-shadow(0 4px 0 #0003)}
      .flip{width:100%;height:100%}.g.left .flip{transform:scaleX(-1)}
      svg{width:100%;height:100%;overflow:visible}
      .bg-hammer{transform-origin:20.5px 12px}
      .walk svg{animation:hop .24s infinite steps(1)}
      .hit .bg-hammer{animation:hit .24s steps(1)}
      .joy svg{animation:joy .3s 3 steps(1)}
      @keyframes hop{50%{transform:translateY(-8px)}}
      @keyframes hit{0%{transform:rotate(-45deg)}40%{transform:rotate(90deg)}}
      @keyframes joy{25%{transform:translateY(-8px)}50%{transform:translateY(-16px)}75%{transform:translateY(-8px)}}
      .ring{position:absolute;border:4px solid #ff6b35;opacity:0;transition:opacity .15s}
      .say{position:absolute;left:72px;top:0;background:#2c1338;color:#fff;clip-path:polygon(4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px),0 4px,4px 4px);padding:6px 12px;font:700 13px/1.3 system-ui,sans-serif;white-space:nowrap;opacity:0}
      .joy .say{opacity:1}.g.edge .say{left:auto;right:72px}
      .phone{position:absolute;left:50%;top:50%;translate:-50% -50%;box-sizing:content-box;width:360px;height:min(700px,calc(100% - 90px));padding:26px 10px;background:#2c1338;clip-path:polygon(8px 0,calc(100% - 8px) 0,calc(100% - 8px) 8px,100% 8px,100% calc(100% - 8px),calc(100% - 8px) calc(100% - 8px),calc(100% - 8px) 100%,8px 100%,8px calc(100% - 8px),0 calc(100% - 8px),0 8px,8px 8px)}
      .tab{position:absolute;left:50%;top:50%;translate:-50% -50%;box-sizing:content-box;padding:22px 6px 6px;background:#2c1338;overflow:hidden}
      .tab iframe{border:0;background:#fff;transform-origin:0 0;position:absolute;left:6px;top:22px}
      .phone iframe{width:100%;height:100%;border:0;background:#fff}
      .hud{position:absolute;right:16px;bottom:16px;display:flex;align-items:center;gap:14px;background:#2c1338;color:#fff;clip-path:polygon(4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px),0 4px,4px 4px);padding:8px 8px 8px 16px;font:600 14px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums;pointer-events:auto}
      .hud b{color:#ff9a70}button{font:inherit;color:#2c1338;background:#8fd163;border:0;clip-path:polygon(4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px),0 4px,4px 4px);padding:9px 14px;cursor:pointer}
      button:hover,button:focus-visible{background:#fff;outline:0}
      @media (prefers-reduced-motion:reduce){.walk svg,.joy svg{animation:none}}
    </style><div class="ring"></div><div class="g"><div class="flip">${globalThis.BUGOBLIN_SVG}</div><div class="say"></div></div>
    <div class="hud"><span class="time"></span><b class="count"></b><button type="button">Stop</button></div>`;
    this.$ = (s) => root.querySelector(s);
    this.g = this.$(".g");
    this.x = innerWidth / 2;
    this.g.style.transform = `translate(${this.x}px,${innerHeight / 2}px)`;
    this.$("button").addEventListener("click", onStop);
    document.documentElement.append(this.host);
  }
  status(ms, bugs) {
    this.$(".time").textContent = `${Math.ceil(ms / 1000)}s`;
    this.$(".count").textContent = `${bugs} ${bugs === 1 ? "bug" : "bugs"}`;
  }
  async goTo(rect) {
    const x = Math.min(innerWidth - 30, Math.max(30, rect.left + rect.width / 2));
    const y = Math.min(innerHeight - 10, Math.max(85, rect.top + rect.height / 2));
    this.g.classList.toggle("left", x < this.x);
    this.g.classList.toggle("edge", x > innerWidth - 220);
    this.x = x;
    this.g.classList.add("walk");
    this.g.style.transform = `translate(${x}px,${y}px)`;
    Object.assign(this.$(".ring").style, {
      left: `${rect.left - 5}px`, top: `${rect.top - 5}px`, width: `${rect.width + 4}px`, height: `${rect.height + 4}px`, opacity: 1
    });
    await new Promise((r) => setTimeout(r, 245));
    this.g.classList.remove("walk");
  }
  pulse(name, ms) {
    this.g.classList.remove(name);
    void this.g.offsetWidth;
    this.g.classList.add(name);
    setTimeout(() => this.g.classList.remove(name), ms);
  }
  hit() { this.$(".ring").style.opacity = 0; this.pulse("hit", 230); }
  // so the screenshot shows what the bug is about
  mark(rect) {
    const ring = Object.assign(document.createElement("div"), { className: "ring" });
    Object.assign(ring.style, { left: `${rect.left - 5}px`, top: `${rect.top - 5}px`, width: `${rect.width + 4}px`, height: `${rect.height + 4}px`, opacity: 1 });
    this.g.before(ring);
    setTimeout(() => ring.remove(), 900);
  }
  celebrate(text) { this.$(".say").textContent = text; this.pulse("joy", 900); }
  phone(url) { return this.copy(url, "phone"); }
  // the page once more, as big as in a window but drawn small
  tab(url, width = 1280, height = 800) {
    const scale = Math.min(0.6, (innerWidth - 60) / width, (innerHeight - 120) / height);
    return this.copy(url, "tab", { width, height, scale });
  }
  // null when the site does not allow being shown inside a frame
  async copy(url, className, size) {
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms");
    this.putPhoneAway();
    this.case = Object.assign(document.createElement("div"), { className });
    this.case.append(frame);
    this.frame = frame;
    if (size) {
      Object.assign(this.case.style, { width: `${size.width * size.scale}px`, height: `${size.height * size.scale}px` });
      Object.assign(frame.style, { width: `${size.width}px`, height: `${size.height}px`, scale: size.scale });
    }
    this.$(".g").before(this.case);
    const loaded = new Promise((r) => { frame.onload = () => r(true); setTimeout(r, 5000); });
    frame.src = url;
    this.goTo({ left: innerWidth / 2 + 200, top: innerHeight / 2 + 200, width: 0, height: 0 });
    if (!await loaded) return null;
    try { return frame.contentDocument?.body && frame.contentDocument.URL !== "about:blank" ? frame.contentDocument : null; } catch { return null; }
  }
  putPhoneAway() { this.case?.remove(); }
  remove() { this.host.remove(); }
};
