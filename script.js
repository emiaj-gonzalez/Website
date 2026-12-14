// Same 18 rows as schema.sql: [id, title, year, director, runtime, subgenre, rating, synopsis]
var HUES = [0,200,210,190,10,330,120,260,220,30,20,240,350,40,280,320,50,170];
var M = [
[1,"Psycho",1960,"Alfred Hitchcock",109,"Slasher",8.5,"A woman on the run stops at a quiet motel run by a shy young man and his domineering mother."],
[2,"Alien",1979,"Ridley Scott",117,"Sci-Fi Horror",8.5,"The crew of a mining ship answers a distress call and brings something deadly aboard."],
[3,"The Shining",1980,"Stanley Kubrick",146,"Psychological",8.4,"A winter caretaker and his family are snowed in at a hotel that wants him to stay."],
[4,"The Thing",1982,"John Carpenter",109,"Sci-Fi Horror",8.2,"Researchers in Antarctica find an organism that imitates whoever it kills."],
[5,"The Exorcist",1973,"William Friedkin",122,"Supernatural",8.1,"A mother seeks help from two priests when her young daughter changes in terrifying ways."],
[6,"Rosemary’s Baby",1968,"Roman Polanski",137,"Psychological",8.0,"A pregnant woman suspects her friendly neighbors have plans for her unborn child."],
[7,"Nosferatu",1922,"F. W. Murnau",94,"Gothic",7.9,"A real-estate clerk travels to Transylvania to close a deal with a strange count."],
[8,"Get Out",2017,"Jordan Peele",104,"Social Thriller",7.8,"A young man meets his girlfriend’s family and senses something deeply wrong."],
[9,"Let the Right One In",2008,"Tomas Alfredson",114,"Vampire",7.8,"A bullied boy befriends the strange new girl next door, who only comes out at night."],
[10,"Night of the Living Dead",1968,"George A. Romero",96,"Zombie",7.8,"Strangers barricade themselves in a farmhouse as the dead rise outside."],
[11,"Halloween",1978,"John Carpenter",91,"Slasher",7.7,"On Halloween night, an escaped patient returns to the town where he first killed."],
[12,"The Conjuring",2013,"James Wan",112,"Supernatural",7.5,"Paranormal investigators help a family terrorized by a dark presence in their farmhouse."],
[13,"A Nightmare on Elm Street",1984,"Wes Craven",91,"Slasher",7.4,"Teenagers are stalked in their dreams by a scarred man with a bladed glove."],
[14,"The Texas Chain Saw Massacre",1974,"Tobe Hooper",83,"Slasher",7.4,"Friends on a road trip stumble onto a house of cannibals in rural Texas."],
[15,"Hereditary",2018,"Ari Aster",127,"Psychological",7.3,"After a family death, a household begins to uncover disturbing secrets about its past."],
[16,"Suspiria",1977,"Dario Argento",99,"Supernatural",7.3,"An American dancer joins a European ballet academy hiding a sinister secret."],
[17,"Midsommar",2019,"Ari Aster",148,"Folk Horror",7.1,"A grieving woman joins her boyfriend at a Swedish midsummer festival that turns sinister."],
[18,"The Babadook",2014,"Jennifer Kent",94,"Psychological",6.8,"A widowed mother and her son are haunted by a creature from a children’s book."]
].map(function (r, i) {
  return { id: r[0], title: r[1], year: r[2], dir: r[3], run: r[4], sub: r[5], rating: r[6], syn: r[7], hue: HUES[i], img: "images/" + r[0] + ".jpg" };
});

var SORTS = {
  rating:   ["imdb_rating DESC",  function (a, b) { return b.rating - a.rating; }],
  year_new: ["release_year DESC", function (a, b) { return b.year - a.year; }],
  year_old: ["release_year ASC",  function (a, b) { return a.year - b.year; }],
  runtime:  ["runtime_min DESC",  function (a, b) { return b.run - a.run; }],
  title:    ["title ASC",         function (a, b) { return a.title.localeCompare(b.title); }]
};

var mine = {}, wl = {}, onlyWl = false, cur = null;
var $ = function (id) { return document.getElementById(id); };

var subs = ["All subgenres"].concat(
  Array.from(new Set(M.map(function (m) { return m.sub; }))).sort()
);
$("sub").innerHTML = subs.map(function (s) { return "<option>" + s + "</option>"; }).join("");

function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function sq(s) { return s.replace(/'/g, "''"); }

function render() {
  var q = $("q").value.trim().toLowerCase(), sub = $("sub").value, sort = $("sort").value;

  var list = M.filter(function (m) {
    if (sub !== subs[0] && m.sub !== sub) return false;
    if (onlyWl && !wl[m.id]) return false;
    if (q && (m.title + " " + m.dir).toLowerCase().indexOf(q) < 0) return false;
    return true;
  }).sort(SORTS[sort][1]);

  // Build the equivalent SQL query
  var where = [];
  if (sub !== subs[0]) where.push("subgenre = '" + sq(sub) + "'");
  if (q) where.push("(title LIKE '%" + sq(q) + "%' OR director LIKE '%" + sq(q) + "%')");
  if (onlyWl) where.push("id IN (" + Object.keys(wl).join(", ") + ")");

  $("query").innerHTML =
    '<span class="k">SELECT</span> title, release_year, director, imdb_rating\n' +
    '<span class="k">FROM</span> movies' +
    (where.length ? '\n<span class="k">WHERE</span> ' + esc(where.join("\n  AND ")) : "") +
    '\n<span class="k">ORDER BY</span> ' + SORTS[sort][0] + ";";

  $("count").textContent = list.length + " of " + M.length + " films";
  $("wlN").textContent = Object.keys(wl).length;

  $("grid").innerHTML = list.length ? list.map(function (m) {
    var h = m.hue;
    return '<button class="card" data-id="' + m.id + '">' +
      '<div class="poster" style="background:linear-gradient(170deg,hsl(' + h + ',45%,24%),hsl(' + h + ',50%,6%))">' +
      '<img src="' + m.img + '" alt="" loading="lazy" onload="this.parentNode.classList.add(\'has-img\')" onerror="this.remove()">' +
      '<span class="rank">★ ' + m.rating.toFixed(1) + '</span>' +
      (wl[m.id] ? '<span class="wl">Watchlist</span>' : '') +
      '<div class="t">' + esc(m.title) + '</div><div class="y">' + m.year + '</div></div>' +
      '<div class="meta"><span class="mute">' + esc(m.sub) + '</span><span class="mute">' + m.run + ' min</span></div></button>';
  }).join("") : '<div class="empty">No films match. Clear the search or pick another subgenre.</div>';
}

function openMovie(id) {
  cur = M.filter(function (m) { return m.id === id; })[0];
  $("dT").textContent = cur.title;
  $("dS").textContent = cur.year + " • " + cur.run + " min • " + cur.sub;
  $("dImg").hidden = false;
  $("dImg").src = cur.img;
  $("dP").textContent = cur.syn;
  $("dF").innerHTML =
    "<dt>Director</dt><dd>" + esc(cur.dir) + "</dd>" +
    "<dt>Rating</dt><dd><span class='star'>★ " + cur.rating.toFixed(1) + "</span> / 10</dd>";
  drawRate();
  $("dlg").showModal();
}

function drawRate() {
  var r = mine[cur.id];
  $("dR").textContent = r ? "You gave it " + r + "/10" : "Not rated yet";
  var h = "";
  for (var i = 1; i <= 10; i++) {
    h += '<button data-s="' + i + '" class="' + (r === i ? "on" : "") + '">' + i + '</button>';
  }
  $("dRate").innerHTML = h;
  $("dWl").textContent = wl[cur.id] ? "Remove from watchlist" : "Add to watchlist";
}

$("grid").addEventListener("click", function (e) {
  var c = e.target.closest(".card");
  if (c) openMovie(+c.dataset.id);
});
$("dRate").addEventListener("click", function (e) {
  var s = e.target.dataset.s;
  if (s) { mine[cur.id] = +s; drawRate(); }
});
$("dWl").addEventListener("click", function () {
  if (wl[cur.id]) delete wl[cur.id]; else wl[cur.id] = 1;
  drawRate(); render();
});
$("dClose").addEventListener("click", function () { $("dlg").close(); });
$("dlg").addEventListener("click", function (e) { if (e.target === $("dlg")) $("dlg").close(); });
$("wlBtn").addEventListener("click", function () {
  onlyWl = !onlyWl;
  this.classList.toggle("on", onlyWl);
  this.setAttribute("aria-pressed", onlyWl);
  render();
});
["q", "sub", "sort"].forEach(function (id) { $(id).addEventListener("input", render); });

render();
