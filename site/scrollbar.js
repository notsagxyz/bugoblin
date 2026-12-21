export function floatScrollbar(scrollTo) {
  const root = document.documentElement;
  if (innerWidth === root.clientWidth) return;
  root.classList.add("own-scrollbar");
  const track = document.createElement("div"), thumb = document.createElement("div");
  track.className = "scrollbar";
  track.setAttribute("aria-hidden", "true");
  track.append(thumb);
  document.body.append(track);

  const footer = document.querySelector("footer");
  let size, room, grabbed = null;
  const place = () => {
    const height = root.scrollHeight;
    size = Math.max(48, (innerHeight / height) * innerHeight);
    room = (height - innerHeight) / (innerHeight - size);
    track.hidden = height <= innerHeight;
    thumb.style.height = `${size}px`;
    thumb.style.transform = `translateY(${scrollY / room}px)`;
    track.classList.toggle("over-footer", scrollY / room + size / 2 > footer.getBoundingClientRect().top);
  };
  track.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    const top = scrollY / room;
    if (e.target === track) return scrollTo(scrollY + innerHeight * 0.9 * (e.clientY < top ? -1 : 1), false);
    grabbed = e.clientY - top;
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener("pointermove", (e) => { if (grabbed !== null) scrollTo((e.clientY - grabbed) * room, true); });
  track.addEventListener("lostpointercapture", () => { grabbed = null; });
  addEventListener("scroll", place, { passive: true });
  addEventListener("resize", place);
  new ResizeObserver(place).observe(document.body);
}
