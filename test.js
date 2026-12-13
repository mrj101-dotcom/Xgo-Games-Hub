// Xgo Games Hub tests — jsdom, 0 JS errors expected
const fs = require("fs");
const { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; console.log("PASS", name); } else { fail++; console.log("FAIL", name); } }
const html = fs.readFileSync(__dirname + "/index.html", "utf8");
const errors = [];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true,
  url: "http://localhost/new-projects-xgo/xgo-games-hub/index.html",
  virtualConsole: new (require("jsdom").VirtualConsole)().on("jsdomError", e => errors.push(e)) });
const { window } = dom, d = window.document;
setTimeout(() => {
  try {
    check("title is Xgo Games Hub", d.title === "Xgo Games Hub");
    check("__xgo exposed", !!window.__xgo);
    check("4 games defined", window.__xgo.GAMES.length === 4);
    check("4 cards rendered", d.querySelectorAll("#gameGrid .card").length === 4);
    check("all 4 titles present", ["Ned Kelly", "Coastal Legends", "Marlin Cay Rescue", "Outback Dash"].every(t => d.getElementById("gameGrid").textContent.includes(t)));
    check("versions shown", d.getElementById("gameGrid").textContent.includes("v100.0") && d.getElementById("gameGrid").textContent.includes("v101.0") && d.getElementById("gameGrid").textContent.includes("v1.0.0"));
    check("levels/missions shown", d.getElementById("gameGrid").textContent.includes("10 missions") && d.getElementById("gameGrid").textContent.includes("6 levels"));
    check("controls shown", d.getElementById("gameGrid").textContent.includes("Controls:"));
    // Play links are relative and point at the real game files, not copies
    const links = Array.from(d.querySelectorAll("#gameGrid .play")).map(a => a.getAttribute("href"));
    check("4 Play links", links.length === 4);
    check("Ned Kelly link", links[0] === "../../ai-products-for-sale/fps-game-engine/fps-game.html");
    check("Coastal Legends link", links[1] === "../../ai-products-for-sale/coastal-legends/game.html");
    check("Marlin Cay link", links[2] === "../../ai-products-for-sale/indie-game-studio/game.html");
    check("Outback Dash link", links[3] === "../xgo-outback-dash/index.html");
    check("no absolute game links", links.every(h => !h.startsWith("http") && !h.startsWith("/")));
    // the linked files really exist on disk
    const path = require("path");
    check("linked files exist", links.every(h => fs.existsSync(path.resolve(__dirname, h))));
    // search filter
    d.getElementById("searchInput").value = "Marlin";
    d.getElementById("searchInput").dispatchEvent(new window.Event("input", { bubbles: true }));
    check("search Marlin filters to 1", d.querySelectorAll("#gameGrid .card").length === 1);
    d.getElementById("searchInput").value = "zzz-no-match";
    d.getElementById("searchInput").dispatchEvent(new window.Event("input", { bubbles: true }));
    check("no-match shows empty message", d.getElementById("emptyMsg").hidden === false);
    d.getElementById("searchInput").value = "";
    d.getElementById("searchInput").dispatchEvent(new window.Event("input", { bubbles: true }));
    check("search cleared restores 4", d.querySelectorAll("#gameGrid .card").length === 4);
    // genre filter
    const racing = d.querySelector('[data-genre="Racing"]'); racing.click();
    check("Racing filter shows 1", d.querySelectorAll("#gameGrid .card").length === 1 && d.querySelector("#gameGrid .card").textContent.includes("Outback Dash"));
    const all = d.querySelector('[data-genre="all"]'); all.click();
    check("All filter restores 4", d.querySelectorAll("#gameGrid .card").length === 4);
    // favourites
    check("favourites empty initially", d.getElementById("favEmpty").hidden === false);
    d.querySelector('[data-fav="marlin-cay"]').click();
    check("favourite adds 1", d.querySelectorAll("#favGrid .card").length === 1);
    check("fav count stat is 1", d.getElementById("statFavs").textContent === "1");
    check("favourite persists in localStorage", (window.localStorage.getItem("xgo-games-hub-favs") || "").includes("marlin-cay"));
    d.querySelector('#favGrid [data-fav="marlin-cay"]').click();
    check("unfavourite removes it", d.querySelectorAll("#favGrid .card").length === 0);
    // coming soon
    check("3 coming-soon items", window.__xgo.COMING.length === 3 && d.querySelectorAll("#comingList .coming").length === 3);
    check("coming soon has no Play links", d.querySelectorAll("#comingList .play").length === 0);
    // bottom nav
    d.getElementById("navAbout").click();
    check("About view shows", d.getElementById("view-about").classList.contains("active"));
    d.getElementById("navFavs").click();
    check("Favourites view shows", d.getElementById("view-favs").classList.contains("active"));
    d.getElementById("navHome").click();
    check("Home view shows", d.getElementById("view-home").classList.contains("active"));
    // stats
    check("stat games = 4", d.getElementById("statGames").textContent === "4");
    check("stat levels = 30", d.getElementById("statLevels").textContent === "30");
    // no external resources
    check("no external scripts/images", !/src="https?:|href="https?:|@import/.test(html));
    check("no JS errors", errors.length === 0);
    if (errors.length) console.log("JS errors:", errors.map(e => String(e && e.message || e)));
  } catch (e) { fail++; console.log("FAIL exception", e.message); }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}, 300);
