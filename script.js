// Fallback defaults; overridden by /api/config when served by server.py
let ksConfig = {
  businessName: "KS Interiors & Carpenter Work",
  phoneDisplay: "089195 97299",
  phoneHref: "+918919597299",
  whatsappNumber: "918919597299",
  gmail: "ksinteriors045@gmail.com",
  mapsUrl: "https://maps.app.goo.gl/qkCp33ZiQGq6FK1n6",
  reviewUrl: "https://g.page/r/CTR3WvU5brIYEAI/review",
};

let projectsList = [
  {
    category: "Living Area",
    title: "Sculpted Cove Living Room",
    image: "Living area.png",
    description:
      "A warm contemporary living space anchored by a multi-layered false ceiling with recessed LED coves, walnut timber trim, and a backlit marble media wall.",
    specs: [
      "Layered POP & walnut false ceiling with warm cove lighting",
      "Bookmatched marble TV backdrop with floating console",
      "Full-height sheer & blackout drapery with wall sconces",
    ],
    inquiryType: "Living Area & False Ceiling",
  },
  {
    category: "Modular Kitchen",
    title: "Island Modular Kitchen",
    image: "Kitchen.png",
    description:
      "Sleek handleless cabinetry paired with a waterfall quartz island, pendant task lighting, and warm under-cabinet LED strips.",
    specs: [
      "Matte taupe & high-gloss ivory handleless shutters",
      "Center island with breakfast seating and ambient plinth glow",
      "Integrated oven tower, chimney hood, and fluted wood niche",
    ],
    inquiryType: "Modular Kitchen",
  },
  {
    category: "Master Bedroom",
    title: "Warm Walnut Master Suite",
    image: "MBR.png",
    description:
      "Restful neutral palette combining vertical fluted wood paneling, an upholstered headboard with linear backlighting, and a floor-to-ceiling wardrobe.",
    specs: [
      "Full-height fluted timber wall with concealed LED wash",
      "Custom upholstered bed frame & floating side tables",
      "Glossy built-in wardrobe with open illuminated display bay",
    ],
    inquiryType: "Master Bedroom",
  },
  {
    category: "Children's Bedroom",
    title: "Starry Sky Kids Bedroom",
    image: "CBR.png",
    description:
      "A playful yet functional children's room featuring a backlit moon-and-clouds feature wall, ergonomic study desk, and generous storage.",
    specs: [
      "Backlit moon, stars, and cloud wall accents on navy backdrop",
      "Built-in window study desk with illuminated toy & book niches",
      "Two-tone navy and cream wardrobe with rounded safety edges",
    ],
    inquiryType: "Children's Bedroom",
  },
  {
    category: "Custom Wardrobe",
    title: "Floor-to-Ceiling Custom Wardrobe",
    image: "Wardrobe.png",
    description:
      "Clean architectural storage wall in matte cashmere with slim black handles, an open walnut hanging bay, and illuminated display shelves.",
    specs: [
      "Loft-to-floor storage maximizing vertical bedroom height",
      "Recessed walnut hanging section with 3 deep soft-close drawers",
      "Warm LED-lit corner display shelving",
    ],
    inquiryType: "Wardrobe & Walk-In Closet",
  },
  {
    category: "Walk-In Closet",
    title: "Boutique Walk-In Closet",
    image: "closet.png",
    description:
      "A dressing room crafted like a private boutique with tinted glass-front wardrobes, a glass-top center island, and a backlit vanity mirror.",
    specs: [
      "Tinted glass aluminum-frame shutters with internal sensor lighting",
      "Center island dresser with compartmentalized glass display top",
      "Fluted wood vanity station with halo-lit mirror and ottoman",
    ],
    inquiryType: "Wardrobe & Walk-In Closet",
  },
];

function applyBusinessConfig(config) {
  ksConfig = { ...ksConfig, ...config };
  const waNum = ksConfig.whatsappNumber || ksConfig.phoneHref.replace(/\D/g, "");
  const waText = encodeURIComponent(
    `Hello ${ksConfig.businessName}, I would like to discuss an interior design project.`
  );
  const smsBody = encodeURIComponent(
    `Hello ${ksConfig.businessName}, I would like to inquire about interiors.`
  );

  document.querySelectorAll(".js-phone-link").forEach((el) => {
    el.setAttribute("href", `tel:${ksConfig.phoneHref}`);
  });
  document.querySelectorAll(".js-phone-text").forEach((el) => {
    el.textContent = ksConfig.phoneDisplay;
  });
  document.querySelectorAll(".js-whatsapp-link").forEach((el) => {
    el.setAttribute("href", `https://wa.me/${waNum}?text=${waText}`);
  });
  document.querySelectorAll(".js-sms-link").forEach((el) => {
    el.setAttribute("href", `sms:${ksConfig.phoneHref}?body=${smsBody}`);
  });
  document.querySelectorAll(".js-email-link").forEach((el) => {
    const subject = encodeURIComponent(`Interior Design Inquiry - ${ksConfig.businessName}`);
    el.setAttribute("href", `mailto:${ksConfig.gmail}?subject=${subject}`);
  });
  document.querySelectorAll(".js-email-text").forEach((el) => {
    el.textContent = ksConfig.gmail;
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  applyBusinessConfig(ksConfig);

  // Sync live config & projects from the Python backend when running on localhost
  if (window.location.protocol.startsWith("http")) {
    try {
      const [cfgRes, projRes] = await Promise.all([
        fetch("/api/config"),
        fetch("/api/projects"),
      ]);
      if (cfgRes.ok) applyBusinessConfig(await cfgRes.json());
      if (projRes.ok) {
        const fetchedProjects = await projRes.json();
        if (Array.isArray(fetchedProjects) && fetchedProjects.length > 0) {
          projectsList = fetchedProjects;
        }
      }
    } catch {
      // Keep local fallback data if backend is not reachable
    }
  }

  const yearEl = document.getElementById("yearNow");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Mobile navigation drawer
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      const isOpen = !mobileDrawer.hidden;
      mobileDrawer.hidden = isOpen;
      navToggle.setAttribute("aria-expanded", String(!isOpen));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Category filter buttons
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });

      projectCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  // Lightbox modal
  const lightbox = document.getElementById("lightbox");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxCategory = document.getElementById("lightboxCategory");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxDesc = document.getElementById("lightboxDesc");
  const lightboxSpecs = document.getElementById("lightboxSpecs");
  const lightboxInquire = document.getElementById("lightboxInquire");

  let activeIndex = 0;

  function renderLightbox(index) {
    activeIndex = (index + projectsList.length) % projectsList.length;
    const item = projectsList[activeIndex];
    lightboxImage.src = encodeURI(item.image);
    lightboxImage.alt = item.title;
    lightboxCategory.textContent = item.category;
    lightboxTitle.textContent = item.title;
    lightboxDesc.textContent = item.description;
    lightboxSpecs.innerHTML = item.specs.map((s) => `<li>${s}</li>`).join("");
  }

  function openLightbox(index) {
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  projectCards.forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.dataset.index || 0);
      openLightbox(idx);
    });
  });

  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);
  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => renderLightbox(activeIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => renderLightbox(activeIndex + 1));

  if (lightboxInquire) {
    lightboxInquire.addEventListener("click", () => {
      const item = projectsList[activeIndex];
      const spaceSelect = document.getElementById("spaceType");
      if (spaceSelect) spaceSelect.value = item.inquiryType;
      closeLightbox();
      const contactSection = document.getElementById("contact");
      if (contactSection) contactSection.scrollIntoView({ behavior: "smooth" });
    });
  }

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") renderLightbox(activeIndex - 1);
    if (e.key === "ArrowRight") renderLightbox(activeIndex + 1);
  });

  // Inquiry form -> saves to backend SQLite DB and offers direct Gmail launch
  const inquiryForm = document.getElementById("inquiryForm");
  const formFeedback = document.getElementById("formFeedback");

  if (inquiryForm) {
    inquiryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = document.getElementById("clientName").value.trim();
      const phone = document.getElementById("clientPhone").value.trim();
      const space = document.getElementById("spaceType").value;
      const notes = document.getElementById("clientMessage").value.trim();

      const subject = encodeURIComponent(`Interior Inquiry: ${space} - ${name}`);
      const body = encodeURIComponent(
        `Hello ${ksConfig.businessName},\n\n` +
          `Name: ${name}\n` +
          `Phone: ${phone}\n` +
          `Space: ${space}\n` +
          `Project Notes: ${notes || "Please contact me to discuss my project."}\n`
      );
      const mailtoUrl = `mailto:${ksConfig.gmail}?subject=${subject}&body=${body}`;

      if (window.location.protocol.startsWith("http")) {
        try {
          if (formFeedback) formFeedback.textContent = "Saving your inquiry...";
          const res = await fetch("/api/inquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, phone, spaceType: space, message: notes }),
          });
          if (!res.ok) throw new Error("Failed to save inquiry");
          const saved = await res.json();
          if (formFeedback) {
            formFeedback.innerHTML =
              `Inquiry #${saved.id} saved! We will call you soon, or ` +
              `<a href="${mailtoUrl}" style="text-decoration:underline;font-weight:600;">send via Gmail now</a>.`;
          }
          inquiryForm.reset();
          return;
        } catch {
          // Fall back to opening Gmail directly
        }
      }

      if (formFeedback) {
        formFeedback.textContent = "Opening your email app to send this inquiry to KS Interiors...";
      }
      window.location.href = mailtoUrl;
    });
  }
});
