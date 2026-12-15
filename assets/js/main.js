(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- falling petals ---------- */
  if (!reduced) {
    var canvas = document.getElementById("petals");
    var ctx = canvas.getContext("2d");
    var W, H, petals = [];
    function resize(){
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize(); window.addEventListener("resize", resize);
    function newPetal(startAnywhere){
      return {
        x: Math.random() * W,
        y: startAnywhere ? Math.random() * H : -20,
        s: 5 + Math.random() * 8,
        vy: .35 + Math.random() * .8,
        sway: .6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - .5) * .02,
        a: .25 + Math.random() * .45
      };
    }
    for (var i = 0; i < 30; i++) petals.push(newPetal(true));
    var t = 0;
    (function draw(){
      t += .016;
      ctx.clearRect(0, 0, W, H);
      for (var p of petals) {
        p.y += p.vy;
        p.x += Math.sin(t * p.sway + p.phase) * .7;
        p.rot += p.vr;
        if (p.y > H + 24) { petals[petals.indexOf(p)] = newPetal(false); continue; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = "rgba(240,168,196," + p.a + ")";
        ctx.beginPath();
        ctx.ellipse(0, 0, p.s, p.s * .62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,224,238," + (p.a * .7) + ")";
        ctx.beginPath();
        ctx.ellipse(-p.s * .25, -p.s * .18, p.s * .42, p.s * .26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(draw);
    })();
  }

  /* ---------- marquee ---------- */
  var names = ["Combat Analytics","Keystrokes","Armor HUD","TNT Timer","Waypoints","Minimap","Stopwatch","Health Alert","Font Changer","Media Player","Totem Pops","Tick Graph","Item Tracker","Session Stats","Zoom","Coordinates","Ping","CPS","Protection","Inspector","MLG Cobweb","Custom Crosshair","Attack Indicator","Inventory Blur"];
  var track = document.getElementById("marqueeTrack");
  var html = "";
  for (var r = 0; r < 2; r++) {
    for (var n of names) html += "<span><i>✿</i>" + n + "</span>";
  }
  track.innerhtml = html;

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: .12 });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add("in"); });
  }

  /* ---------- counters ---------- */
  function animateCount(el){
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduced) { el.textContent = target; return; }
    var start = null;
    function step(ts){
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / 1300);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { animateCount(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: .4 });
    counters.forEach(function(el){ cio.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- hero tilt ---------- */
  var wrap = document.getElementById("shotWrap");
  var shot = document.getElementById("heroShot");
  if (wrap && shot && !reduced && window.matchMedia("(pointer: fine)").matches) {
    wrap.addEventListener("mousemove", function(e){
      var r = wrap.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - .5;
      var dy = (e.clientY - r.top) / r.height - .5;
      shot.style.transform = "rotateY(" + (dx * 5) + "deg) rotateX(" + (-dy * 4) + "deg)";
    });
    wrap.addEventListener("mouseleave", function(){
      shot.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  /* ---------- gallery ---------- */
  var galImg = document.getElementById("galImg");
  var galCap = document.getElementById("galCap");
  document.querySelectorAll(".gal-tab").forEach(function(btn){
    btn.addEventListener("click", function(){
      document.querySelectorAll(".gal-tab").forEach(function(b){
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      galImg.classList.add("fading");
      setTimeout(function(){
        galImg.src = btn.getAttribute("data-img");
        galCap.innerHTML = btn.getAttribute("data-cap");
        galImg.onload = function(){ galImg.classList.remove("fading"); };
        setTimeout(function(){ galImg.classList.remove("fading"); }, 450);
      }, 180);
    });
  });

  /* ---------- module explorer (live preview) ---------- */
  var MODULES = [
    ["Combat Analytics","Combat","⚔"],["Combo Counter","Combat","✕"],["Waypoints","HUD","◎"],
    ["Armor HUD","HUD","⛨"],["Health Alert","HUD","♥"],["TNT Timer","HUD","✹"],
    ["Minimap","HUD","▦"],["Stopwatch","HUD","◷"],["Item Tracker","HUD","◆"],
    ["Keystrokes","HUD","▦"],["Coordinates","HUD","⌖"],["Ping","HUD","≋"],
    ["CPS Counter","HUD","☞"],["Potion Effects","HUD","⚗"],["Direction","HUD","➤"],
    ["Session Stats","HUD","⌛"],["Tick Graph","Performance","▥"],["Memory & GC","Performance","▤"],
    ["FPS Display","Performance","▥"],["Frame Time","Performance","◔"],["Font Changer","Utility","Aa"],
    ["Media Player","Media","♪"],["Zoom","Utility","⊕"],["Fullbright","Utility","☀"],
    ["Toggle Sprint","Utility","➤"],["Toggle Sneak","Utility","⬇"],["Weather Changer","Utility","☁"],
    ["Protection","Combat","⛨"],["Reach Display","Combat","✦"],["Target HUD","Combat","◎"],
    ["Attack Indicator","Combat","◉"],["Totem Pops","Combat","✚"],["Inspector","Utility","⌕"],
    ["Cooldowns","HUD","❄"],["MLG Cobweb","Utility","⌄"],["Fishing Marker","HUD","⚓"]
  ];
  var expGrid = document.getElementById("expGrid");
  var expPills = document.getElementById("expPills");
  var expSearch = document.getElementById("expSearch");
  var activeCat = "All";
  var enabledSet = {};
  ["Combat Analytics","Keystrokes","Coordinates","FPS Display"].forEach(function(n){ enabledSet[n] = true; });

  var cats = ["All"];
  MODULES.forEach(function(m){ if (cats.indexOf(m[1]) === -1) cats.push(m[1]); });
  cats.forEach(function(cat){
    var b = document.createElement("button");
    b.className = "pill" + (cat === "All" ? " active" : "");
    b.textContent = cat;
    b.addEventListener("click", function(){
      activeCat = cat;
      expPills.querySelectorAll(".pill").forEach(function(p){ p.classList.remove("active"); });
      b.classList.add("active");
      renderExplorer();
    });
    expPills.appendChild(b);
  });

  function renderExplorer(){
    var q = (expSearch.value || "").toLowerCase();
    var shown = MODULES.filter(function(m){
      var catOk = activeCat === "All" || m[1] === activeCat;
      var qOk = !q || m[0].toLowerCase().indexOf(q) !== -1 || m[1].toLowerCase().indexOf(q) !== -1;
      return catOk && qOk;
    });
    if (!shown.length) {
      expGrid.innerHTML = '<div class="exp-empty">No modules match — try another search 🌸</div>';
      return;
    }
    expGrid.innerHTML = "";
    shown.forEach(function(m){
      var on = !!enabledSet[m[0]];
      var card = document.createElement("button");
      card.type = "button";
      card.className = "mod-card" + (on ? " on" : "");
      card.setAttribute("aria-pressed", on ? "true" : "false");
      card.setAttribute("aria-label", m[2] + " " + m[0] + " " + m[1].toUpperCase() + " " + (on ? "ON" : "OFF") + ", module preview toggle");
      function field(cls, text, hidden){
        var s = document.createElement("span");
        s.className = cls;
        s.textContent = text;
        if (hidden) s.setAttribute("aria-hidden", "true");
        return s;
      }
      card.appendChild(field("gic", m[2], false));
      card.appendChild(field("mn", m[0], false));
      card.appendChild(field("mc", m[1], false));
      card.appendChild(field("st", on ? "ON" : "OFF", false));
      card.addEventListener("click", function(){
        enabledSet[m[0]] = !enabledSet[m[0]];
        renderExplorer();
      });
      expGrid.appendChild(card);
    });
  }
  expSearch.addEventListener("input", renderExplorer);
  renderExplorer();

  /* ---------- download toast ---------- */
  var toast = document.getElementById("toast");
  var toastName = document.getElementById("toastName");
  var toastTimer = null;
  document.querySelectorAll("a[download]").forEach(function(a){
    a.addEventListener("click", function(){
      var href = a.getAttribute("href") || "";
      toastName.textContent = href.split("/").pop().split("?")[0];
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function(){ toast.classList.remove("show"); }, 4200);
    });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
