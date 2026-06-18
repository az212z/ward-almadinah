/* ===== ورد المدينة — main.js ===== */
(function () {
  "use strict";

  /* ---- Preloader (hard fallback) ---- */
  var preloader = document.getElementById("preloader");
  function hidePreloader() {
    if (!preloader) return;
    preloader.style.opacity = "0";
    setTimeout(function () { preloader.style.display = "none"; }, 500);
  }
  window.addEventListener("load", hidePreloader);
  setTimeout(hidePreloader, 1200); // guaranteed hide

  /* ---- Sticky header shrink ---- */
  var header = document.getElementById("header");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 60) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Burger / mobile nav ---- */
  var burger = document.getElementById("burger");
  var navLinks = document.getElementById("navLinks");
  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---- Scroll reveal (IntersectionObserver + fallback) ---- */
  var reveals = document.querySelectorAll(".reveal");
  function showAll() { reveals.forEach(function (el) { el.classList.add("visible"); }); }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
    // fallback in case observer never fires
    setTimeout(showAll, 1600);
  } else {
    showAll();
  }

  /* ---- Occasion cards prefill the form ---- */
  document.querySelectorAll(".occasion-card").forEach(function (card) {
    card.addEventListener("click", function () {
      var occ = card.getAttribute("data-occ");
      var select = document.getElementById("occasion");
      if (occ && select) {
        for (var i = 0; i < select.options.length; i++) {
          if (select.options[i].text === occ) { select.selectedIndex = i; break; }
        }
      }
    });
  });

  /* ---- Lightbox ---- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = lightbox ? lightbox.querySelector("img") : null;
  var lightboxClose = lightbox ? lightbox.querySelector(".lightbox-close") : null;
  document.querySelectorAll(".gallery-item").forEach(function (item) {
    item.addEventListener("click", function () {
      var src = item.getAttribute("data-img");
      if (src && lightbox && lightboxImg) {
        lightboxImg.src = src;
        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");
      }
    });
  });
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  }
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLightbox(); });

  /* ---- Toast ---- */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 4200);
  }

  /* ---- Order form → WhatsApp + localStorage ---- */
  var WA_NUMBER = "966550245034";
  var form = document.getElementById("orderForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("name").value || "").trim();
      var phone = (document.getElementById("phone").value || "").trim();
      var occasion = (document.getElementById("occasion").value || "").trim();
      var date = (document.getElementById("date").value || "").trim();
      var notes = (document.getElementById("notes").value || "").trim();

      if (!name || !phone || !occasion) {
        showToast("فضلًا أكمل الاسم والجوال والمناسبة 🌸");
        return;
      }

      // Save demo order to localStorage
      try {
        var orders = JSON.parse(localStorage.getItem("ward_orders") || "[]");
        orders.push({ name: name, phone: phone, occasion: occasion, date: date, notes: notes, at: new Date().toISOString() });
        localStorage.setItem("ward_orders", JSON.stringify(orders));
      } catch (err) { /* ignore storage errors */ }

      // Build WhatsApp message
      var lines = [
        "🌹 طلب جديد من موقع ورد المدينة",
        "",
        "الاسم: " + name,
        "الجوال: " + phone,
        "المناسبة / الطلب: " + occasion
      ];
      if (date) lines.push("تاريخ التسليم: " + date);
      if (notes) lines.push("ملاحظات: " + notes);
      lines.push("", "أرجو تأكيد التفاصيل والسعر، وشكرًا 🌷");

      var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      showToast("تم تجهيز طلبك! يتم فتح واتساب الآن 🌸");
      form.reset();
      setTimeout(function () { window.open(url, "_blank"); }, 700);
    });
  }

  /* ---- Footer year (defensive) ---- */
  // year is hard-coded 2026 in markup; nothing to compute.
})();
