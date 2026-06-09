(function() {
  var data = window.ALBUM_DATA;
  if (!data || !data.years) return;

  // =========== ELEMENTS ===========
  var coverPhoto = document.getElementById('coverPhoto');
  var treeSection = document.getElementById('treeSection');
  var treeSvg = document.getElementById('treeSvg');
  var photoLayer = document.getElementById('photoLayer');
  var fallStage = document.getElementById('fallStage');
  var splashLayer = document.getElementById('splashLayer');
  var fragmentLayer = document.getElementById('fragmentLayer');
  var birdStage = document.getElementById('birdStage');
  var birdSvg = document.getElementById('birdSvg');
  var bloom = document.getElementById('bloom');
  var bloomYear = bloom.querySelector('.bloom-year');
  var bloomMedia = bloom.querySelector('.bloom-media');
  var bloomDesc = bloom.querySelector('.bloom-desc');
  var particleCanvas = document.getElementById('particlesCanvas');
  var ctx = particleCanvas.getContext('2d');

  // =========== DATA ===========
  var allItems = [];
  data.years.forEach(function(y) {
    y.items.forEach(function(item) {
      allItems.push({ file: item.file, type: item.type, description: item.description, year: y.year });
    });
  });
  var fileToIndex = {};
  allItems.forEach(function(item, i) { fileToIndex[item.file] = i; });

  coverPhoto.src = 'photos/' + encodeURI(data.coverPhoto);
  coverPhoto.alt = data.title;

  var sortedYears = data.years.slice().sort(function(a, b) {
    var na = a.year === 'Early 2000s' ? 2001 : parseInt(a.year, 10);
    var nb = b.year === 'Early 2000s' ? 2001 : parseInt(b.year, 10);
    return na - nb;
  });

  // =========== SVG TREE DIMENSIONS ===========
  var SVG_W = 1200;
  var YEAR_BAND = 220;
  var TOP_PAD = 220;
  var BOT_PAD = 480;
  var SVG_H = TOP_PAD + sortedYears.length * YEAR_BAND + BOT_PAD;
  var CX = SVG_W / 2;

  treeSvg.setAttribute('viewBox', '0 0 ' + SVG_W + ' ' + SVG_H);
  treeSvg.setAttribute('preserveAspectRatio', 'xMidYMin meet');

  var svgNS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs) { var e = document.createElementNS(svgNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }

  // =========== TRUNK ===========
  var lastBandBot = TOP_PAD + sortedYears.length * YEAR_BAND;
  var rTop = SVG_H - 280;
  var rootY = SVG_H - 50;

  // Root flares
  treeSvg.appendChild(el('path', {d:'M'+(CX-16)+','+rTop+' Q'+(CX-38)+','+(SVG_H-150)+' '+(CX-58)+','+rootY+' Q'+(CX-28)+','+(SVG_H-120)+' '+(CX-12)+','+(SVG_H-190)+' Z', class:'trunk-main'}));
  treeSvg.appendChild(el('path', {d:'M'+(CX+16)+','+rTop+' Q'+(CX+38)+','+(SVG_H-150)+' '+(CX+58)+','+rootY+' Q'+(CX+28)+','+(SVG_H-120)+' '+(CX+12)+','+(SVG_H-190)+' Z', class:'trunk-main'}));

  // Trunk body
  var td = 'M'+(CX-18)+','+(SVG_H-20);
  td += ' Q'+(CX-16)+','+(SVG_H-80)+' '+(CX-15)+','+rTop;
  td += ' Q'+(CX-11)+','+((rTop+lastBandBot)/2)+' '+(CX-7)+','+lastBandBot;
  td += ' L'+(CX+7)+','+lastBandBot;
  td += ' Q'+(CX+11)+','+((rTop+lastBandBot)/2)+' '+(CX+15)+','+rTop;
  td += ' Q'+(CX+16)+','+(SVG_H-80)+' '+(CX+18)+','+(SVG_H-20)+' Z';
  treeSvg.appendChild(el('path', {d:td, class:'trunk-main'}));

  // Bark lines
  for (var bi = 0; bi < 7; bi++) {
    var bx = CX - 13 + bi * 5;
    if (bx >= CX - 3 && bx <= CX + 3) continue;
    treeSvg.appendChild(el('path', {d:'M'+bx+','+(rTop+40)+' Q'+(bx+(bi-3)*3)+','+((rTop+lastBandBot)/2)+' '+(bx+(bi-3)*1.5)+','+lastBandBot, stroke:'rgba(0,0,0,0.07)', 'stroke-width':'0.6', fill:'none'}));
  }

  // =========== BRANCHES + PHOTO HANGERS ===========
  var hangerRefs = [];

  function bezPoint(x1, y1, cx, cy, x2, y2, t) {
    var mt = 1 - t;
    return {
      x: mt*mt*x1 + 2*mt*t*cx + t*t*x2,
      y: mt*mt*y1 + 2*mt*t*cy + t*t*y2
    };
  }

  // ===== ANIMAL FACTORIES =====
  function addMonkey(x, y, side) {
    var flip = side === 'left' ? -1 : 1;
    var wrapper = el('g', {transform:'translate('+x+','+y+') scale('+(-flip)+',1)'});
    var g = el('g', {class:'tree-animal monkey'});
    // Tail curling around branch above
    g.appendChild(el('path', {d:'M-6,0 Q-14,-12 -10,-22 Q-6,-28 0,-26', stroke:'#5c3d2e', 'stroke-width':'3', fill:'none', 'stroke-linecap':'round'}));
    // Body
    g.appendChild(el('ellipse', {cx:'0',cy:'10',rx:'9',ry:'12',fill:'#6b4c36'}));
    // Head
    g.appendChild(el('circle', {cx:'4',cy:'-4',r:'8',fill:'#7a5740'}));
    // Face
    g.appendChild(el('circle', {cx:'6',cy:'-2',r:'5',fill:'#c9a87c'}));
    // Eyes
    g.appendChild(el('circle', {cx:'4',cy:'-3',r:'1.3',fill:'#1a1a1a'}));
    g.appendChild(el('circle', {cx:'8',cy:'-3',r:'1.3',fill:'#1a1a1a'}));
    // Nose/mouth
    g.appendChild(el('circle', {cx:'6',cy:'0',r:'0.8',fill:'#1a1a1a'}));
    g.appendChild(el('path', {d:'M5,1 Q6,2.5 7,1', stroke:'#1a1a1a', 'stroke-width':'0.6', fill:'none'}));
    // Ears
    g.appendChild(el('circle', {cx:'-2',cy:'-6',r:'3.5',fill:'#6b4c36'}));
    g.appendChild(el('circle', {cx:'10',cy:'-6',r:'3.5',fill:'#6b4c36'}));
    // Arms
    g.appendChild(el('path', {d:'M-6,6 Q-14,12 -10,18', stroke:'#6b4c36', 'stroke-width':'3.5', fill:'none', 'stroke-linecap':'round'}));
    g.appendChild(el('path', {d:'M8,8 Q12,14 8,18', stroke:'#6b4c36', 'stroke-width':'3.5', fill:'none', 'stroke-linecap':'round'}));
    // Legs
    g.appendChild(el('path', {d:'M-3,18 Q-6,24 -2,26', stroke:'#6b4c36', 'stroke-width':'3', fill:'none', 'stroke-linecap':'round'}));
    g.appendChild(el('path', {d:'M4,18 Q8,24 4,26', stroke:'#6b4c36', 'stroke-width':'3', fill:'none', 'stroke-linecap':'round'}));
    wrapper.appendChild(g);
    treeSvg.appendChild(wrapper);
    return wrapper;
  }

  function addSquirrel(x, y, side) {
    var flip = side === 'left' ? -1 : 1;
    var wrapper = el('g', {transform:'translate('+x+','+y+') scale('+flip+',1)'});
    var g = el('g', {class:'tree-animal squirrel'});
    // Bushy tail
    g.appendChild(el('path', {d:'M-6,4 Q-16,-2 -18,-14 Q-18,-22 -12,-24 Q-6,-26 -2,-18 Q0,-12 -4,-4', fill:'#9b7b3a', stroke:'#7a5e20', 'stroke-width':'0.8'}));
    // Body
    g.appendChild(el('ellipse', {cx:'4',cy:'0',rx:'9',ry:'7',fill:'#9b7b3a'}));
    // Belly
    g.appendChild(el('ellipse', {cx:'6',cy:'2',rx:'5',ry:'3.5',fill:'#dcc8a0'}));
    // Head
    g.appendChild(el('circle', {cx:'12',cy:'-5',r:'6',fill:'#9b7b3a'}));
    // Eye
    g.appendChild(el('circle', {cx:'14',cy:'-6',r:'1.5',fill:'#1a1a1a'}));
    g.appendChild(el('circle', {cx:'14.5',cy:'-6.5',r:'0.5',fill:'white'}));
    // Ear
    g.appendChild(el('ellipse', {cx:'10',cy:'-10',rx:'2',ry:'2.5',fill:'#7a5e20'}));
    // Nose
    g.appendChild(el('circle', {cx:'17',cy:'-4',r:'0.8',fill:'#1a1a1a'}));
    // Paws
    g.appendChild(el('ellipse', {cx:'15',cy:'2',rx:'2',ry:'2',fill:'#7a5e20'}));
    g.appendChild(el('ellipse', {cx:'7',cy:'3',rx:'1.5',ry:'2',fill:'#7a5e20'}));
    // Feet
    g.appendChild(el('ellipse', {cx:'2',cy:'5',rx:'2',ry:'1.5',fill:'#7a5e20'}));
    g.appendChild(el('ellipse', {cx:'7',cy:'5',rx:'2',ry:'1.5',fill:'#7a5e20'}));
    wrapper.appendChild(g);
    treeSvg.appendChild(wrapper);
    return wrapper;
  }

  var globalAnimalBranches = []; // accumulate all branches across years

  sortedYears.forEach(function(yearData, yi) {
    var cTop = TOP_PAD + yi * YEAR_BAND;
    var cBot = TOP_PAD + (yi + 1) * YEAR_BAND;
    var items = yearData.items;

    // Year ring + label (visible dark gold with outline)
    var yPos = cBot - 24;
    treeSvg.appendChild(el('circle', {cx:CX, cy:yPos, r:'28', class:'year-ring-outer', 'data-year':yearData.year}));
    treeSvg.appendChild(el('circle', {cx:CX, cy:yPos, r:'19', class:'year-ring-inner', 'data-year':yearData.year}));
    var lbl = el('text', {x:CX, y:yPos+7, class:'year-label-svg', 'data-year':yearData.year});
    lbl.textContent = yearData.year;
    treeSvg.appendChild(lbl);

    // Branch definitions: each has startY on trunk, control point, endpoint
    // Branches curve outward from trunk in a realistic pattern
    var branches = [];

    // 5 pairs of branches at different heights — wide spread, varying angles
    var branchHeights = [cBot-25, cBot-50, cTop + (cBot-cTop)*0.5, cTop+45, cTop+15];
    branchHeights.forEach(function(by, bi) {
      // Angle from nearly horizontal (bottom) to nearly vertical (top)
      var spreadRad = 1.58 - bi * 0.32;
      var leftAngle = -Math.PI/2 - spreadRad;
      var rightAngle = -Math.PI/2 + spreadRad;

      // Ensure ALL branches reach far from center by adjusting length
      var len = 520 + bi * 55;
      var cosA = Math.abs(Math.cos(leftAngle));
      var minLen = (CX - 180) / Math.max(cosA, 0.01);
      if (len < minLen) len = minLen + 30;

      // Left branch bezier
      var lcx = CX + Math.cos(leftAngle + 0.55) * len * 0.55;
      var lcy = by + Math.sin(leftAngle + 0.55) * len * 0.55;
      var lex = CX + Math.cos(leftAngle) * len;
      var ley = by + Math.sin(leftAngle) * len;

      treeSvg.appendChild(el('path', {d:'M'+CX+','+by+' Q'+lcx+','+lcy+' '+lex+','+ley, class:'branch-line', 'stroke-width':(5-bi*0.9)}));
      branches.push({sx:CX, sy:by, cx:lcx, cy:lcy, ex:lex, ey:ley, side:'left'});

      // Right branch bezier
      var rcx = CX + Math.cos(rightAngle - 0.55) * len * 0.55;
      var rcy = by + Math.sin(rightAngle - 0.55) * len * 0.55;
      var rex = CX + Math.cos(rightAngle) * len;
      var rey = by + Math.sin(rightAngle) * len;

      treeSvg.appendChild(el('path', {d:'M'+CX+','+by+' Q'+rcx+','+rcy+' '+rex+','+rey, class:'branch-line', 'stroke-width':(5-bi*0.9)}));
      branches.push({sx:CX, sy:by, cx:rcx, cy:rcy, ex:rex, ey:rey, side:'right'});
    });

    // Leaf clusters at branch tips
    branches.forEach(function(br) {
      for (var lf = 0; lf < 6; lf++) {
        var lx = br.ex + (Math.random()-0.5)*35;
        var ly = br.ey + (Math.random()-0.5)*30;
        var lr = 2.5 + Math.random()*5;
        var cls = 'leaf-dot';
        if (lf%3===0) cls += ' light';
        else if (lf%3===2) cls += ' dark';
        treeSvg.appendChild(el('circle', {cx:lx, cy:ly, r:lr, class:cls}));
      }
      // Leaves along branch (spread across length)
      for (var ml = 0; ml < 4; ml++) {
        var t = 0.15 + ml*0.25;
        var p = bezPoint(br.sx, br.sy, br.cx, br.cy, br.ex, br.ey, t);
        var lx2 = p.x + (Math.random()-0.5)*22;
        var ly2 = p.y + (Math.random()-0.5)*18;
        treeSvg.appendChild(el('circle', {cx:lx2, cy:ly2, r:2.5+Math.random()*3.5, class:'leaf-dot'+(ml%2===0?' light':'')}));
      }
    });

    // ===== COLLECT BRANCHES FOR ANIMAL PLACEMENT =====
    branches.forEach(function(br) { globalAnimalBranches.push(br); });

    // Distribute photos across branches — each photo at a different t along the full span
    if (branches.length === 0 || items.length === 0) return;
    var totalItems = items.length;
    var placedPositions = []; // track to prevent stacking

    items.forEach(function(item, ii) {
      var br = branches[ii % branches.length];
      var t = 0.14 + (ii / (totalItems - 1 || 1)) * 0.74;
      var anchorPt = bezPoint(br.sx, br.sy, br.cx, br.cy, br.ex, br.ey, t);

      // Photos hang BELOW the branch with a visible drop
      var drop = 70 + Math.random() * 35; // 70-105 svg units — clearly dangling
      var photoPt = {
        x: anchorPt.x + (Math.random()-0.5)*18,
        y: anchorPt.y + drop
      };

      // Never cover the year label — enforce minimum distance from trunk center
      var minDistFromTrunk = 95;
      var distFromCenter = Math.abs(photoPt.x - CX);
      if (distFromCenter < minDistFromTrunk) {
        photoPt.x = CX + (photoPt.x >= CX ? 1 : -1) * minDistFromTrunk;
      }

      // Enforce minimum spacing from previously placed photos
      for (var pi = 0; pi < placedPositions.length; pi++) {
        var pp = placedPositions[pi];
        var dx = photoPt.x - pp.x;
        var dy = photoPt.y - pp.y;
        var dist = Math.sqrt(dx*dx + dy*dy);
        var minSpacing = window.innerWidth < 600 ? 65 : 110;
      if (dist < minSpacing) {
          // Push apart horizontally
          photoPt.x += dx === 0 ? (ii%2 ? 1 : -1) * 60 : (dx / dist) * 65;
        }
      }
      placedPositions.push({x: photoPt.x, y: photoPt.y});

      // Draw visible gold thread from branch anchor down to dangling photo
      treeSvg.appendChild(el('line', {
        x1: anchorPt.x, y1: anchorPt.y,
        x2: photoPt.x, y2: photoPt.y,
        stroke: 'rgba(190,150,65,0.9)',
        'stroke-width': '2',
        class: 'hanger-thread'
      }));
      // Gold knot where thread meets branch
      treeSvg.appendChild(el('circle', {
        cx: anchorPt.x, cy: anchorPt.y, r: '3.5',
        fill: 'rgba(190,150,65,0.95)',
        class: 'hanger-knot'
      }));

      var globalIdx = fileToIndex[item.file];
      createHanger(item, photoPt.x, photoPt.y, globalIdx, yearData.year);
    });
  });

  // ===== GLOBAL ANIMAL PLACEMENT + MOVEMENT =====
  var allAnimals = [];

  for (var mi = 0; mi < 2; mi++) {
    var br = globalAnimalBranches[Math.floor(Math.random() * globalAnimalBranches.length)];
    var t = 0.3 + Math.random() * 0.5;
    var pt = bezPoint(br.sx, br.sy, br.cx, br.cy, br.ex, br.ey, t);
    pt.y += 5;
    var mk = addMonkey(pt.x, pt.y, br.side);
    mk.setAttribute('data-x', pt.x);
    mk.setAttribute('data-y', pt.y);
    mk.setAttribute('data-sx', br.side === 'left' ? '-1' : '1');
    allAnimals.push({el: mk, br: br, t: t, type: 'monkey'});
  }

  for (var si = 0; si < 2; si++) {
    var sbr = globalAnimalBranches[Math.floor(Math.random() * globalAnimalBranches.length)];
    var st = 0.3 + Math.random() * 0.5;
    var spt = bezPoint(sbr.sx, sbr.sy, sbr.cx, sbr.cy, sbr.ex, sbr.ey, st);
    spt.y -= 3;
    var sq = addSquirrel(spt.x, spt.y, sbr.side);
    sq.setAttribute('data-x', spt.x);
    sq.setAttribute('data-y', spt.y);
    sq.setAttribute('data-sx', sbr.side === 'left' ? '1' : '-1');
    allAnimals.push({el: sq, br: sbr, t: st, type: 'squirrel'});
  }

  // ===== ANIMAL MOVEMENT: NATURAL JUMPS TO NEARBY BRANCHES =====
  function pickNearbyBranch(animal) {
    var cx = parseFloat(animal.el.getAttribute('data-x'));
    var cy = parseFloat(animal.el.getAttribute('data-y'));
    var scored = globalAnimalBranches.map(function(br, i) {
      var pt = bezPoint(br.sx, br.sy, br.cx, br.cy, br.ex, br.ey, 0.5);
      var dx = pt.x - cx, dy = pt.y - cy;
      return { br: br, i: i, dist: Math.sqrt(dx*dx + dy*dy), pt: pt };
    });
    var minDist = animal.type === 'monkey' ? (window.innerWidth < 600 ? 50 : 100) : (window.innerWidth < 600 ? 30 : 50);
    var maxDist = animal.type === 'monkey' ? (window.innerWidth < 600 ? 180 : 350) : (window.innerWidth < 600 ? 120 : 250);
    var nearby = scored.filter(function(s) { return s.dist >= minDist && s.dist <= maxDist; });
    if (nearby.length === 0) nearby = scored.filter(function(s) { return s.dist >= 40; });
    if (nearby.length === 0) nearby = scored;

    var picked = nearby[Math.floor(Math.random() * Math.min(8, nearby.length))];
    var t = 0.25 + Math.random() * 0.55;
    var target = bezPoint(picked.br.sx, picked.br.sy, picked.br.cx, picked.br.cy, picked.br.ex, picked.br.ey, t);

    // Monkeys hang BELOW the branch, squirrels perch ABOVE it
    target.y += animal.type === 'monkey' ? 5 : -3;

    animal.el.setAttribute('data-x', target.x);
    animal.el.setAttribute('data-y', target.y);
    animal.el.setAttribute('data-sx', picked.br.side === 'left' ? (animal.type === 'monkey' ? '-1' : '1') : (animal.type === 'monkey' ? '1' : '-1'));
    animal.br = picked.br; animal.t = t;
    return target;
  }

  function moveAnimal(animal) {
    var target = pickNearbyBranch(animal);
    var sx = parseFloat(animal.el.getAttribute('data-x0') || animal.el.getAttribute('data-x'));
    var sy = parseFloat(animal.el.getAttribute('data-y0') || animal.el.getAttribute('data-y'));
    animal.el.setAttribute('data-x0', target.x);
    animal.el.setAttribute('data-y0', target.y);

    if (animal.type === 'monkey') monkeyJump(animal, sx, sy, target.x, target.y);
    else squirrelScamper(animal, sx, sy, target.x, target.y);
  }

  function applyAnimal(animal, tx, ty, sx, sy) {
    var bsx = animal.el.getAttribute('data-sx') || '1';
    animal.el.setAttribute('transform', 'translate('+tx+','+ty+') scale('+(sx*parseFloat(bsx))+','+(sy*Math.abs(parseFloat(bsx)))+')');
  }

  // ===== MONKEY: SWING-HANG → REACH → GRAB NEXT BRANCH =====
  function monkeyJump(animal, sx, sy, ex, ey) {
    var dx = ex - sx, dy = ey - sy;
    var dist = Math.sqrt(dx*dx + dy*dy);
    var peak = Math.min(25, dist * 0.12); // much lower arc — reaching, not flying
    var dur = 280 + dist * 1.2;

    var startT = performance.now();
    function step(now) {
      var frac = Math.min(1, (now - startT) / dur);
      var yOff;
      if (frac < 0.2) {
        // Crouch/squash before jump
        var cf = frac / 0.2;
        applyAnimal(animal, sx, sy + cf * 5, 1 - cf * 0.12, 1 + cf * 0.1);
      } else if (frac > 0.85) {
        // Landing: reach and grab
        var lf = (frac - 0.85) / 0.15;
        applyAnimal(animal, ex, ey + (1-lf) * 6, 1 + (1-lf) * 0.2, 1 - (1-lf) * 0.15);
      } else {
        // Arc: lower, gravity-influenced
        var af = (frac - 0.2) / 0.65;
        var arc = -4*(af-0.5)*(af-0.5) + 1;
        var mx = sx + dx * af;
        var my = sy + dy * af - arc * peak * 0.6; // lower arc
        var sc = 0.9 + 0.1 * arc;
        applyAnimal(animal, mx, my, sc, 1.1 - 0.1*arc);
      }
      if (frac < 1) { requestAnimationFrame(step); return; }
      applyAnimal(animal, ex, ey, 1, 1);
      var pause = 2500 + Math.random() * 4000;
      setTimeout(function() { moveAnimal(animal); }, pause);
    }
    requestAnimationFrame(step);
  }

  // ===== SQUIRREL: SCAMPER ALONG BRANCH + SMALL HOPS =====
  function squirrelScamper(animal, sx, sy, ex, ey) {
    var dx = ex - sx, dy = ey - sy;
    var dist = Math.sqrt(dx*dx + dy*dy);

    if (dist < 60) {
      // Tiny dart: single quick movement
      var dur2 = 120 + Math.random() * 80;
      var st2 = performance.now();
      function tinyStep(now) {
        var f = Math.min(1, (now - st2) / dur2);
        var ease = f < 0.5 ? 2*f*f : 1 - Math.pow(-2*f+2, 2)/2;
        var tx = sx + dx * ease, ty = sy + dy * ease - (4*(f-0.5)*(f-0.5)+1) * 12;
        applyAnimal(animal, tx, ty, 1, 1);
        if (f < 1) { requestAnimationFrame(tinyStep); return; }
        applyAnimal(animal, ex, ey, 1, 1);
        var p = 1200 + Math.random() * 2000;
        if (Math.random() < 0.5) p = 250 + Math.random() * 500;
        setTimeout(function() { moveAnimal(animal); }, p);
      }
      requestAnimationFrame(tinyStep);
      return;
    }

    // Multi-hop: 2-4 small quick hops
    var hops = dist < 150 ? 2 : (dist < 300 ? 3 : 4);
    var waypoints = [];
    for (var w = 1; w <= hops; w++) {
      waypoints.push({ x: sx + dx*(w/hops), y: sy + dy*(w/hops) });
    }

    var hopI = 0;
    function doHop(fromX, fromY, toX, toY, cb) {
      var hdur = 100 + Math.random() * 70;
      var hst = performance.now();
      function hstep(now) {
        var f = Math.min(1, (now - hst) / hdur);
        var e = f < 0.5 ? 4*f*f*f : 1 - Math.pow(-2*f+2, 3)/2;
        var a = -4*(f-0.5)*(f-0.5) + 1;
        var hx = fromX + (toX-fromX)*e, hy = fromY + (toY-fromY)*e - a * 18;
        applyAnimal(animal, hx, hy, 1 - a*0.15, 1 + a*0.2);
        if (f < 1) { requestAnimationFrame(hstep); return; }
        applyAnimal(animal, toX, toY, 1, 1);
        if (cb) cb();
      }
      requestAnimationFrame(hstep);
    }

    function chain(i) {
      if (i >= waypoints.length) {
        applyAnimal(animal, ex, ey, 1, 1);
        var p2 = 1500 + Math.random() * 2500;
        if (Math.random() < 0.45) p2 = 300 + Math.random() * 700;
        setTimeout(function() { moveAnimal(animal); }, p2);
        return;
      }
      var from = i === 0 ? {x:sx, y:sy} : waypoints[i-1];
      doHop(from.x, from.y, waypoints[i].x, waypoints[i].y, function() {
        setTimeout(function() { chain(i+1); }, 30 + Math.random()*60);
      });
    }
    chain(0);
  }

  allAnimals.forEach(function(a) {
    setTimeout(function() { moveAnimal(a); }, 1000 + Math.random() * 3000);
  });

  function createHanger(item, svgX, svgY, globalIdx, year) {
    var h = document.createElement('div');
    h.className = 'photo-hanger';
    h.setAttribute('data-index', globalIdx);
    h.setAttribute('data-year', year);
    var tilt = (Math.random()-0.5)*8;
    var tapeRot = (Math.random()-0.5)*10;
    h.style.setProperty('--tilt', tilt+'deg');
    h.style.setProperty('--tape-rot', tapeRot+'deg');
    h.style.left = (svgX/SVG_W*100)+'%';
    h.style.top = (svgY/SVG_H*100)+'%';

    h.innerHTML =
      '<div class="hanger-body">' +
        '<div class="hanger-tape"></div>' +
        (item.type==='video'
          ? '<video src="photos/'+encodeURI(item.file)+'" preload="metadata" muted loop playsinline></video><div class="video-badge"></div>'
          : '<img src="photos/'+encodeURI(item.file)+'" alt="" loading="lazy">') +
      '</div>';

    h.addEventListener('click', function(e) {
      e.stopPropagation();
      if (e.target.tagName==='VIDEO') return;
      triggerFruitFall(h, globalIdx);
    });

    var vidEl = h.querySelector('video');
    if (vidEl) {
      vidEl.addEventListener('click', function(e) {
        e.stopPropagation();
        var bd = h.querySelector('.video-badge');
        if (vidEl.paused) { vidEl.play(); if(bd)bd.style.opacity='0'; }
        else { vidEl.pause(); if(bd)bd.style.opacity='1'; }
      });
    }

    photoLayer.appendChild(h);
    hangerRefs.push({el:h, sx:svgX, sy:svgY, year:year, index:globalIdx, item:item});
  }

  // =========== LAYER SYNC ===========
  function syncLayers() {
    var sr = treeSvg.getBoundingClientRect();
    var tr = treeSection.getBoundingClientRect();
    photoLayer.style.height = sr.height + 'px';
    photoLayer.style.top = (sr.top - tr.top) + 'px';
    photoLayer.style.left = (sr.left - tr.left) + 'px';
    photoLayer.style.width = sr.width + 'px';
  }
  syncLayers();
  window.addEventListener('resize', syncLayers);
  var imgs = photoLayer.querySelectorAll('img');
  var loaded = 0;
  imgs.forEach(function(img) {
    if (img.complete) { loaded++; if(loaded===imgs.length)syncLayers(); }
    else img.addEventListener('load', function(){loaded++;if(loaded===imgs.length)syncLayers();});
  });

  // =========== INTERSECTION OBSERVER ===========
  var obs = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
    });
  }, {threshold:0.1, rootMargin:'0px 0px -20px 0px'});
  setTimeout(function() {
    document.querySelectorAll('.photo-hanger').forEach(function(c){obs.observe(c);});
    document.querySelectorAll('.year-ring-outer, .year-ring-inner, .year-label-svg').forEach(function(c){obs.observe(c);});
  }, 200);

  // =========== SCROLL BG ===========
  var hero = document.getElementById('hero');
  window.addEventListener('scroll', function() {
    var sy = window.scrollY;
    var hh = hero.offsetHeight;
    var th = treeSection.offsetHeight;
    var b = document.body;
    b.classList.remove('scrolled-mid','scrolled-bot');
    if (sy >= hh*0.5 && sy < hh+th*0.5) b.classList.add('scrolled-mid');
    else if (sy >= hh+th*0.5) b.classList.add('scrolled-bot');
  }, {passive:true});

  // =========== ANIMATION SYSTEM (BIRD + FRUIT-FALL + FRAGMENT + BLOOM) ===========
  var isAnimating = false;
  var currentHanger = null;
  var GRID = window.innerWidth < 600 ? 5 : 7;

  // Click dispatcher — randomize between bird and pure fruit-fall
  function triggerFruitFall(hanger, globalIdx) {
    if (isAnimating) return;
    isAnimating = true;
    currentHanger = hanger;
    if (Math.random() < 0.5) startBirdAnimation(hanger, globalIdx);
    else startFruitFall(hanger, globalIdx);
  }

  // =========== BIRD ANIMATION ===========
  function startBirdAnimation(hanger, globalIdx) {
    var item = allItems[globalIdx];
    var rect = hanger.getBoundingClientRect();
    var targetX = rect.left + rect.width/2;
    var targetY = rect.top + rect.height/2;
    var fromLeft = Math.random() < 0.5;
    var startX = fromLeft ? -120 : window.innerWidth + 120;
    var startY = targetY - 60 - Math.random()*100;
    // Bird target: approach from appropriate side so beak reaches photo
    var approachX = fromLeft ? targetX - 30 : targetX + 30;

    birdStage.classList.add('active');
    var mobileScale = window.innerWidth < 600 ? 0.6 : 1;
    var dir = fromLeft ? 1 : -1;
    birdSvg.style.transform = 'scale(' + (mobileScale * dir) + ', ' + mobileScale + ')';
    birdSvg.style.left = startX+'px';
    birdSvg.style.top = startY+'px';
    birdSvg.classList.add('flapping');
    birdSvg.classList.remove('fly-right');

    var flyStart = performance.now();
    var flyDuration = 1000;
    function flyStep(now) {
      var elapsed = now - flyStart;
      var t = Math.min(1, elapsed / flyDuration);
      var eased = 1 - Math.pow(1-t, 3);
      var cx = startX + (approachX - startX) * eased;
      var cy = startY + (targetY - startY) * eased + Math.sin(t*Math.PI*2) * 30;
      birdSvg.style.left = cx+'px';
      birdSvg.style.top = cy+'px';
      if (t < 1) { requestAnimationFrame(flyStep); return; }
      hoverAndPeck(approachX, targetY, hanger, item, globalIdx, fromLeft);
    }
    requestAnimationFrame(flyStep);
  }

  function hoverAndPeck(tx, ty, hanger, item, globalIdx, fromLeft) {
    var ms = window.innerWidth < 600 ? 0.6 : 1;
    var d = fromLeft ? 1 : -1;
    birdSvg.style.transform = 'scale(' + (ms * d) + ', ' + ms + ')';
    birdSvg.style.left = tx+'px';
    birdSvg.style.top = ty+'px';
    birdSvg.classList.add('pecking');
    hanger.style.opacity = '0';

    // Fruit starts falling during peck — overlapping
    var rect = hanger.getBoundingClientRect();
    var clone = document.createElement('div');
    clone.className = 'falling-fruit';
    clone.style.left = (rect.left+rect.width/2)+'px';
    clone.style.top = (rect.top+rect.height/2)+'px';
    clone.style.transform = 'translate(-50%,-50%)';
    clone.innerHTML = hanger.querySelector('.hanger-body').innerHTML;
    fallStage.appendChild(clone);

    // Bird leaves during fruit fall
    var exitX = fromLeft ? window.innerWidth + 120 : -120;
    birdSvg.style.transition = 'left 0.6s ease-in, top 0.6s ease-in';
    birdSvg.style.left = exitX+'px';
    birdSvg.style.top = (ty - 60)+'px';

    var itemRef = allItems[globalIdx];
    // Start falling with faster physics, trigger splash+bloom when done
    fastFruitDrop(clone, rect.left+rect.width/2, rect.top+rect.height/2, itemRef, globalIdx);

    setTimeout(function() {
      birdSvg.classList.remove('pecking','flapping');
      birdStage.classList.remove('active');
      birdSvg.style.transition = 'none';
    }, 700);
  }

  // =========== FRUIT-FALL (FAST, SMOOTH TRANSITIONS) ===========
  function startFruitFall(hanger, globalIdx) {
    var item = allItems[globalIdx];
    var rect = hanger.getBoundingClientRect();
    hanger.style.opacity = '0';

    var clone = document.createElement('div');
    clone.className = 'falling-fruit';
    clone.style.left = (rect.left+rect.width/2)+'px';
    clone.style.top = (rect.top+rect.height/2)+'px';
    clone.style.transform = 'translate(-50%,-50%)';
    clone.innerHTML = hanger.querySelector('.hanger-body').innerHTML;
    fallStage.appendChild(clone);

    fastFruitDrop(clone, rect.left+rect.width/2, rect.top+rect.height/2, item, globalIdx);
  }

  function fastFruitDrop(clone, sx, sy, item, globalIdx) {
    var cx = sx, cy = sy, vx = 0, vy = 0;
    var G = 0.8, CP = 0.025;
    var bounced = 0, settled = false;
    var tx = window.innerWidth/2, ty = window.innerHeight - 180;

    function step() {
      if (settled) return;
      vy += G;
      vx += (tx - cx) * CP;
      cx += vx; cy += vy;

      clone.style.left = cx+'px';
      clone.style.top = cy+'px';
      clone.style.transform = 'translate(-50%,-50%)';

      if (cy >= ty && vy > 3) {
        cy = ty; vy = -vy * 0.25; vx *= 0.4; bounced++;
        if (bounced >= 2) {
          cy = ty; vy = 0; vx = 0; settled = true;
          clone.style.left = cx+'px'; clone.style.top = cy+'px';
          clone.style.transform = 'translate(-50%,-50%)';

          // Start splash WHILE removing clone (overlapping)
          triggerSplash(cx, cy, function() {
            clone.remove();
            goToBloom(item, globalIdx);
          });
          return;
        }
      }
      if (cy > window.innerHeight + 300) { settled = true; clone.remove(); showBloom(item, globalIdx); return; }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function goToBloom(item, globalIdx) {
    if (item.type === 'video') { showBloom(item, globalIdx); return; }
    fragmentImage(item, globalIdx);
  }

  // =========== FRAGMENTATION (SMOOTHER, FASTER) ===========
  function fragmentImage(item, globalIdx) {
    var imgUrl = 'photos/' + encodeURI(item.file);
    var cx = window.innerWidth/2, cy = window.innerHeight/2;
    var fragW = 70, fragH = 70;
    var totalW = fragW * GRID, totalH = fragH * GRID;
    var fragments = [];

    for (var row = 0; row < GRID; row++) {
      for (var col = 0; col < GRID; col++) {
        var f = document.createElement('div');
        f.className = 'fragment-piece';
        f.style.width = fragW+'px'; f.style.height = fragH+'px';
        f.style.backgroundImage = 'url('+imgUrl+')';
        f.style.backgroundSize = totalW+'px '+totalH+'px';
        f.style.backgroundPosition = (-col*fragW)+'px '+(-row*fragH)+'px';
        f.style.left = cx+'px'; f.style.top = cy+'px';
        f.style.transform = 'scale(0)'; f.style.opacity = '0';
        fragmentLayer.appendChild(f);
        fragments.push({el:f, row:row, col:col, baseX:cx-fragW/2+col*fragW, baseY:cy-fragH/2+row*fragH});
      }
    }

    // Phase 1: burst outward from center
    requestAnimationFrame(function() {
      fragments.forEach(function(fr) {
        var angle = Math.random()*Math.PI*2;
        var dist = 100 + Math.random()*300;
        fr.el.style.left = (fr.baseX + Math.cos(angle)*dist)+'px';
        fr.el.style.top = (fr.baseY + Math.sin(angle)*dist - Math.random()*150)+'px';
        fr.el.style.transform = 'scale(0.6)'; fr.el.style.opacity = '0.9';
        fr.el.style.transition = 'all 0.4s ease-out';
        fr.el.style.transitionDelay = Math.random()*0.12+'s';
      });
    });

    // Phase 2: reconverge into bloom (overlapping — bloom fades in during reconverge)
    setTimeout(function() {
      var displayW = Math.min(totalW, window.innerWidth*0.75);
      var displayH = Math.min(totalH, window.innerHeight*0.5);
      var scale = Math.min(displayW/totalW, displayH/totalH);
      var dw = fragW*scale, dh = fragH*scale;
      var gx = cx - (GRID*dw)/2, gy = cy - (GRID*dh)/2;

      fragments.forEach(function(fr) {
        fr.el.style.left = (gx + fr.col*dw)+'px';
        fr.el.style.top = (gy + fr.row*dh)+'px';
        fr.el.style.width = dw+'px'; fr.el.style.height = dh+'px';
        fr.el.style.transform = 'scale(1)'; fr.el.style.opacity = '1';
        fr.el.style.transition = 'all 0.65s cubic-bezier(0.22,0.61,0.36,1)';
        fr.el.style.transitionDelay = Math.random()*0.2+'s';
      });

      // Bloom fades in WHILE fragments are converging
      setTimeout(function() {
        showBloom(item, globalIdx);
        // Remove fragments after bloom is visible
        setTimeout(function() {
          fragments.forEach(function(fr){fr.el.remove();});
        }, 300);
      }, 400);
    }, 500);
  }

  function triggerSplash(cx, cy, cb) {
    var colors = ['#c4a35a','#dcc89e','#f2c4c9','#f5efe8','#8aab7a','#6b8f5e','#f0d78c','#e8c9a0','#f9d5cf','#a3b88d'];
    var particles = [];
    var ring = document.createElement('div');
    ring.className = 'splash-impact';
    ring.style.left = cx+'px'; ring.style.top = cy+'px';
    ring.style.width = '40px'; ring.style.height = '40px';
    splashLayer.appendChild(ring);
    setTimeout(function(){ring.remove();},700);

    for (var i = 0; i < (window.innerWidth < 600 ? 35 : 60); i++) {
      var a = Math.random()*Math.PI*2;
      var d = 50 + Math.random()*350;
      var dx = Math.cos(a)*d;
      var dy = Math.sin(a)*d - Math.random()*150;
      var sz = 3 + Math.random()*11;
      var p = document.createElement('div');
      p.className = 'splash-particle';
      p.style.left = cx+'px'; p.style.top = cy+'px';
      p.style.width = sz+'px'; p.style.height = sz+'px';
      p.style.background = colors[Math.floor(Math.random()*colors.length)];
      p.style.setProperty('--sx',dx+'px'); p.style.setProperty('--sy',dy+'px');
      p.style.animationDelay = Math.random()*0.1+'s';
      splashLayer.appendChild(p);
      particles.push(p);
    }
    setTimeout(function(){ particles.forEach(function(p){p.remove();}); if(cb)cb(); }, 850);
  }

  // =========== BLOOM OVERLAY ===========
  function showBloom(item, globalIdx) {
    bloomYear.textContent = item.year;
    bloomDesc.textContent = item.description || '';
    bloomMedia.innerHTML = '';
    if (item.type === 'video') {
      var v = document.createElement('video');
      v.src = 'photos/' + encodeURI(item.file);
      v.controls = true; v.autoplay = true; v.playsInline = true;
      bloomMedia.appendChild(v);
    } else {
      var im = document.createElement('img');
      im.src = 'photos/' + encodeURI(item.file);
      im.alt = '';
      bloomMedia.appendChild(im);
    }
    bloom.classList.remove('bloom-hidden');
    bloom.classList.add('bloom-visible');
    document.body.classList.add('bloom-open');
  }

  function closeBloom() {
    bloom.classList.remove('bloom-visible');
    bloom.classList.add('bloom-hidden');
    document.body.classList.remove('bloom-open');
    bloomMedia.innerHTML = '';
    if (currentHanger) {
      currentHanger.style.transition = 'opacity 0.5s ease';
      currentHanger.style.opacity = '';
      setTimeout(function() {
        if (currentHanger) currentHanger.style.transition = '';
        currentHanger = null;
      }, 500);
    }
    setTimeout(function() { isAnimating = false; }, 600);
  }

  bloom.querySelector('.bloom-bg').addEventListener('click', closeBloom);
  bloom.querySelector('.bloom-close').addEventListener('click', closeBloom);
  document.addEventListener('keydown', function(e) {
    if (!bloom.classList.contains('bloom-visible')) return;
    if (e.key === 'Escape') closeBloom();
  });

  // =========== PARTICLES ===========
  var petals = [], fireflies = [];
  function resizeC() { particleCanvas.width = window.innerWidth; particleCanvas.height = window.innerHeight; }
  resizeC(); window.addEventListener('resize', resizeC);
  for (var i = 0; i < 55; i++) { petals.push({x:Math.random()*particleCanvas.width, y:Math.random()*particleCanvas.height-particleCanvas.height, size:4+Math.random()*7, speed:0.3+Math.random()*0.7, sway:Math.random()*2-1, swaySpeed:0.01+Math.random()*0.02, opacity:0.3+Math.random()*0.5, rotation:Math.random()*Math.PI*2, rotSpeed:(Math.random()-0.5)*0.03, hue:350+Math.random()*20}); }
  for (var j = 0; j < 25; j++) { fireflies.push({x:Math.random()*particleCanvas.width, y:particleCanvas.height*0.6+Math.random()*particleCanvas.height*0.4, size:1.5+Math.random()*2.5, speed:0.15+Math.random()*0.5, wander:Math.random()*Math.PI*2, wanderSpeed:0.005+Math.random()*0.015, opacity:0, opacitySpeed:0.005+Math.random()*0.02, opacityDir:1}); }
  var mx = particleCanvas.width/2, my = particleCanvas.height/2, tmx = mx, tmy = my;
  document.addEventListener('mousemove', function(e) { tmx = e.clientX; tmy = e.clientY; });

  function animP() {
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    mx += (tmx - mx) * 0.03; my += (tmy - my) * 0.03;
    var sf = window.scrollY / (document.body.scrollHeight - window.innerHeight || 1);
    var pa = sf < 0.3 ? 1 : Math.max(0, 1 - (sf - 0.3) / 0.7);
    for (var pi = 0; pi < petals.length; pi++) { var p = petals[pi]; p.y += p.speed; p.sway += p.swaySpeed; p.rotation += p.rotSpeed; p.x += Math.sin(p.sway)*0.4; p.x += (mx-particleCanvas.width/2)*0.0003; if (p.y > particleCanvas.height+20){p.y=-20;p.x=Math.random()*particleCanvas.width;} if(p.x<-20)p.x=particleCanvas.width+20; if(p.x>particleCanvas.width+20)p.x=-20; var aa = p.opacity*pa; if(aa<0.02)continue; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rotation); ctx.fillStyle='hsla('+p.hue+',60%,82%,'+aa+')'; ctx.beginPath(); ctx.ellipse(0,0,p.size,p.size*0.55,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle='hsla('+p.hue+',40%,92%,'+(aa*0.5)+')'; ctx.beginPath(); ctx.ellipse(-p.size*0.2,-p.size*0.1,p.size*0.35,p.size*0.25,-0.3,0,Math.PI*2); ctx.fill(); ctx.restore(); }
    var fa = Math.min(1, Math.max(0, (sf - 0.3) / 0.6));
    for (var fi = 0; fi < fireflies.length; fi++) { var f = fireflies[fi]; f.wander += f.wanderSpeed; f.y -= f.speed; f.x += Math.cos(f.wander)*0.3; f.x += (mx-particleCanvas.width/2)*0.0001; f.opacity += f.opacitySpeed*f.opacityDir; if(f.opacity>0.8)f.opacityDir=-1; if(f.opacity<0.05)f.opacityDir=1; if(f.y<particleCanvas.height*0.3){f.y=particleCanvas.height*0.6+Math.random()*particleCanvas.height*0.4;f.x=Math.random()*particleCanvas.width;f.opacity=0;f.opacityDir=1;} var ffa = f.opacity*fa; if(ffa<0.02)continue; var g = ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,f.size*6); g.addColorStop(0,'rgba(240,215,140,'+ffa+')'); g.addColorStop(0.3,'rgba(240,215,140,'+(ffa*0.5)+')'); g.addColorStop(1,'rgba(240,215,140,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(f.x,f.y,f.size*6,0,Math.PI*2); ctx.fill(); ctx.fillStyle='rgba(255,240,200,'+ffa+')'; ctx.beginPath(); ctx.arc(f.x,f.y,f.size*0.6,0,Math.PI*2); ctx.fill(); }
    requestAnimationFrame(animP);
  }
  animP();
})();
