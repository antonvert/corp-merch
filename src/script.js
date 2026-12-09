(function(){
 if(window.SwarmLeadMetrics)return;
 const cluster=(path,domain)=>{
  let p;try{p=decodeURIComponent(path).toLowerCase();}catch{p=path.toLowerCase();}
  if(/^\/(?:[a-z]{2}\/)?$/.test(p))return'Главная';
  if(['eventpartner.ge','usaeventpartner.com'].includes(domain))return /merch|giveaway|event-kits|apparel/.test(p)?'Event Merch':'Event Услуги';
  if(/\/hr(?:\/|$)|welcome|onboard|employee|staff|office-merch|hackathon|new-year|christmas|summer-corporate/.test(p))return'HR';
  if(/\/events?(?:\/|-)|conference|exhibiti|trade-show|igaming-merchandise|\/venues?\//.test(p))return'Event Merch';
  if(/printing|branding-options|\/methods?\/|embroid|engrav|silkscreen|sublimat|screen-vs|dtf/.test(p))return'Нанесение';
  if(/\/products?\/|\/types?\/|\/bundles?\/|gift-sets|t-shirts|hoodies|bottles|lanyards|notebooks|\/materials\//.test(p))return'Товары';
  if(/\/cities\/|\/regions?\/|\/countries\/|local-merch|region-compare/.test(p))return'География';
  if(/privacy|terms|policy|site-map|library|contact/.test(p))return'Служебные страницы';
  return'Страницы без определённой темы';
 };
 const context=()=>({site_domain:window.location.hostname.replace(/^www\./,''),page_path:(window.location.pathname||'/'),page_location:(window.location.origin||'')+(window.location.pathname||'/'),page_language:(document.documentElement?.lang||'en').split('-')[0],page_cluster:window.SWARM_ANALYTICS_CONFIG?.pageTopics?.[(window.location.pathname||'/')]||cluster((window.location.pathname||'/'),window.location.hostname.replace(/^www\./,''))});
 const seen=new Set();let lastLead=0;
 window.SwarmLeadMetrics={cluster,context,prepare(event,details={}){
  if(event==='form_submit')return null;
  if(event==='click_messenger'&&details.messenger==='telegram')event='click_telegram';
  if(event==='generate_lead'){
   const id=details.request_id;if(id){if(seen.has(id))return null;seen.add(id);}else{const now=Date.now();if(now-lastLead<1000)return null;lastLead=now;}
  }
  const safe={};for(const[k,v]of Object.entries(details))if(['lead_source','messenger','http_status','request_id','page_context','event_label','label','page'].includes(k)&&['string','number'].includes(typeof v))safe[k]=String(v).slice(0,100);
  if(new URLSearchParams((window.location.search||'')).get('swarm_test')==='1'&&['generate_lead','click_email','click_telegram'].includes(event))event='swarm_test_'+event;
  return{event,params:{...context(),...safe}};
 },bindContacts(send){
  if(window.__swarmContactsMounted)return;window.__swarmContactsMounted=true;
  document.addEventListener('click',event=>{const a=event.target?.closest?.('a[href]');if(!a)return;const href=a.getAttribute('href')||'';if(/^mailto:/i.test(href))send('click_email');else if(/^https?:\/\/(?:www\.)?t\.me\//i.test(href))send('click_telegram',{messenger:'telegram'});});
 }};
})();






  // Send a clean page address; campaign labels are separate from contact/form query strings.
  function analyticsContext() {
    const context = {
      page_location: location.origin + location.pathname,
      page_referrer: '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    };
    try { const ref = new URL(document.referrer); context.page_referrer = ref.origin + ref.pathname; } catch (_) {}
    const query = new URLSearchParams(location.search);
    for (const [utm, field] of Object.entries({utm_source:'campaign_source', utm_medium:'campaign_medium', utm_campaign:'campaign_name', utm_content:'campaign_content', utm_term:'campaign_term'})) {
      const value = query.get(utm);
      if (value && /^[a-zA-Z0-9_. -]{1,100}$/.test(value) && !/\d{7}/.test(value)) context[field] = value;
    }
    if (query.get('codex_test') === 'seo_20261107') { context.debug_mode = true; context.test_run = 'seo_20261107'; }
    return context;
  }
  function analyticsPage() {
    return {site: location.hostname.replace(/^www\./, ''), language: document.documentElement.lang || 'en', page_path: location.pathname};
  }
(() => {
  const productionHosts = ["corp-merch.eu", "www.corp-merch.eu"];
  const isProductionHost = productionHosts.includes(window.location.hostname);
  const consentKey = "corp_merch_analytics_consent_v1";
  const measurementId = document
    .querySelector('meta[name="ga4-measurement-id"]')
    ?.getAttribute("content")
    ?.trim();

  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function gtag() {
      window.dataLayer.push(arguments);
    };

  let analyticsEnabled = false;
  let analyticsLoaded = false;
  const validMeasurementId = /^G-[A-Z0-9]{6,}$/.test(measurementId || "");

  const readConsent = () => {
    try { return window.localStorage.getItem(consentKey); } catch { return null; }
  };

  const writeConsent = (value) => {
    try { window.localStorage.setItem(consentKey, value); } catch { /* Analytics remains optional. */ }
  };

  const enableAnalytics = () => {
    if (!isProductionHost || !validMeasurementId || analyticsEnabled) return;
    analyticsEnabled = true;
    window["ga-disable-" + measurementId] = false;
    window.gtag("consent", "update", { analytics_storage: "granted" });
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    window.gtag("consent", "update", { analytics_storage: "granted" });
    const analyticsScript = document.createElement("script");
    analyticsScript.async = true;
    analyticsScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.append(analyticsScript);
    window.gtag("js", new Date());
    window.gtag("config", measurementId, { ...analyticsContext(), anonymize_ip: true });
  };

  const mountConsent = (settings = false) => {
    if (document.querySelector(".analytics-consent")) return;
    if (!isProductionHost || !validMeasurementId) return;
    const stored = readConsent();
    if (stored === "granted") { enableAnalytics(); if (!settings) return; }
    if (stored === "denied" && !settings) return;

    const banner = document.createElement("aside");
    banner.className = "analytics-consent";
    banner.setAttribute("aria-label", "Analytics preferences");
    banner.innerHTML = '<div><strong>Optional analytics</strong><p>Anonymous usage data helps us improve the site. It is never combined with form details.</p></div><div class="analytics-consent__actions"><button type="button" data-analytics-consent="denied">No thanks</button><button type="button" data-analytics-consent="granted">Allow analytics</button></div>';
    banner.addEventListener("click", (event) => {
      const choice = event.target.closest("[data-analytics-consent]")?.dataset.analyticsConsent;
      if (!choice) return;
      writeConsent(choice);
      if (choice === "granted") enableAnalytics();
      else {
        analyticsEnabled = false;
        window["ga-disable-" + measurementId] = true;
        window.gtag("consent", "update", { analytics_storage: "denied" });
        for (const part of document.cookie.split(';')) {
          const name = part.split('=')[0].trim();
          if (!/^_ga(?:_|$)/.test(name)) continue;
          for (const domain of ['', location.hostname, '.' + location.hostname]) document.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '');
        }
      }
      banner.remove();
    });
    document.body.append(banner);
  };

  const pushEvent = (event, details = {}) => {
    const tracked=window.SwarmLeadMetrics.prepare(event,details);if(!tracked)return;event=tracked.event;details=tracked.params;
    const safeDetails = Object.fromEntries(
      Object.entries(details).filter(([, value]) => typeof value === "string" && value.length <= 100)
    );
    if (analyticsEnabled) {
      window.gtag("event", event, { ...analyticsPage(), ...safeDetails });
    } else if (!isProductionHost) {
      window.dataLayer.push({ event, ...safeDetails });
    }
  };

  window.SwarmLeadMetrics.bindContacts(pushEvent);

const normalizedEventName = (name) => ({
    telegram_click: "click_messenger",
    email_click: "click_email",
    phone_click: "click_phone",
    booking_click: "click_booking"
  }[name] || name);

  const menuButton = document.querySelector("[data-menu-toggle]");
  const menu = document.querySelector("[data-menu]");
  const closeMenu = () => {
    if (!menuButton || !menu) return;
    menuButton.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };

  menuButton?.addEventListener("click", () => {
    const willOpen = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(willOpen));
    menu?.classList.toggle("is-open", willOpen);
    document.body.classList.toggle("menu-open", willOpen);
  });

  menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.querySelectorAll("[data-event]").forEach((element) => {
    element.addEventListener("click", () => {
      const eventName = normalizedEventName(element.dataset.event);
      if(['click_email','click_messenger','click_telegram'].includes(eventName))return;
      pushEvent(eventName, {
        event_label: (element.dataset.eventLabel || element.textContent.trim()).slice(0, 100),
        messenger: eventName === "click_messenger" ? "telegram" : ""
      });
    });
  });

  const observedEvents = new Set();
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const eventName = entry.target.dataset.observeEvent;
          if (entry.isIntersecting && eventName && !observedEvents.has(eventName)) {
            observedEvents.add(eventName);
            pushEvent(eventName);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    document.querySelectorAll("[data-observe-event]").forEach((element) => observer.observe(element));
  }

  const stickyCta = document.querySelector(".mobile-sticky-cta");
  const briefSection = document.querySelector("#brief");
  const heroSection = document.querySelector(".hero");
  if (stickyCta && briefSection && heroSection && "IntersectionObserver" in window) {
    const visibleSections = new Set();
    const stickyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleSections.add(entry.target);
          else visibleSections.delete(entry.target);
        });
        stickyCta.classList.toggle("is-hidden", visibleSections.size > 0);
      },
      { threshold: 0.08 }
    );
    stickyObserver.observe(heroSection);
    stickyObserver.observe(briefSection);
  }

  mountConsent();
  if (isProductionHost) {
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.className = 'analytics-settings';
    settings.textContent = document.documentElement.lang === 'ru' ? 'Настройки аналитики' : document.documentElement.lang === 'ka' ? 'ანალიტიკის პარამეტრები' : 'Analytics preferences';
    settings.addEventListener('click', () => mountConsent(true));
    (document.querySelector('footer') || document.body).appendChild(settings);
  }

  const form = document.querySelector("[data-lead-form]");
  if (!form) return;

  const status = form.querySelector("[data-form-status]");
  const submitButton = form.querySelector("[data-submit-button]");
  const startedAt = form.querySelector("[data-started-at]");
  const pageContext = form.querySelector('[name="page"]')?.value || "homepage";
  let formStarted = false;
  let submitting = false;

  const resetStartedAt = () => {
    if (startedAt) startedAt.value = String(Date.now());
  };
  resetStartedAt();

  form.addEventListener("input", () => {
    if (formStarted) return;
    formStarted = true;
    pushEvent("form_start", { page_context: pageContext });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;
    status.textContent = "";
    status.className = "form-status";
    form.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));

    if (!form.checkValidity()) {
      const invalid = form.querySelector(":invalid");
      invalid?.setAttribute("aria-invalid", "true");
      invalid?.focus();
      status.textContent = "Please complete the required fields and confirm the privacy checkbox.";
      status.classList.add("is-error");
      return;
    }

    const payload = Object.fromEntries(new FormData(form).entries());
    payload.sourcePage=location.pathname;payload.cluster=window.SwarmLeadMetrics.context().page_cluster;
    payload.consent = Boolean(payload.consent);
    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Sending…";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || result.ok !== true) {
        if (result.code === "destination_not_configured") {
          throw new Error("Lead delivery is not connected in this preview. Please use Telegram or email.");
        }
        if (response.status === 429) {
          throw new Error("Please wait a minute before sending another brief.");
        }
        throw new Error(result.message || "We could not send the brief. Please try Telegram or email instead.");
      }

      pushEvent("form_submit", { page_context: pageContext });
      pushEvent("generate_lead", { page_context: pageContext, lead_source: "contact_form" });
      form.reset();
      formStarted = false;
      resetStartedAt();
      status.textContent = "Thank you — your brief is on its way. We will get back to you shortly.";
      status.classList.add("is-success");
    } catch (error) {
      status.textContent = error.message;
      status.classList.add("is-error");
    } finally {
      submitting = false;
      submitButton.disabled = false;
      submitButton.innerHTML = 'Send Your Brief <span aria-hidden="true">↗</span>';
    }
  });
})();
