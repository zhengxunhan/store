(() => {
  const $ = (id) => document.getElementById(id);

  const stickyBtn = $("stickyBookBtn");
  const overlay = $("bookingOverlay");
  const closeBtn = $("bookingClose");
  const sendBtn = $("bSend");

  const svc = $("bService");
  const durWrap = $("bDuration");
  const dateEl = $("bDate");
  const timeEl = $("bTime");
  const nameEl = $("bName");
  const phoneEl = $("bPhone");
  const preview = $("bookingPreview");

  const lb = $("lightbox");
  const lbImg = $("lightboxImg");
  const lbClose = $("lightboxClose");

  // If the overlay doesn't exist, nothing booking-related can work.
  // But we still won't "return" until after we wire lightbox/reveal if needed.
  const hasBooking = !!overlay;

  // ---------- Booking helpers ----------
  function openBooking(prefill = {}) {
    if (!hasBooking) return;

    if (prefill.service && svc) svc.value = prefill.service;

    if (prefill.duration && durWrap) {
      durWrap.querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
      const want = String(prefill.duration).toLowerCase().replace(/\s+/g, "");
      durWrap.querySelectorAll(".chip").forEach((ch) => {
        const v = String(ch.dataset.val || "").toLowerCase().replace(/\s+/g, "");
        if (v === want) ch.classList.add("active");
      });
      if (!durWrap.querySelector(".chip.active")) {
        const first = durWrap.querySelector(".chip");
        if (first) first.classList.add("active");
      }
    }

    if (preview) preview.style.display = "none";
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
  }

  function closeBooking() {
    if (!hasBooking) return;
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
  }

  function getDuration() {
    const active = durWrap?.querySelector(".chip.active");
    return active?.dataset.val || "60 min";
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback for older browsers
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        return true;
      } catch {
        return false;
      }
    }
  }

  function openSMS(phoneE164, body) {
    // iOS uses &body=, many others use ?body=
    const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const sep = isiOS ? "&" : "?";
    const url = `sms:${phoneE164}${sep}body=${encodeURIComponent(body)}`;
    window.location.href = url;
  }

  function openEmail(email, subject, body) {
    const url = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      body
    )}`;
    window.location.href = url;
  }

  // ---------- Wire booking UI ----------
  if (hasBooking) {
    // Default date = today
    if (dateEl) {
      const d = new Date();
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      dateEl.value = `${yyyy}-${mm}-${dd}`;
    }

    // Sticky visibility (only if button exists)
    function updateSticky() {
      if (!stickyBtn) return;
      stickyBtn.style.display = window.scrollY > 450 ? "block" : "none";
    }
    updateSticky();
    window.addEventListener("scroll", updateSticky);

    stickyBtn?.addEventListener("click", () => openBooking());

    closeBtn?.addEventListener("click", closeBooking);
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeBooking();
    });

    durWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip");
      if (!btn) return;
      durWrap.querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
      btn.classList.add("active");
    });

    // Create Message
sendBtn?.addEventListener("click", async () => {
  const service = svc?.value || "Massage";
  const duration = getDuration();
  const date = dateEl?.value || "";
  const time = timeEl?.value || "";
  const name = (nameEl?.value || "").trim();
  const phone = (phoneEl?.value || "").trim();

  const lines = [
    "Appointment Request",
    `Service: ${service}`,
    `Duration: ${duration}`,
    `Date: ${date}`,
    `Time: ${time}`,
    name ? `Name: ${name}` : null,
    phone ? `Phone: ${phone}` : null,
  ].filter(Boolean);

  const msg = lines.join("\n");

  // Show preview
  if (preview) {
    preview.textContent = msg;
    preview.style.display = "block";
  }

  // Always copy to clipboard as a reliable backup
  const copied = await (async () => {
    try {
      await navigator.clipboard.writeText(msg);
      return true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = msg;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        return true;
      } catch {
        return false;
      }
    }
  })();

  if (copied && preview) {
    preview.textContent = msg + "\n\n✅ Copied to clipboard (paste if needed).";
  }

  // Open Gmail compose (works far better than mailto->Gmail)
  const to = "asianmassagecenterva@gmail.com";
  const subject = "Appointment Request - Asian Massage Center";

  const gmailComposeUrl =
    "https://mail.google.com/mail/?view=cm&fs=1" +
    "&to=" + encodeURIComponent(to) +
    "&su=" + encodeURIComponent(subject) +
    "&body=" + encodeURIComponent(msg);

  // Open in a new tab (popup blockers usually allow this because it's from a click)
  window.open(gmailComposeUrl, "_blank", "noopener,noreferrer");
});


    // Any element with data-open-booking opens the overlay
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-open-booking]");
      if (!btn) return;
      e.preventDefault();
      const service = btn.getAttribute("data-service") || "Massage";
      const duration = btn.getAttribute("data-duration") || "60 min";
      openBooking({ service, duration });
    });
  }

  // ---------- Lightbox ----------
  function openLightbox(src, alt) {
    if (!lb || !lbImg) return;
    lbImg.src = src;
    lbImg.alt = alt || "Photo";
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
  }
  function closeLightbox() {
    if (!lb || !lbImg) return;
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    lbImg.src = "";
  }

  lbClose?.addEventListener("click", closeLightbox);
  lb?.addEventListener("click", (e) => {
    if (e.target === lb) closeLightbox();
  });

  // Enable lightbox for instagram images (your site uses instagram-#.jpg)
  document.querySelectorAll('img[src*="instagram-"]').forEach((img) => {
    img.style.cursor = "zoom-in";
    img.addEventListener("click", (e) => {
      e.preventDefault();
      openLightbox(img.src, img.alt);
    });
  });

  // ---------- Reveal-on-scroll ----------
  const revealTargets = document.querySelectorAll(".section-content, .hero-foreground, .card, img.w-100, .faq");
  revealTargets.forEach((el) => el.classList.add("reveal"));

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((ent) => {
          if (ent.isIntersecting) ent.target.classList.add("reveal-in");
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("reveal-in"));
  }

  // ESC closes overlay/lightbox
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeBooking();
      closeLightbox();
    }
  });
})();
