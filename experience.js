(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const controls = document.querySelector(".concept-controls");
  const art = document.querySelector(".hero-art");
  const conceptButtons = [...document.querySelectorAll("[data-concept]")];
  const preview = $("concept-preview");
  const concepts = {
    business: {label:"Business website",brand:"YOUR BUSINESS",tag:"MADE FOR YOUR CUSTOMERS",heading:"Make your business stand out.",cta:"Get a quote ↗",features:["Services","Enquiries","Contact"]},
    clinic: {label:"Clinic website",brand:"YOUR CLINIC",tag:"CARE THAT PUTS PEOPLE FIRST",heading:"Care made easier to access.",cta:"Request appointment ↗",features:["Doctors","Bookings","Location"]},
    industrial: {label:"Industrial website",brand:"YOUR ENGINEERING CO.",tag:"BUILT FOR B2B CUSTOMERS",heading:"Showcase your industrial capability.",cta:"Request quotation ↗",features:["Products","Datasheets","RFQ"]}
  };
  const motionAllowed = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function selectConcept(key) {
    if (!Object.prototype.hasOwnProperty.call(concepts, key)) return;
    const item = concepts[key];
    art.dataset.theme = key;
    $("concept-label").textContent = item.label;
    $("concept-brand").textContent = item.brand + ".";
    $("concept-tag").textContent = item.tag;
    $("concept-heading").textContent = item.heading;
    $("concept-cta").textContent = item.cta;
    item.features.forEach((text, index) => $("concept-feature-" + (index+1)).textContent = text);
    conceptButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.concept === key)));
    preview.classList.remove("concept-switch");
    if (motionAllowed()) {
      void preview.offsetWidth;
      preview.classList.add("concept-switch");
    }
  }
  if (controls && art && preview && conceptButtons.length) {
    controls.hidden = false;
    conceptButtons.forEach(button => button.addEventListener("click", () => selectConcept(button.dataset.concept)));
    preview.addEventListener("animationend", event => {
      if (event.animationName === "conceptSlide") preview.classList.remove("concept-switch");
    });
  }
  const modal = $("project-modal");
  const projects = {
    resume: {title:"TheResumeRocket",type:"LIVE INDEPENDENT PROJECT",graphic:"Build a stronger resume.",description:"An independent interactive web application for resume creation and job-description matching.",features:["ATS feedback and keyword matching","Resume builder and document export","Responsive web app experience"],url:"https://theresumerocket.com/",external:true},
    studio: {title:"Nithya Website Creator",type:"LIVE STUDIO WEBSITE",graphic:"A website that connects.",description:"Our own business website, designed to demonstrate a clear customer journey from services to a quote request.",features:["Responsive one-page experience","Interactive service and project previews","Package selection and WhatsApp enquiry flow"],url:"#home",external:false}
  };
  if (modal && typeof modal.showModal === "function") {
    let opener = null;
    let navigating = false;
    const modalLink = $("project-link");
    const closeBtn = $("project-close");
    function openProject(key, from) {
      if (!Object.prototype.hasOwnProperty.call(projects,key)) return;
      const item = projects[key];
      opener = from;
      navigating = false;
      $("project-title").textContent = item.title;
      $("project-eyebrow").textContent = item.type;
      $("project-graphic").textContent = item.graphic;
      $("project-description").textContent = item.description;
      $("project-visual").classList.toggle("studio", key === "studio");
      $("project-features").replaceChildren(...item.features.map(text => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
      }));
      modalLink.href = item.url;
      if (item.external) { modalLink.target = "_blank"; modalLink.rel = "noopener"; }
      else { modalLink.removeAttribute("target"); modalLink.removeAttribute("rel"); }
      modal.showModal();
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }
    document.querySelectorAll("[data-project]").forEach(link => {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", event => {
        const key = link.dataset.project;
        if (!projects[key]) return;
        event.preventDefault();
        openProject(key, link);
      });
    });
    closeBtn.addEventListener("click", () => modal.close());
    modal.addEventListener("click", event => {
      if (event.target !== modal) return;
      const rect = modal.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
    });
    modal.addEventListener("close", () => {
      document.body.style.overflow = "";
      if (!navigating && opener && document.contains(opener)) opener.focus({preventScroll:true});
      opener = null;
      navigating = false;
    });
    function closeForNavigation() {
      navigating = true;
      modal.close();
      document.body.style.overflow = "";
    }
    $("modal-quote").addEventListener("click", closeForNavigation);
    modalLink.addEventListener("click", () => {
      if (modalLink.getAttribute("href") === "#home") closeForNavigation();
    });
  }
  if ("IntersectionObserver" in window && motionAllowed()) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("reveal-in");
        observer.unobserve(entry.target);
      });
    }, {threshold:0.12});
    document.querySelectorAll(".service-grid,.work-grid,.pricing-grid").forEach(group => {
      [...group.children].forEach((card,i) => {
        card.style.setProperty("--reveal-delay", (i*65)+"ms");
        observer.observe(card);
      });
    });
  }
  const links = [...document.querySelectorAll("#site-menu a[href^='#']")];
  const sections = links.map(link => ({link, section:document.getElementById(link.hash.slice(1))})).filter(x => x.section);
  let ticking = false;
  function updateNav() {
    ticking = false;
    let active = null;
    for (const item of sections) if (item.section.getBoundingClientRect().top <= 145) active = item;
    for (const item of sections) {
      if (item === active) item.link.setAttribute("aria-current", "location");
      else item.link.removeAttribute("aria-current");
    }
  }
  function scheduleNav() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(updateNav);
  }
  if (sections.length) {
    window.addEventListener("scroll", scheduleNav, {passive:true});
    window.addEventListener("resize", scheduleNav);
    updateNav();
  }
})();
