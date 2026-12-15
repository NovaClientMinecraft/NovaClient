/* NovaClient help chat — fully local, rule-based helper.
   No network calls, no tracking: answers come from the knowledge base below
   and anything you type is rendered with textContent (never innerHTML). */
(function () {
  "use strict";
  var fab = document.getElementById("chatFab");
  var panel = document.getElementById("chatPanel");
  var log = document.getElementById("chatLog");
  var form = document.getElementById("chatForm");
  var input = document.getElementById("chatInput");
  var closeBtn = document.getElementById("chatClose");
  if (!fab || !panel || !log || !form || !input) return;

  var RULES = [
    { k: ["virus", "safe", "malware", "scan", "trojan", "scam"], a: "NovaClient's launcher was scanned on VirusTotal with 0 detections from 35 security vendors (see the \"Scanned clean\" section on this page for the report hash). The exact SHA-256 of the current download is printed there too, so you can verify your copy. One honest note: the exe is unsigned, so Windows SmartScreen may warn on first run — choose \"More info → Run anyway\"." },
    { k: ["download", "install", "setup", "get the launcher"], a: "Scroll to the download section (or the top button), grab NovaClient.zip, extract it anywhere, and run NovaClient.exe inside. It's a single self-contained build — no Java setup needed. Then sign in with Microsoft and create an installation." },
    { k: ["jar", "mod only", "mods folder", "fabric 26.3 jar"], a: "Use the \"Nova mod for 26.3 (.jar)\" button near the download section. Drop novaclient-V1.2.3.jar straight into a Fabric 26.3 mods folder (requires Fabric API). Both the launcher and the mod are free." },
    { k: ["version", "26.3", "1.21", "minecraft version", "support"], a: "NovaClient supports Fabric installations on Minecraft 26.3 and 1.21.1, including modpacks for those versions. The standalone mod jar on this page targets Fabric 26.3." },
    { k: ["keybind", "controls", "right shift", "menu key", "open menu", "hotkey"], a: "In-game controls: Right Shift or ] opens the Nova menu, H opens the HUD editor, C is the Zoom key (with the Zoom module enabled), and Ctrl+X in the HUD editor turns the selected element off. All binds can be changed in Minecraft's Controls screen under the Nova Client category." },
    { k: ["hud editor", "move hud", "drag", "ctrl+x"], a: "Press H in a world to open the HUD editor. Drag elements to move them, scroll or +/- to resize, R resets the selected element, and Ctrl+X turns it off. Everything saves to your config automatically." },
    { k: ["font", "patrick", "typeface"], a: "Enable the Font Changer module (Utility category), then set its Font setting: Vanilla, Patrick Hand, or Atkinson Hyperlegible. It restyles all Nova HUD and menu text instantly." },
    { k: ["health alert", "low hp", "low health", "hearts warn", "heal"], a: "Enable Health Alert (HUD category) and set \"Warn at or below (hearts)\". Below that threshold it shows a pulsing warning and scans your inventory, recommending the most efficient heal — e.g. a Healing potion over a golden apple when it wastes less." },
    { k: ["armor", "durability"], a: "The Armor HUD module renders your actual worn pieces with exact remaining durability (like 734/1097) and a green→red durability bar for each slot." },
    { k: ["tnt", "timer", "fuse"], a: "The TNT Timer module counts lit TNT near you and shows the nearest fuse countdown in seconds — it turns red under a second." },
    { k: ["media", "spotify", "youtube", "music", "song", "pgup", "page up", "page down", "pgdn"], a: "Enable the Media Player module and it shows what's playing via Windows media sessions. Page Up skips to the next track and Page Down goes to the previous one — this works for Spotify and YouTube Music sessions. Keys only act while the module is enabled." },
    { k: ["zoom"], a: "Enable the Zoom module and hold C to zoom in (the FOV divides while held and restores when you let go). It's also rebindable in Controls." },
    { k: ["attack indicator", "cooldown ring", "crosshair indicator"], a: "The Attack Indicator module replaces the vanilla cooldown display with a segmented ring around your crosshair. Its size (0.5×–2.5×) and colour are settings on the module, and it fills as your attack recharges." },
    { k: ["waypoint"], a: "Enable Waypoints, then use \"Add Waypoint Here\" in its settings to save your position. The HUD shows the nearest waypoint's distance and a direction arrow. \"Clear Waypoints\" removes them all." },
    { k: ["minimap", "map"], a: "The Minimap module draws a small north-up map from surface block colours around you (refreshed every 10 ticks), with you as the white dot and a facing tick." },
    { k: ["modpack", "import mods", "modrinth"], a: "In the launcher: Modpacks installs full packs (Fabric packs get the Nova mod automatically when supported). Mods → Import mods copies your jars in and auto-updates incompatible ones to builds matching the installation, dependencies included." },
    { k: ["mac", "linux", "windows only"], a: "The launcher is Windows 10/11 only for now. The in-game mod jar itself works anywhere Fabric does, including Mac/Linux, via the 26.3 jar download on this page." },
    { k: ["update", "new version", "latest"], a: "Download the latest zip from this page, extract it, and run the new NovaClient.exe. For the mod, swap in the new jar and restart the game — your config and layouts carry over." },
    { k: ["crash", "error", "not working", "broken", "won't open", "wont open", "black screen"], a: "Try in order: 1) fully restart the game/launcher, 2) remove recently added mods (or use a fresh installation), 3) check the newest log in your instance's logs folder for the first ERROR line. If the launcher window itself won't open, make sure you extracted the whole zip (all DLLs must stay next to the exe) and allow it past SmartScreen with \"More info → Run anyway\"." },
    { k: ["free", "cost", "price", "pay"], a: "NovaClient is completely free — launcher and mod. No account, subscription or premium tier." },
    { k: ["search", "find module", "can't find", "cant find"], a: "Open the Nova menu (Right Shift), Modules tab, click the search box at the top-right, and type — the grid filters live. Category pills at the top filter by HUD/Combat/Utility/Performance/World/Media too, and the mouse wheel scrolls the grid." },
    { k: ["menu", "look", "grid", "frost"], a: "The in-game menu is a pink take on the Frost Client layout: category pills, search, and a card grid with icons. Click a card to select it (settings on the right), double-click to toggle it. The BG: BLURRED/CLEAR footer button toggles a transparent background so you can see the world behind the menu." },
    { k: ["stopwatch"], a: "The Stopwatch module starts/stops and resets from its settings actions in the menu (Start/Stop and Reset), and shows elapsed time on the HUD while running." },
    { k: ["totem"], a: "Totem Pops counts totem pop events from nearby players this session and shows the latest pop's player name in gold." },
    { k: ["copy coordinates", "clipboard"], a: "Use the \"Copy Coordinates\" action in the Coordinates module's settings — it copies your current X Y Z to the clipboard, ready to paste anywhere." }
  ];

  var FALLBACK = "I can help with downloads, installation, versions, controls, modules (try the chips below), the HUD editor, fonts, safety scans and troubleshooting. Ask me about any of those — for example: \"how do I open the HUD editor?\"";

  function answerFor(text) {
    var t = (" " + text.toLowerCase() + " ");
    for (var i = 0; i < RULES.length; i++) {
      var keys = RULES[i].k;
      for (var j = 0; j < keys.length; j++) {
        if (t.indexOf(keys[j]) !== -1) return RULES[i].a;
      }
    }
    return FALLBACK;
  }

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "msg " + who;
    div.textContent = text; /* textContent only: user input can never inject markup */
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    return div;
  }

  var greeted = false;
  function greet() {
    if (greeted) return;
    greeted = true;
    addMsg("Hi! I'm the NovaClient helper. Ask me about downloading, modules, controls, the HUD editor, fonts, safety scans — or tap a suggestion below.", "bot");
  }

  function ask(text) {
    var clean = text.trim().slice(0, 200);
    if (!clean) return;
    addMsg(clean, "user");
    var typing = addMsg("…", "bot");
    setTimeout(function () {
      typing.textContent = answerFor(clean);
      log.scrollTop = log.scrollHeight;
    }, 320);
  }

  function setOpen(open) {
    panel.classList.toggle("open", open);
    panel.setAttribute("aria-hidden", open ? "false" : "true");
  panel.inert = !open;
    fab.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      greet();
      setTimeout(function () { input.focus(); }, 60);
    } else {
      fab.focus();
    }
  }

  fab.addEventListener("click", function () {
    setOpen(!panel.classList.contains("open"));
  });
  closeBtn.addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && panel.classList.contains("open")) setOpen(false);
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var value = input.value;
    input.value = "";
    ask(value);
  });
  document.querySelectorAll(".chat-chips button").forEach(function (chip) {
    chip.addEventListener("click", function () {
      ask(chip.getAttribute("data-q") || chip.textContent);
    });
  });
})();
