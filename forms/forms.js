(function(){
  if(window.hsiaOpenForm) return;
  var BASE = ((document.currentScript && document.currentScript.src) || 'forms/forms.js').replace(/[^\/]*$/, '');
  var HDR = BASE + 'header.png';
  var VER = 'smj1';
  /* ---- SutonnyMJ (Bijoy): the font + the Unicode->Bijoy converter live in blank.js; the typed text stays Unicode, it is converted when the sheet is drawn ---- */
  var smj = null, smjLoading = null, smjFail = false;
  function injectSmjFace(){
    if(!smj || document.getElementById('xfSmjFace')) return;
    var st = document.createElement('style'); st.id = 'xfSmjFace'; st.textContent = smj.faceCss; document.head.appendChild(st);
  }
  function ensureSmj(){
    if(!smj && window.hsiaSMJ) smj = window.hsiaSMJ;
    if(smj && !smj.conjFixed){   /* blank.js maps ন্ন to a half-ন + ন pair; SutonnyMJ has a single ন্ন glyph (U+0161) */
      var origBj = smj.toBijoy; smj.toBijoy = function(x){ return origBj(x).replace(/\u203a\u0062/g, '\u0161'); }; smj.conjFixed = true;
    }
    if(smj){ injectSmjFace(); return Promise.resolve(true); }
    if(smjFail) return Promise.resolve(false);
    if(!smjLoading) smjLoading = new Promise(function(res){
      var s = document.createElement('script'); s.src = BASE + 'blank.js?v=' + VER;
      s.onload = function(){ smj = window.hsiaSMJ || null; if(!smj) smjFail = true; else if(!smj.conjFixed){ var ob = smj.toBijoy; smj.toBijoy = function(x){ return ob(x).replace(/\u203a\u0062/g, '\u0161'); }; smj.conjFixed = true; } res(!!smj); };
      s.onerror = function(){ smjFail = true; s.remove(); res(false); };
      document.head.appendChild(s);
    });
    return smjLoading.then(function(ok){ if(ok) injectSmjFace(); return ok; });
  }
  function smjFonts(){
    if(!smj || !document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([ Promise.all([ document.fonts.load('12pt SutonnyMJ', 'Avwg'), document.fonts.load('12pt SutonnyMJ', '(: )') ]), new Promise(function(r){ setTimeout(r, 2500); }) ]).catch(function(){});
  }
  function toSmj(h){
    if(!smj) return h;
    var d = new DOMParser().parseFromString('<body>' + h + '</body>', 'text/html');
    /* SutonnyMJ draws Latin letters as Bangla letters, so English words are kept out of it (own font); NBSP is "ড়" in Bijoy, so it is dropped */
    function conv(t){ return smj.toBijoy(t.replace(/([^\u09a1\u09a2\u09af])\u09bc/g, '$1')); }
    var BN = /([\u0980-\u09FF\u200c\u200d]+(?:[ ]+[\u0980-\u09FF\u200c\u200d]+)*)/;
    (function walk(n, du){
      Array.prototype.slice.call(n.childNodes).forEach(function(k){
        if(k.nodeType === 1){ walk(k, du || (k.classList && k.classList.contains('xf-duty'))); return; }
        if(k.nodeType !== 3) return;
        if(du){   /* duty table: Bangla -> Bijoy, everything else (dates, digits, APP-1 ...) stays in Times New Roman */
          var dv = k.nodeValue.replace(/\u00a0/g, ' '); if(isBlank(dv)){ k.nodeValue = ''; return; }
          var dfr = d.createDocumentFragment();
          dv.split(BN).forEach(function(p, i){ if(!p) return; if(i % 2) dfr.appendChild(d.createTextNode(conv(p))); else { var ls = d.createElement('span'); ls.className = 'xf-lat'; ls.textContent = p; dfr.appendChild(ls); } });
          k.parentNode.replaceChild(dfr, k); return;
        }
        var v = k.nodeValue.replace(/\u00a0/g, ' ');
        if(isBlank(v)){ k.nodeValue = ''; return; }
        var parts = v.split(/([A-Za-z][A-Za-z0-9.&'\-]*)/), fr = d.createDocumentFragment();
        parts.forEach(function(p, i){
          if(!p) return;
          if(i % 2){ var sp = d.createElement('span'); sp.className = 'xf-en'; sp.textContent = p; fr.appendChild(sp); }
          else fr.appendChild(d.createTextNode(/[\u0980-\u09FF]/.test(p) ? conv(p) : p));
        });
        k.parentNode.replaceChild(fr, k);
      });
    })(d.body, false);
    var sh = d.body.querySelector('.xf-sheet'); if(sh) sh.className += ' xf-smj';
    return d.body.innerHTML;
  }
  function sheetHtml(f, V){ var h = f.html(V); return smj ? toSmj(h) : h; }
  /* CSS is embedded here so the editor never depends on forms.css being loaded (it was not being applied) */
  var XF_CSS = ".xf-sheet{ box-sizing:border-box; background:#fff; color:#000; position:relative; overflow:hidden; -webkit-print-color-adjust:exact; print-color-adjust:exact;\n  font-family:\"Noto Sans Bengali\",\"Kalpurush\",\"SolaimanLipi\",\"Siyam Rupali\",\"Nirmala UI\",\"Vrinda\",\"FreeSans\",sans-serif; line-height:1.35; }\n.xf-sheet *{ box-sizing:border-box; }\n.xf-sheet img{ display:block; margin:0 auto; }\n.xf-fill{ flex:1 1 0; min-width:0; padding:0 1.2mm; min-height:1.45em; white-space:pre-wrap; overflow-wrap:anywhere; }\n.xf-cl .xf-fill{ border-bottom:1.3px dotted #000; }\n.xf-ex .xf-fill.xf-empty{ border-bottom:1px dotted #888; }\n.xf-b{ font-weight:700; }\n/* ---- CL form: A4 portrait ---- */\n.xf-cl{ width:210mm; height:297mm; padding:8mm 19mm 6mm 19mm; font-size:11pt; }\n.xf-cl .xf-hdr img{ width:70mm; height:auto; }\n.xf-cl .xf-office{ display:flex; justify-content:center; align-items:flex-end; gap:1.5mm; margin-top:0.5mm; font-weight:700; }\n.xf-cl .xf-office .xf-fill{ flex:0 0 105mm; }\n.xf-cl .xf-title{ text-align:center; font-weight:700; font-size:15.5pt; margin:4.5mm 0 8mm; }\n.xf-cl .xf-title span{ border-bottom:1.5px solid #000; padding-bottom:0.3mm; }\n.xf-cl .xf-li{ display:flex; align-items:flex-end; margin-bottom:5.6mm; }\n.xf-cl .xf-li .n{ width:8mm; flex:none; font-weight:700; }\n.xf-cl .xf-li .l{ flex:none; font-weight:700; }\n.xf-cl .xf-sigbox{ margin:7mm 0 0 auto; width:38%; }\n.xf-cl .xf-sigbox .xf-dots{ border-top:1.3px dotted #000; margin-top:0; margin-bottom:1mm; }\n.xf-cl .xf-sigbox .xf-sl{ display:flex; align-items:flex-end; font-weight:700; margin-top:0.8mm; }\n.xf-cl .xf-sigbox .xf-sl .xf-fill{ border-bottom:0; }\n.xf-cl .xf-row{ display:flex; align-items:flex-end; margin-top:5.2mm; }\n.xf-cl .xf-row .t{ flex:none; font-weight:700; white-space:nowrap; }\n.xf-cl .xf-ind1{ margin-left:11mm; }\n.xf-cl .xf-ind2{ margin-left:40%; }\n.xf-cl .xf-hr{ border-top:1.4px solid #000; margin-top:8mm; padding-top:1mm; }\n.xf-cl .xf-note{ font-size:10pt; line-height:1.5; }\n.xf-cl .xf-note p{ margin:0 0 0.4mm 0; }\n.xf-cl .xf-note .sub{ margin-left:9mm; text-indent:-8mm; padding-left:8mm; margin-top:0.6mm; }\n/* ---- Exchange form: A4 width x half A4 height ---- */\n.xf-ex{ width:210mm; height:148.5mm; padding:4mm 12mm 3mm 12mm; font-size:10pt; }\n.xf-ex .xf-hdr img{ width:66mm; height:auto; }\n.xf-ex .xf-addr{ text-align:center; font-weight:700; font-size:8.6pt; margin-top:0.6mm; }\n.xf-ex .xf-addr2{ text-align:center; font-weight:700; font-size:9pt; }\n.xf-ex .xf-boxt{ text-align:center; margin:1.6mm 0 2.2mm; }\n.xf-ex .xf-boxt span{ display:inline-block; border:1.3px solid #000; padding:0.4mm 3.5mm; font-weight:700; font-size:11pt; }\n.xf-ex .xf-r{ display:flex; align-items:flex-end; min-height:7.4mm; }\n.xf-ex .xf-r.sg{ min-height:12mm; }\n.xf-ex .xf-r .n{ width:8mm; flex:none; }\n.xf-ex .xf-r .l{ width:55mm; flex:none; }\n.xf-ex .xf-r .c{ width:5mm; flex:none; }\n.xf-ex .xf-r .m{ flex:1 1 0; min-width:0; display:flex; align-items:flex-end; gap:1.5mm; }\n.xf-ex .xf-r .t{ flex:none; white-space:nowrap; }\n.xf-ex .xf-r .gap{ flex:0 0 5mm; }\n.xf-ex .xf-r .w2{ flex:1.25 1 0; }\n.xf-ex .xf-r .w1{ flex:1 1 0; }\n.xf-ex .xf-r .sgn{ flex:1 1 0; white-space:nowrap; padding-left:1.2mm; }\n/* ---- SutonnyMJ (Bijoy) version of both forms ---- */\n.xf-smj{ font-family:SutonnyMJ,'Noto Sans Bengali',sans-serif; line-height:1.167; }\n.xf-smj .xf-en{ font-family:'Times New Roman',Times,'Liberation Serif',serif; font-size:.86em; }\n.xf-cl.xf-smj{ font-size:12.65pt; }\n.xf-cl.xf-smj .xf-title{ font-size:17.82pt; }\n.xf-cl.xf-smj .xf-note{ font-size:11.5pt; line-height:1.2; }\n.xf-ex.xf-smj{ font-size:11.5pt; }\n.xf-ex.xf-smj .xf-addr{ font-size:9.89pt; }\n.xf-ex.xf-smj .xf-addr2{ font-size:10.35pt; }\n.xf-ex.xf-smj .xf-boxt span{ font-size:12.65pt; }\n.xf-sheet [data-sig]{ position:relative; }\n.xf-sg{ height:13mm; }\n.xf-sheet .xf-sgi{ position:absolute; left:50%; bottom:0.4mm; transform:translateX(-50%); max-height:11mm; max-width:94%; width:auto; height:auto; margin:0; }\n.xf-ex .xf-sgi{ bottom:70%; max-height:10mm; }\n/* ---- edit screen ---- */\n.xf-pv [data-sig]{ cursor:pointer; background:rgba(43,108,176,.10); -webkit-tap-highlight-color:transparent; }\n.xf-pv .xf-sg:empty::after{ content:'✍ Signature'; position:absolute; left:50%; bottom:2mm; transform:translateX(-50%); font:600 9pt system-ui,sans-serif; color:#2b6cb0; white-space:nowrap; }\n.xf-ov{ position:fixed; inset:0; z-index:20000; background:#141416; color:#ececf0; display:flex; flex-direction:column; font-family:inherit; }\n.xf-ov[hidden]{ display:none; }\n.xf-top{ display:flex; align-items:center; gap:8px; padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px; border-bottom:1px solid #34343a; background:#1b1b1f; }\n.xf-top .xf-tt{ flex:1 1 auto; min-width:0; font-size:14px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }\n.xf-top button{ white-space:nowrap; height:38px; min-width:38px; padding:0 12px; border-radius:10px; border:1px solid #3b3b42; background:#26262b; color:#ececf0; font-size:14px; cursor:pointer; font-family:inherit; }\n.xf-top button.ico{ display:inline-flex; align-items:center; justify-content:center; padding:0 10px; }\n.xf-top button.ico[disabled]{ opacity:.5; }\n.xf-top button.pri{ background:#e8c35a; color:#1a1405; border-color:#e8c35a; font-weight:700; }\n.xf-body{ flex:1 1 auto; overflow:auto; -webkit-overflow-scrolling:touch; padding:12px 12px calc(24px + env(safe-area-inset-bottom,0px)); }\n.xf-grp{ border:1px solid #34343a; border-radius:12px; padding:10px 10px 4px; margin-bottom:10px; background:#1a1a1e; }\n.xf-grp h4{ margin:0 0 8px; font-size:12.5px; color:#a9a9b3; letter-spacing:.3px; font-weight:600; }\n.xf-fld{ margin-bottom:9px; }\n.xf-fld label{ display:block; font-size:12px; color:#b5b5bf; margin-bottom:3px; }\n.xf-fld input, .xf-fld textarea{ box-sizing:border-box; width:100%; border:1px solid #3b3b42; background:#101012; color:#f2f2f5; border-radius:9px; padding:9px 10px; font-size:15px; font-family:inherit; outline:none; }\n.xf-fld input:focus, .xf-fld textarea:focus{ border-color:#22d3ee; }\n.xf-fld textarea{ min-height:62px; resize:vertical; }\n.xf-pvl{ font-size:12px; color:#a9a9b3; margin:14px 2px 6px; }\n.xf-pv{ background:#2a2a2e; border-radius:10px; overflow:hidden; position:relative; }\n.xf-pvin{ transform-origin:0 0; position:absolute; left:0; top:0; }\n.xf-pvin .xf-sheet{ box-shadow:none; }\n.xf-pv .xf-fill{ cursor:text; outline:none; -webkit-tap-highlight-color:transparent; }\n.xf-pv .xf-fill:focus{ background:rgba(34,211,238,.18); }\n.xf-sheet .xf-fill.xf-editing{ font-family:'Noto Sans Bengali','Kalpurush','SolaimanLipi','Nirmala UI',sans-serif; }\n#xfPrint{ display:none; }\n@media print{\n  html, body.xf-printing{ background:#fff !important; height:auto !important; min-height:0 !important; overflow:visible !important; margin:0 !important; padding:0 !important; position:static !important; }\n  body.xf-printing > *:not(#xfPrint){ display:none !important; }\n  body.xf-printing #xfPrint{ display:block !important; }\n  #xfPrint .xf-sheet{ margin:0; page-break-inside:avoid; break-inside:avoid; }\n}\n";
  var DUTY_CSS = [
    '.xf-duty{ margin:0; }',
    '.xf-cl .xf-duty:not(:empty){ margin:0 0 1mm; }',
    '.xf-cl .xf-duty:not(:empty) + .xf-sigbox{ margin-top:5mm; }',
    '.xf-dt{ border-collapse:collapse; width:100%; font-size:12pt; line-height:1.2; font-family:"Times New Roman",Times,"Liberation Serif","Noto Sans Bengali",serif; }',
    '.xf-smj .xf-dt{ font-family:SutonnyMJ,"Noto Sans Bengali",sans-serif; line-height:1.2; }',
    '.xf-dt td{ border:1px solid #000; padding:0.9mm 2mm; vertical-align:middle; }',
    '.xf-dt td.p{ text-align:center; width:30%; }',
    '.xf-dt .xf-lat{ font-family:"Times New Roman",Times,"Liberation Serif",serif; font-size:12pt; }',
    '.xf-duty.xf-tight .xf-dt td{ padding:0.2mm 1.5mm; }',
    '.xf-cl .xf-dsig{ display:flex; justify-content:space-between; align-items:flex-start; height:20mm; margin:0; }',
    '.xf-cl .xf-dsig .xf-duty{ width:88mm; height:20mm; flex:none; margin:0; overflow:hidden; }',
    '.xf-cl .xf-dsig .xf-duty table{ width:100%; border-collapse:collapse; table-layout:fixed; }',
    '.xf-cl .xf-dsig .xf-dt td{ white-space:nowrap; line-height:1.1; }',
    '.xf-cl .xf-dsig .xf-dt td.p{ width:26mm; }',
    '.xf-cl .xf-dsig .xf-dt td{ font-family:"Times New Roman",Times,"Liberation Serif",serif; }',
    '.xf-cl .xf-dsig .xf-dt .xf-lat{ font-size:inherit; }',
    '.xf-cl .xf-dsig .xf-sigbox{ width:70mm; flex:none; margin:0 0 0 auto; }',
    '.xf-pv .xf-cl .xf-dsig .xf-duty:empty{ height:20mm; min-height:0; width:88mm; }',
    '.xf-pv .xf-cl .xf-dsig .xf-duty{ overflow:visible; position:relative; }',
    '.xf-pv .xf-cl .xf-dmore{ position:absolute; left:0; bottom:-9mm; }',
    '.xf-sheet .xf-fill.xf-empty{ color:transparent; }',
    ''
  ].join('\n');
  var DUTY_EDIT_CSS = [
    '.xf-pv .xf-duty:empty{ min-height:20mm; margin:0 0 4mm; border:2px dashed #2b6cb0; border-radius:3mm; background:rgba(43,108,176,.10); display:flex; align-items:center; justify-content:center; cursor:pointer; }',
    '.xf-pv .xf-duty:empty::before{ content:"＋ CL-এর দিন ও পজিশন বেছে নাও"; font:700 20pt "Noto Sans Bengali","Kalpurush","Nirmala UI",system-ui,sans-serif; color:#2b6cb0; }',
    '.xf-pv .xf-dt td.p{ cursor:pointer; }',
    '.xf-pv .xf-dt td:last-child{ position:relative; }',
    '.xf-pv .xf-dx{ position:absolute; right:-9mm; top:50%; transform:translateY(-50%); width:7mm; height:7mm; line-height:7mm; text-align:center; color:#c00; font:700 16pt system-ui,sans-serif; cursor:pointer; }',
    '.xf-pv .xf-dmore{ display:block; margin:2mm auto 0; border:0; background:none; color:#2b6cb0; font:700 16pt "Noto Sans Bengali","Kalpurush","Nirmala UI",system-ui,sans-serif; cursor:pointer; }',
    ''
  ].join('\n');
  XF_CSS = XF_CSS.replace('/* ---- edit screen ---- */', DUTY_CSS + '/* ---- edit screen ---- */') + DUTY_EDIT_CSS;
  var NOC_CSS = [
    '.xf-noc{ width:210mm; height:297mm; padding:17mm 22mm 14mm 22mm; font-size:12.65pt; line-height:1.5; overflow:hidden; }',
    '.xf-noc.xf-smj{ font-size:12.65pt; line-height:1.5; }',
    '.xf-noc .xf-nd{ margin-bottom:8mm; }',
    '.xf-noc .xf-ad{ margin-bottom:6mm; }',
    '.xf-noc .xf-l{ margin-bottom:2.5mm; }',
    '.xf-noc .xf-sbj{ margin:4mm 0 7mm; }',
    '.xf-noc .xf-sbj .xf-txt{ font-weight:700; }',   /* export: no underline anywhere */
    '.xf-noc .xf-p{ text-align:left; margin-bottom:6mm; }',
    '.xf-noc .xf-sgn{ margin-top:10mm; }',
    '.xf-noc .xf-sgn .xf-sg{ height:17mm; width:62mm; margin:1mm 0 1mm; }',
    '.xf-noc .xf-sgn .xf-sgi{ bottom:0.5mm; max-height:15mm; }',
    '.xf-noc .xf-fill{ display:inline; padding:0 0.6mm; }',
    '.xf-noc .xf-fill.xf-empty{ display:inline-block; min-width:34mm; }',
    '.xf-noc .xf-sbj .xf-fill{ font-weight:700; }',   /* filled text inherits the one underline of the whole subject line */
    '.xf-noc .xf-sbj .xf-fill.xf-empty{ min-width:30mm; }',
    '.xf-noc .xf-dpk{ position:relative; white-space:nowrap; }',   /* the date and খ্রি. stay on one line */
    '.xf-noc .xf-dpk.xf-empty{ min-width:34mm; }',
    '.xf-pv .xf-noc .xf-fill, .xf-pv .xf-noc .xf-dpk{ display:inline-block; vertical-align:baseline; background:rgba(43,108,176,.14); border-bottom:1px dashed #2b6cb0; }',
    '.xf-noc .xf-fx{ padding:0; }',
    '.xf-pv .xf-noc .xf-fx{ display:inline; background:none; border-bottom:0; }',
    '.xf-penon .xf-pv .xf-noc .xf-fx{ display:inline-block; background:rgba(232,195,90,.2); border-bottom:1px dashed #b8860b; cursor:text; }',
    '.xf-ntb{ margin:6mm 0 0; }',
    '.xf-nt{ width:100%; border-collapse:collapse; table-layout:fixed; }',
    '.xf-nt td.xf-th{ font-weight:700; text-align:center; }',
    '.xf-ntb{ margin:4mm 0; }',
    '.xf-nt td{ border:0.5pt solid #000; padding:1mm 1.5mm; min-height:6mm; vertical-align:top; white-space:normal; overflow-wrap:anywhere; font-size:10pt; line-height:1.35; }',
    '.xf-tctl{ display:none; gap:2mm; margin-top:2mm; flex-wrap:wrap; }',
    '.xf-penon .xf-tctl{ display:flex; }',
    '.xf-penon .xf-tctl button{ font:600 9pt system-ui,sans-serif; padding:2px 8px; border-radius:8px; border:1px solid #888; background:#fff; color:#111; cursor:pointer; }',
    '.xf-penon .xf-nt td{ outline:1px dashed #b8860b; outline-offset:-2px; cursor:text; }',
    '.xf-penon .xf-nt td.xf-editing{ font-family:"Noto Sans Bengali","Nirmala UI",sans-serif; }',
    '.xf-pv .xf-top button.on{ background:#e8c35a; color:#1a1405; }',
    '.xf-pv .xf-noc .xf-dpk{ cursor:pointer; overflow:hidden; }',
    '.xf-pv .xf-noc .xf-fill.xf-editing{ min-width:14mm; font-family:"Noto Sans Bengali","Nirmala UI","Vrinda","Siyam Rupali",sans-serif; }',   /* while typing the text is plain Unicode, so show it in a Unicode Bengali font, not SutonnyMJ */
    '.xf-dinp{ position:absolute; left:0; top:0; width:100%; height:100%; opacity:0; border:0; padding:0; margin:0; font-size:16px; }',
    '.xf-plus{ display:none; }',
    '.xf-attc{ display:none; }',
    '.xf-pv .xf-plus{ display:inline-flex; align-items:center; justify-content:center; width:7mm; height:7mm; border-radius:50%; background:#e53935; color:#fff; font:700 15pt system-ui,sans-serif; line-height:1; margin-left:2.5mm; cursor:pointer; vertical-align:middle; }',
    '.xf-pv .xf-attc{ display:inline; font:600 9pt system-ui,sans-serif; color:#2b6cb0; margin-left:2mm; }',
    '.xf-pv .xf-attc b{ color:#c00; cursor:pointer; margin-left:1.5mm; }',
    ''
  ].join('\n');
  XF_CSS = XF_CSS.replace('/* ---- edit screen ---- */', NOC_CSS + '/* ---- edit screen ---- */');   /* before the edit-screen marker: the PNG/PDF export uses the part above it */
  function injectCss(){
    if(document.getElementById('xfStyle')) return;
    var st = document.createElement('style'); st.id = 'xfStyle'; st.textContent = XF_CSS; document.head.appendChild(st);
  }

  /* a field that holds only spaces / NBSP / zero-width marks is EMPTY (in SutonnyMJ an NBSP is drawn as "ড়") */
  function isBlank(t){ return !String(t == null ? '' : t).replace(/[\s\u00a0\u200b-\u200d\u2060\ufeff]/g, ''); }
  function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function fill(V, k, extra){ var t = V && V[k] && !isBlank(V[k]) ? String(V[k]) : ''; return '<span class="xf-fill ' + (extra || '') + (t ? '' : ' xf-empty') + '" data-k="' + k + '">' + (t ? esc(t) : '') + '</span>'; }

  function sgi(V, k){ return V && V[k] && /^data:image\//.test(V[k]) ? '<img class="xf-sgi" alt="" src="' + V[k] + '">' : ''; }
  /* ---------- CL duty table (position | date + shift), filled from the roster popup ---------- */
  var DUTY_H = 20;   /* mm: the fixed free area beside the signature box; the table always fits inside it, whatever the row count */
  /* width of a text in em, measured with the same font the table uses (falls back to an estimate if canvas is unavailable) */
  function duEm(t){
    try{
      var c = duEm.c || (duEm.c = document.createElement('canvas').getContext('2d'));
      c.font = '100px "Times New Roman", Times, "Liberation Serif", serif';
      return c.measureText(String(t || '')).width / 100;
    }catch(e){ return String(t || '').length * 0.55; }
  }
  function dutyHtml(V){
    var a = V && V.duty; if(!a || !a.length) return '<div class="xf-duty"></div>';
    var n = a.length, rh = Math.min(9, DUTY_H * 0.97 / n);           /* rows: as tall as possible (max 9mm), shorter when there are many */
    var emP = a.reduce(function(m, r){ return Math.max(m, duEm(r.p)); }, 0), emT = a.reduce(function(m, r){ return Math.max(m, duEm(r.t)); }, 0);
    var fsP = (26 - 2) / (emP * 0.3528), fsT = (88 - 26 - 2) / (emT * 0.3528);   /* widest text must fit its cell (mm -> pt) */
    var fs = Math.max(4.5, Math.min(9, rh * 2.2, fsP, fsT)), pad = Math.max(0.1, Math.min(0.9, (rh - fs * 0.42) / 2));
    return '<div class="xf-duty' + (n > 7 ? ' xf-tight' : '') + '" style="height:' + DUTY_H + 'mm"><table class="xf-dt" style="font-size:' + fs.toFixed(2) + 'pt;width:88mm">'
      + a.map(function(r, i){ return '<tr data-di="' + i + '" style="height:' + rh.toFixed(2) + 'mm"><td class="p" style="padding:' + pad.toFixed(2) + 'mm 1mm">' + esc(r.p) + '</td><td style="padding:' + pad.toFixed(2) + 'mm 1mm">' + esc(r.t) + '</td></tr>'; }).join('')
      + '</table></div>';
  }
  /* item 3 text from the duty rows: first day, last day and the number of days (night shifts like 07-08/12 count both days) */
  function dutyPeriod(duty){
    if(!duty || !duty.length) return '';
    var days = {}, mon = null, yr = null;
    duty.forEach(function(r){
      var m = /(\d{1,2})(?:\s*-\s*(\d{1,2}))?\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})/.exec(String(r.t || ''));
      if(!m) return;
      var d1 = +m[1], d2 = m[2] ? +m[2] : d1; mon = +m[3]; yr = +m[4];
      for(var d = d1; d <= d2; d++) days[d] = true;
    });
    var list = Object.keys(days).map(Number).sort(function(x, y){ return x - y; });
    if(!list.length) return '';
    var pad2 = function(x){ return (x < 10 ? '0' : '') + x; }, mm = pad2(mon);
    return bnDate(pad2(list[0]) + '/' + mm + '/' + yr + ' থেকে ' + pad2(list[list.length - 1]) + '/' + mm + '/' + yr + ' = ' + list.length + ' দিন');
  }
  /* ---------- CL form (A4 portrait) ---------- */
  function clHtml(V){
    var li = function(n, label, k){ return '<div class="xf-li"><span class="n">' + n + '</span><span class="l">' + label + '</span>' + fill(V, k) + '</div>'; };
    var per = dutyPeriod(V && V.duty);   /* item 3: automatic when duty days are selected, otherwise typed */
    var period = per ? '<div class="xf-li"><span class="n">৩।</span><span class="l">প্রার্থিত ছুটির সময় কাল ও পরিমান</span><span class="xf-fill">' + esc(per) + '</span></div>' : li('৩।', 'প্রার্থিত ছুটির সময় কাল ও পরিমান', 'period');
    return '<div class="xf-sheet xf-cl">'
      + '<div class="xf-hdr"><img alt="" src="' + HDR + '"></div>'
      + '<div class="xf-office"><span>অফিস</span>' + fill(V, 'office') + '</div>'
      + '<div class="xf-title"><span>নৈমিত্তিক ছুটির দরখাস্ত ফরম</span></div>'
      + li('১।', 'দরখাস্তকারী কর্মকর্তা/কর্মচারীর নাম ও পদবী', 'name')
      + li('২।', 'মোট জমাকৃত ছুটির পরিমান', 'total')
      + period
      + li('৪।', 'ছুটির কারণ', 'reason')
      + li('৫।', 'প্রার্থীর ছুটি সময়কালীন ঠিকানা', 'addr')
      + '<div class="xf-dsig">' + dutyHtml(V)
      + '<div class="xf-sigbox"><div class="xf-sg" data-sig="sig1">' + sgi(V, 'sig1') + '</div><div class="xf-dots"></div><div class="xf-b">দরখাস্তকারীর স্বাক্ষর</div><div class="xf-sl"><span>তারিখ :-</span>' + fill(V, 'adate') + '</div></div></div>'
      + '<div class="xf-row xf-ind1"><span class="t">ঊর্ধ্বতন কর্তৃপক্ষের সুপারিশ</span>' + fill(V, 'rec1') + '</div>'
      + '<div class="xf-row xf-ind2">' + fill(V, 'rec2') + '</div>'
      + '<div class="xf-row xf-ind2"><span class="t">স্বাক্ষর</span><span class="xf-fill xf-sgf" data-sig="sig2">' + sgi(V, 'sig2') + '</span><span class="t">পদবী</span>' + fill(V, 'rpost') + '</div>'
      + '<div class="xf-row xf-ind2"><span class="t">তারিখ</span>' + fill(V, 'rdate') + '</div>'
      + '<div class="xf-row" style="margin-top:7mm"><span class="t">ছুটি মঞ্জুরকারী কর্মকর্তার মন্তব্য</span>' + fill(V, 'com1') + '</div>'
      + '<div class="xf-row">' + fill(V, 'com2') + '</div>'
      + '<div class="xf-row xf-ind2"><span class="t">স্বাক্ষর</span><span class="xf-fill xf-sgf" data-sig="sig3">' + sgi(V, 'sig3') + '</span><span class="t">তারিখ</span>' + fill(V, 'cdate') + '</div>'
      + '<div class="xf-hr"><div class="xf-note">'
      + '<p class="xf-b">ছুটির ধরন :-</p><p class="xf-b">নৈমিত্তিক ছুটি :- ২০ (বিশ) দিন।</p>'
      + '<p class="sub">(ক) কোন কর্মচারীকে একযোগে (১০) দিনের অধিক নৈমিত্তিক ছুটি প্রদান করা যাইবে না।</p>'
      + '<p class="sub">(খ) সর্বোচ্চ ৩ দিনের নৈমিত্তিক ছুটি যে কোন শুক্রবার বা সাধারণ ছুটির পূর্বে বা পরে সংযুক্ত করার অনুমতি প্রদান করা যাইতে পারে কিন্তু দুইটি (হলিডে) মধ্যবর্তী কোন কাজের দিনে এই ছুটি প্রদান করিয়া সংশ্লিষ্ট দুইটি ছুটির সহিত সংযুক্ত করিবার অনুমতি দেওয়া যাইবে না।</p>'
      + '</div></div></div>';
  }

  /* ---------- Exchange form (A4 width x half A4 height) ---------- */
  function exHtml(V){
    var r = function(n, label, inner, cls){ return '<div class="xf-r ' + (cls || '') + '"><span class="n">' + n + '</span><span class="l">' + label + '</span><span class="c">' + (label ? ':' : '') + '</span><div class="m">' + inner + '</div></div>'; };
    var T = function(t){ return '<span class="t">' + t + '</span>'; };
    return '<div class="xf-sheet xf-ex">'
      + '<div class="xf-hdr"><img alt="" src="' + HDR + '"></div>'
      + '<div class="xf-addr">হযরত শাহজালাল আন্তর্জাতিক বিমান বন্দর কুর্মিটোলা, ঢাকা-১২২৯</div>'
      + '<div class="xf-addr2">এটিএস শাখা</div>'
      + '<div class="xf-boxt"><span>কর্তব্য পরিবর্তন ফরম</span></div>'
      + r('১।', 'আবেদনকারীর নাম / পদবী', fill(V, 'name'))
      + r('', 'ঠিকানা', fill(V, 'addr'))
      + r('২।', 'বিনিময়ে কর্তব্য কাজ', T('তারিখ:') + fill(V, 'd1', 'w2') + '<span class="gap"></span>' + T('সময়:') + fill(V, 't1', 'w1'))
      + r('', '', T('কর্তব্যস্থল:') + fill(V, 'p1'))
      + r('৩।', 'বিনিময়ে কখন কর্তব্য করিবেন', T('তারিখ:') + fill(V, 'd2', 'w2') + '<span class="gap"></span>' + T('সময়:') + fill(V, 't2', 'w1'))
      + r('', '', T('কর্তব্যস্থল:') + fill(V, 'p2', 'w2') + '<span class="gap"></span><span class="sgn w1" data-sig="exA">' + sgi(V, 'exA') + 'আবেদনকারীর স্বাক্ষর</span>', 'sg')
      + r('৪।', 'যিনি বিনিময় করিতে সম্মত', T('নাম/পদবী:') + fill(V, 'pname'))
      + r('', '', T('ঠিকানা:') + fill(V, 'paddr', 'w2') + '<span class="gap"></span><span class="sgn w1" data-sig="exB">' + sgi(V, 'exB') + 'স্বাক্ষর ও তারিখ' + (V && V.pdate ? ': ' + esc(V.pdate) : '') + '</span>', 'sg')
      + r('৫।', 'নিয়ন্ত্রক কর্মকর্তার মন্তব্য', fill(V, 'remark'))
      + '<div class="xf-r sg"><span class="n"></span><span class="l"></span><span class="c"></span><div class="m"><span class="w2"></span><span class="gap"></span><span class="sgn w1" data-sig="exC">' + sgi(V, 'exC') + 'স্বাক্ষর ও তারিখ</span></div></div>'
      + '</div>';
  }

  /* ---------- NOC letter (A4 portrait, মূল চিঠির হুবহু লেআউট; ফাঁকা ঘরগুলো এডিট স্ক্রিনে বসানো যায়) ---------- */
  function bnDate(s){ return String(s).replace(/\d/g, function(c){ return '০১২৩৪৫৬৭৮৯'.charAt(c); }); }
  /* a date cell: not typed, but picked on the calendar; the shown text is already Bangla */
  function dfill(V, k){ var t = V && V[k] && !isBlank(V[k]) ? String(V[k]) : ''; return '<span class="xf-fill xf-dpk' + (t ? '' : ' xf-empty') + '" data-dk="' + k + '">' + (t ? esc(t) : '') + '</span>'; }
  /* tables added in pen mode: vals.tbls = [{rows:[[text,...],...]}]; the controls are hidden outside pen mode, so export has no controls */
  var MAIN_HEAD = ['ক্রমিক নং', 'প্রতিষ্ঠান/কর্তৃপক্ষ', 'বিজ্ঞপ্তি প্রকাশের তারিখ', 'স্মারক নং', 'পদের নাম'];
  /* the main table (where the sentence used to be) is always there; it is kept as the first entry of vals.tbls */
  function ensureMain(){
    vals.tbls = vals.tbls || [];
    if(!vals.tbls.some(function(t){ return t.main; })) vals.tbls.unshift({ main:true, rows:[MAIN_HEAD.slice(), ['', '', '', '', '']] });
  }
  function tblHtml(V, main){
    var tb = (V && V.tbls) || [];
    return tb.map(function(t, i){
      if(!!t.main !== !!main) return '';
      var rows = t.rows || [];
      var body = rows.map(function(r, ri){
        return '<tr>' + r.map(function(c, ci){ return '<td class="xf-tc' + (t.main && ri === 0 ? ' xf-th' : '') + '" data-tc="' + i + ',' + ri + ',' + ci + '">' + esc(c || '') + '</td>'; }).join('') + '</tr>';
      }).join('');
      var ctl = '<div class="xf-tctl">'
        + '<button type="button" data-tb="' + i + '" data-tbc="rowadd">+ Row</button>'
        + '<button type="button" data-tb="' + i + '" data-tbc="rowdel">− Row</button>'
        + '<button type="button" data-tb="' + i + '" data-tbc="coladd">+ Col</button>'
        + '<button type="button" data-tb="' + i + '" data-tbc="coldel">− Col</button>'
        + '<button type="button" data-tb="' + i + '" data-tbc="del">✕ Table</button></div>';
      var cw = colPct(rows);
      return '<div class="xf-ntb" data-tb="' + i + '"><table class="xf-nt"><colgroup>' + cw.map(function(p){ return '<col style="width:' + p.toFixed(2) + '%">'; }).join('') + '</colgroup><tbody>' + body + '</tbody></table>' + ctl + '</div>';
    }).join('');
  }
  /* column share (%) from the text: header's longest word, or the longest entry capped at 28 characters; minimum 6% per column */
  function colPct(rows){
    var n = rows[0] ? rows[0].length : 0, w = [];
    for(var c = 0; c < n; c++){
      var words = String(rows[0][c] || '').split(/[\s\/]+/), lw = words.reduce(function(m, x){ return Math.max(m, Array.from(x).length); }, 0);
      var mx = rows.slice(1).reduce(function(m, r){ return Math.max(m, Array.from(String(r[c] || '')).length); }, 0);
      w.push(Math.min(lw, 9) + Math.min(mx, 28) * 0.5 + 2 + (mx ? 0 : 0));
    }
    var tot = w.reduce(function(a, b){ return a + b; }, 0) || 1;
    var pct = w.map(function(x){ return Math.max(6, x / tot * 100); }), sum = pct.reduce(function(a, b){ return a + b; }, 0);
    return pct.map(function(p){ return p / sum * 100; });
  }
  function ntAdd(){
    vals.tbls = (vals.tbls || []).concat([{ rows:[['', '', ''], ['', '', ''], ['', '', '']] }]);
    save(); preview();
  }
  function ntOp(i, op){
    var list = vals.tbls || [], t = list[i]; if(!t) return;
    var rows = t.rows || [], cols = rows[0] ? rows[0].length : 0;
    if(op === 'rowadd') rows.push(new Array(cols).fill(''));
    else if(op === 'rowdel'){ if(rows.length > 1) rows.pop(); else list.splice(i, 1); }
    else if(op === 'coladd') rows.forEach(function(r){ r.push(''); });
    else if(op === 'coldel'){ if(cols > 1) rows.forEach(function(r){ r.pop(); }); else list.splice(i, 1); }
    else if(op === 'del') list.splice(i, 1);
    vals.tbls = list; save(); preview();
  }
  /* fixed text of the letter: same look as before, but editable with the pen tool; an edited value is kept in vals['fx:id'] */
  function fx(V, id, text){
    var v = (V && V['fx:' + id] !== undefined) ? V['fx:' + id] : text;
    return '<span class="xf-fill xf-fx" data-k="fx:' + id + '" data-def="' + esc(text) + '">' + esc(v) + '</span>';
  }
  function nocHtml(V){
    var pm = /বিভিন্ন/.test((V && V.post) || '') ? 'postB' : 'post';
    return '<div class="xf-sheet xf-noc">'
      + '<div class="xf-nd">' + fx(V, 'l_date', 'তারিখ:') + ' ' + dfill(V, 'ldate') + '</div>'
      + '<div class="xf-ad">' + fx(V, 'ad1', 'বরাবর') + '<br>' + fx(V, 'ad2', 'চেয়ারম্যান') + '<br>' + fx(V, 'ad3', 'বেসামরিক বিমান চলাচল কর্তৃপক্ষ') + '<br>' + fx(V, 'ad4', 'কুর্মিটোলা, ঢাকা-১২২৯।') + '</div>'
      + '<div class="xf-l">' + fx(V, 'mon', 'মনোযোগ: পরিচালক (প্রশাসন), সিএএবি, সদরদপ্তর, কুর্মিটোলা, ঢাকা।') + '</div>'
      + '<div class="xf-l">' + fx(V, 'madh', 'মাধ্যম: যথাযথ কর্তৃপক্ষ।') + '</div>'
      + '<div class="xf-sbj">' + fx(V, 'sb0', 'বিষয়: ') + '<span class="xf-txt">' + fill(V, 'org') + fx(V, 'sb1', ' কর্তৃক প্রকাশিত নিয়োগ বিজ্ঞপ্তির ') + fill(V, 'post') + fx(V, 'sb2', ' পদে আবেদনের জন্য ছাড়পত্র প্রদান প্রসঙ্গে।') + '</span></div>'
      + '<div class="xf-l">' + fx(V, 'mh', 'মহোদয়,') + '</div>'
      + (fxPen ? '<div class="xf-p">' + fx(V, 'b1a_p', 'বিনীত নিবেদন এই যে, আমি নিম্ন স্বাক্ষরকারী বর্তমানে বাংলাদেশ বেসামরিক বিমান চলাচল কর্তৃপক্ষ (বেবিচক) এর হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর (হশাআবি), এটিএম শাখায় এরোড্রাম সহকারী পদে কর্মরত আছি। ') + fx(V, 'b1f', 'নিম্নবর্ণিত পদ সমূহে আমি আবেদন করতে ইচ্ছুক :') + '</div>' + tblHtml(V, true) : '<div class="xf-p">' + fx(V, 'b1a', 'বিনীত নিবেদন এই যে, আমি নিম্ন স্বাক্ষরকারী বর্তমানে বাংলাদেশ বেসামরিক বিমান চলাচল কর্তৃপক্ষ (বেবিচক) এর হযরত শাহজালাল আন্তর্জাতিক বিমানবন্দর (হশাআবি), এটিএম শাখায় এরোড্রাম সহকারী পদে কর্মরত আছি। গত ') + dfill(V, 'ndate') + fx(V, 'b1b', ' তারিখে ') + fill(V, 'org') + fx(V, 'b1c', ' কর্তৃক স্মারক নং ') + fill(V, 'smarak') + fx(V, 'b1d', ' এর মাধ্যমে প্রকাশিত নিয়োগ বিজ্ঞপ্তির ') + fill(V, pm) + fx(V, 'b1e', ' পদে আমি আবেদন করতে ইচ্ছুক।') + '</div>')
      + '<div class="xf-p">' + fx(V, 'b2a', 'অতএব মহোদয়ের নিকট বিনীত নিবেদন এই যে, ') + fill(V, 'org') + fx(V, 'b2b', ' এর প্রকাশিত নিয়োগ বিজ্ঞপ্তি এর উপরোক্ত পদসমূহে আবেদনের অনুমতি দিয়ে ছাড়পত্র প্রদানে আপনার একান্ত মর্জি হয়।') + '</div>'
      + '<div class="xf-sgn">' + fx(V, 'nib', 'নিবেদক')
      + '<div class="xf-sg" data-sig="sig">' + sgi(V, 'sig') + '</div>'
      + '<div>' + fill(V, 'nm') + '</div>'
      + '<div>' + fx(V, 'dsg', 'এরোড্রাম সহকারী') + '</div>'
      + '<div>' + fx(V, 'addr', 'হশাআবি, কুর্মিটোলা, ঢাকা') + '</div>'
      + '<div>' + fx(V, 'idl', 'আইডি: ') + fill(V, 'eid') + '</div>'
      + '<div style="margin-top:6mm">' + fx(V, 'att', 'সংযুক্তি: নিয়োগ বিজ্ঞপ্তি') + '<span class="xf-plus" data-att="add">+</span>' + (V && V.attName ? '<span class="xf-attc">📎 ' + esc(V.attName) + ' <b data-attx="1">✕</b></span>' : '') + '</div></div>'
      + (fxPen ? tblHtml(V, false) : '')
      + '</div>';
  }

  var FORMS = {
    cl: { title:'CL Form — নৈমিত্তিক ছুটির দরখাস্ত', page:'210mm 297mm', w:210, h:297, png:'CL-Form.png', defaults:{ office:"নির্বাহী পরিচালকের দপ্তর,হশাআবি,ATM শাখা" }, html:clHtml, groups:[
      { t:'দরখাস্তকারী', f:[['office','অফিস'],['name','১। নাম ও পদবী'],['total','২। মোট জমাকৃত ছুটির পরিমান'],['period','৩। প্রার্থিত ছুটির সময় কাল ও পরিমান'],['reason','৪। ছুটির কারণ'],['addr','৫। ছুটি সময়কালীন ঠিকানা'],['adate','তারিখ']] },
      { t:'ঊর্ধ্বতন কর্তৃপক্ষ', f:[['rec1','সুপারিশ (১ম লাইন)'],['rec2','সুপারিশ (২য় লাইন)'],['rpost','পদবী'],['rdate','তারিখ']] },
      { t:'ছুটি মঞ্জুরকারী কর্মকর্তা', f:[['com1','মন্তব্য (১ম লাইন)'],['com2','মন্তব্য (২য় লাইন)'],['cdate','তারিখ']] } ] },
    ex: { title:'Exchange Form — কর্তব্য পরিবর্তন ফরম', page:'210mm 297mm', w:210, h:148.5, png:'Exchange-Form.png', defaults:{}, html:exHtml, groups:[
      { t:'১। আবেদনকারী', f:[['name','নাম / পদবী'],['addr','ঠিকানা']] },
      { t:'২। বিনিময়ে কর্তব্য কাজ', f:[['d1','তারিখ'],['t1','সময়'],['p1','কর্তব্যস্থল']] },
      { t:'৩। বিনিময়ে কখন কর্তব্য করিবেন', f:[['d2','তারিখ'],['t2','সময়'],['p2','কর্তব্যস্থল']] },
      { t:'৪। যিনি বিনিময় করিতে সম্মত', f:[['pname','নাম / পদবী'],['paddr','ঠিকানা'],['pdate','স্বাক্ষরের তারিখ (ঐচ্ছিক)']] },
      { t:'৫। নিয়ন্ত্রক কর্মকর্তা', f:[['remark','মন্তব্য','area']] } ] },
    noc: { title:'NOC — ছাড়পত্র', page:'210mm 297mm', w:210, h:297, png:'NOC.png', defaults:{}, html:nocHtml, groups:[
      { t:'তারিখ ও নিয়োগ বিজ্ঞপ্তি', f:[['ldate','চিঠির তারিখ (পিক করুন)'],['ndate','বিজ্ঞপ্তির তারিখ (পিক করুন)'],['org','বিসিআইসি-এর নাম'],['smarak','স্মারক নং'],['post','পদের নাম']] },
      { t:'আবেদনকারী', f:[['nm','নাম'],['eid','আইডি']] } ] }
  };
  window.hsiaFormHtml = function(key, V){ return FORMS[key].html(V || {}); };
  window.hsiaFormMeta = FORMS;

  var ov = null, cur = null, vals = {}, pageStyle = null, printRoot = null;
  var nocFile = null, nocAtt = null, fxPen = false;   /* the attached notice PDF: bytes live in memory only (not saved to localStorage) */
  function key(k){ return 'hsia_form_' + k; }
  function load(k){
    if(k === 'noc'){ try{ localStorage.removeItem(key(k)); }catch(e){} return withDefaults(k, {}); }   /* NOC always starts blank: every application is filled in again */
    var v = {}; try{ v = JSON.parse(localStorage.getItem(key(k)) || '{}') || {}; }catch(e){ v = {}; } return withDefaults(k, v);
  }
  function withDefaults(k, v){ var d = FORMS[k].defaults || {}; for(var n in d){ if(!v[n]) v[n] = d[n]; } return v; }
  function save(){ try{ localStorage.setItem(key(cur), JSON.stringify(vals)); }catch(e){} }
  function build(){
    injectCss();
    ov = document.createElement('div'); ov.className = 'xf-ov'; ov.hidden = true;
    ov.innerHTML = '<div class="xf-top"><button type="button" data-x="close" aria-label="Close">✕</button><div class="xf-tt"></div><button type="button" data-x="pen" title="Edit letter text" hidden>✏️</button><button type="button" data-x="ntadd" title="Add table" hidden>▦</button><button type="button" data-x="reset" title="সব মুছুন">↺</button><button type="button" class="ico" data-x="png" aria-label="PNG ডাউনলোড" title="PNG ডাউনলোড (A4)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M5 21h14"/></svg></button><button type="button" class="pri" data-x="print">🖨️ প্রিন্ট</button></div>'
      + '<div class="xf-body"><div class="xf-pv"><div class="xf-pvin"></div></div></div>';
    document.body.appendChild(ov);
    nocFile = document.createElement('input'); nocFile.type = 'file'; nocFile.accept = 'application/pdf'; nocFile.hidden = true; ov.appendChild(nocFile);
    nocFile.addEventListener('change', function(){
      var f = nocFile.files && nocFile.files[0]; if(!f) return;
      var r = new FileReader(); r.onload = function(){ nocAtt = new Uint8Array(r.result); vals.attName = f.name; save(); preview(); }; r.readAsArrayBuffer(f);
      nocFile.value = '';
    });
    pageStyle = document.createElement('style'); pageStyle.id = 'xfPageStyle'; document.head.appendChild(pageStyle);
    printRoot = document.createElement('div'); printRoot.id = 'xfPrint'; document.body.appendChild(printRoot);
    ov.addEventListener('click', function(e){
      if(dutyClick(e)) return;
      var inPv = function(el){ return !!el && ov.querySelector('.xf-pv').contains(el); };
      var at = e.target.closest && e.target.closest('[data-att]'); if(inPv(at)){ nocFile.click(); return; }
      var ax = e.target.closest && e.target.closest('[data-attx]'); if(inPv(ax)){ nocAtt = null; delete vals.attName; save(); preview(); return; }
      var ff = e.target.closest && e.target.closest('.xf-fill[data-k]'); if(inPv(ff) && document.activeElement !== ff && (!ff.classList.contains('xf-fx') || fxPen)){ ff.focus(); }
      var tcb = e.target.closest && e.target.closest('[data-tbc]'); if(tcb && inPv(tcb)){ ntOp(+tcb.getAttribute('data-tb'), tcb.getAttribute('data-tbc')); return; }
      var sg = e.target.closest && e.target.closest('[data-sig]'); if(sg && ov.querySelector('.xf-pv').contains(sg)){ openSig(sg.getAttribute('data-sig')); return; }
      var b = e.target.closest && e.target.closest('[data-x]'); if(!b) return; var a = b.getAttribute('data-x');
      if(a === 'pen'){ fxPen = !fxPen; preview(); return; }
      if(a === 'ntadd'){ ntAdd(); return; }
      if(a === 'close') close(); else if(a === 'print') doPrint(); else if(a === 'png') doPng(b); else if(a === 'reset'){ if(confirm('এই ফর্মের সব লেখা মুছে ফেলবেন?')){ vals = withDefaults(cur, {}); save(); preview(); } }
    });
    /* switch the field to editable text on pointerdown (before the browser focuses it), so the keyboard opens on the first tap */
    ov.addEventListener('pointerdown', function(e){
      var fe = e.target.closest && e.target.closest('.xf-fill[data-k]');
      if(!fe || fe.classList.contains('xf-editing') || !ov.querySelector('.xf-pv').contains(fe) || (fe.classList.contains('xf-fx') && !fxPen)) return;
      var kk = fe.getAttribute('data-k'); fe.classList.add('xf-editing'); fe.classList.remove('xf-empty'); fe.textContent = fieldText(fe, kk);
    });
    function fk(t){ return t && t.classList && t.classList.contains('xf-fill') && t.getAttribute('data-k') ? t.getAttribute('data-k') : null; }
    function tcIdx(t){ var p = (t && t.getAttribute && t.getAttribute('data-tc') || '').split(','); return p.length === 3 ? [+p[0], +p[1], +p[2]] : null; }
    ov.addEventListener('pointerdown', function(e){
      var tc = e.target.closest && e.target.closest('.xf-tc'); if(!tc || !fxPen || !ov.querySelector('.xf-pv').contains(tc)) return;
      var ix = tcIdx(tc); if(!ix || !vals.tbls || !vals.tbls[ix[0]]) return;
      tc.classList.add('xf-editing'); tc.textContent = vals.tbls[ix[0]].rows[ix[1]][ix[2]] || '';
    });
    ov.addEventListener('input', function(e){
      var tc = e.target, ix = tcIdx(tc); if(!ix || !vals.tbls || !vals.tbls[ix[0]]) return;
      vals.tbls[ix[0]].rows[ix[1]][ix[2]] = (tc.textContent || '').replace(/\u00a0/g, ' '); save();
    });
    ov.addEventListener('focusout', function(e){
      var tc = e.target, ix = tcIdx(tc); if(!ix || !vals.tbls || !vals.tbls[ix[0]]) return;
      tc.classList.remove('xf-editing'); paintFill(tc, vals.tbls[ix[0]].rows[ix[1]][ix[2]] || '');
    });
    /* the text an editable field shows when it is focused: its value, or the letter's own text for fixed text */
    function fieldText(el, k){ return vals[k] !== undefined ? vals[k] : (el.getAttribute('data-def') || ''); }
    ov.addEventListener('focusin', function(e){
      var t = e.target, k = fk(t); if(!k || t.classList.contains('xf-editing')) return;
      t.classList.add('xf-editing'); t.classList.remove('xf-empty'); t.textContent = fieldText(t, k);
      try{ var r = document.createRange(); r.selectNodeContents(t); r.collapse(false); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }catch(x){}
    });
    ov.addEventListener('focusout', function(e){
      var t = e.target, k = fk(t); if(!k) return;
      t.classList.remove('xf-editing'); renderFill(t);
      setTimeout(function(){ if(pend && !ov.querySelector('.xf-fill.xf-editing')){ pend = false; preview(); } }, 300);
    });
    ov.addEventListener('input', function(e){ var t = e.target, k = fk(t); if(k){ var tx = (t.textContent || '').replace(/\u00a0/g, ' '); if(isBlank(tx)) delete vals[k]; else vals[k] = tx; save(); paintAll(k, vals[k] || '', t); } });
    ov.addEventListener('keydown', function(e){ var k = fk(e.target); if(k && k !== 'remark' && e.key === 'Enter') e.preventDefault(); });
    ov.addEventListener('paste', function(e){ if(!fk(e.target)) return; e.preventDefault(); var tx = ((e.clipboardData || window.clipboardData).getData('text') || '').replace(/\r?\n/g, ' '); document.execCommand('insertText', false, tx); });
    window.addEventListener('resize', function(){ if(ov && !ov.hidden) fit(); });
  }
  var pend = false;
  function fit(){
    var f = FORMS[cur], pv = ov.querySelector('.xf-pv'), inn = ov.querySelector('.xf-pvin');
    var pxw = f.w * 96 / 25.4, pxh = f.h * 96 / 25.4, s = Math.min(1, (pv.clientWidth || 340) / pxw);
    inn.style.width = pxw + 'px'; inn.style.height = pxh + 'px'; inn.style.transform = 'scale(' + s + ')';
    pv.style.height = Math.ceil(pxh * s) + 'px';
  }
  /* paints one field's value (Bijoy-converted when SutonnyMJ is on) */
  function paintFill(el, v){
    if(!v){ el.textContent = ''; el.classList.add('xf-empty'); }   /* empty stays truly empty: an NBSP would be drawn as "ড়" in SutonnyMJ (Bijoy) */
    else { el.classList.remove('xf-empty'); el.innerHTML = smj ? toSmj(esc(v)) : esc(v); }
  }
  /* one value, several places: a field that appears twice on the sheet (NOC: সংস্থা, পদ in বিষয় and in the body) is painted in every place */
  function paintAll(kk, v, except){
    if(!ov) return;
    Array.prototype.forEach.call(ov.querySelectorAll('.xf-fill[data-k="' + kk + '"]'), function(x){ if(x !== except) paintFill(x, v); });
  }
  function renderFill(el){   /* redraw one field after editing, in every place it appears */
    var kk = el.getAttribute('data-k'), v = vals[kk] || '';
    if(isBlank(v)){ delete vals[kk]; save(); v = ''; }
    if(!v && kk.indexOf('fx:') === 0) v = el.getAttribute('data-def') || '';   /* a cleared fixed text goes back to the letter's text */
    paintAll(kk, v, null);
    if(cur === 'noc' && kk === 'post') setTimeout(preview, 0);   /* 'বিভিন্ন' switches the body post field between linked and independent */
  }
  function preview(){
    var f = FORMS[cur], inn = ov.querySelector('.xf-pvin');
    if(cur === 'noc') ensureMain();
    inn.innerHTML = sheetHtml(f, vals);
    var pb = ov.querySelector('[data-x="pen"]'); if(pb){ pb.hidden = cur !== 'noc'; pb.classList.toggle('on', fxPen && cur === 'noc'); }
    var tbb = ov.querySelector('[data-x="ntadd"]'); if(tbb) tbb.hidden = !(fxPen && cur === 'noc');
    Array.prototype.forEach.call(inn.querySelectorAll('.xf-tc'), function(c){ c.contentEditable = (fxPen && cur === 'noc') ? 'true' : 'false'; });
    ov.classList.toggle('xf-penon', fxPen && cur === 'noc');
    Array.prototype.forEach.call(inn.querySelectorAll('.xf-fill[data-k]'), function(el){
      if(el.classList.contains('xf-fx') && !(fxPen && cur === 'noc')) return;   /* fixed text: editable only while the pen tool is on */
      try{ el.contentEditable = 'plaintext-only'; }catch(e){}
      if(el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
      el.spellcheck = false; el.setAttribute('autocapitalize', 'off'); el.setAttribute('autocomplete', 'off');
    });
    decorateDuty(inn);
    decorateDates(inn);
    fit();
  }
  /* date cells: a transparent native date input covers each cell, so one tap opens the calendar */
  function decorateDates(inn){
    Array.prototype.forEach.call(inn.querySelectorAll('.xf-dpk[data-dk]'), function(sp){
      var k = sp.getAttribute('data-dk'), inp = document.createElement('input');
      inp.type = 'date'; inp.className = 'xf-dinp';
      /* inline !important: the app's own stylesheet shows date inputs as boxes; this one must stay an invisible tap target over the cell */
      sp.style.setProperty('position', 'relative', 'important');
      var ov2 = { position:'absolute', left:'0', top:'0', width:'100%', height:'100%', margin:'0', padding:'0', border:'0', opacity:'0', 'z-index':'2', background:'transparent', 'font-size':'16px', display:'block' };
      Object.keys(ov2).forEach(function(p){ inp.style.setProperty(p, ov2[p], 'important'); });
      if(vals[k + '_iso']) inp.value = vals[k + '_iso'];
      inp.addEventListener('change', function(){
        if(inp.value){ var p = inp.value.split('-'); vals[k] = bnDate(p[2] + '/' + p[1] + '/' + p[0]) + ' খ্রি.'; vals[k + '_iso'] = inp.value; }
        else { delete vals[k]; delete vals[k + '_iso']; }
        save(); preview();
      });
      sp.appendChild(inp);
    });
  }
  function open(k){
    if(!FORMS[k]) return; if(!ov) build();
    ensureSmj().then(function(){ if(ov && !ov.hidden && cur === k){ if(ov.querySelector('.xf-fill.xf-editing')) pend = true; else preview(); } });
    cur = k; vals = load(k); ov.querySelector('.xf-tt').textContent = FORMS[k].title;
    ov.hidden = false; document.documentElement.style.overscrollBehavior = 'none';
    preview(); ov.querySelector('.xf-body').scrollTop = 0;
    setTimeout(function(){ if(ov && !ov.hidden) fit(); }, 80);
  }
  function close(){ if(ov) ov.hidden = true; document.documentElement.style.overscrollBehavior = ''; }   /* open() turns pull-to-refresh off while the editor is on screen; give it back when the editor closes */
  function doPrint(){
    ensureSmj().then(smjFonts).then(doPrint2);
  }
  function doPrint2(){
    var f = FORMS[cur];
    printRoot.innerHTML = sheetHtml(f, vals);
    pageStyle.textContent = '@page{ size:' + f.page + '; margin:0; }';
    document.body.classList.add('xf-printing');
    var done = function(){ document.body.classList.remove('xf-printing'); pageStyle.textContent = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    var imgs = Array.prototype.slice.call(printRoot.querySelectorAll('img')), go = function(){ setTimeout(function(){ try{ window.print(); }catch(e){ done(); alert('এই ব্রাউজার থেকে প্রিন্ট চালু করা যায়নি।'); } }, 150); };
    Promise.race([ Promise.all(imgs.map(function(im){ return im.complete ? 0 : new Promise(function(r){ im.onload = im.onerror = r; }); })), new Promise(function(r){ setTimeout(r, 2500); }) ]).then(go);
  }

  /* ---------- PNG export: A4 page, as sharp as the device allows (600 dpi, falls back to lower if the phone runs out of memory) ---------- */
  var hdrData = null;
  function toDataUrl(url){
    return fetch(url).then(function(r){ if(!r.ok) throw new Error('img'); return r.blob(); }).then(function(b){
      return new Promise(function(res, rej){ var fr = new FileReader(); fr.onload = function(){ res(fr.result); }; fr.onerror = rej; fr.readAsDataURL(b); });
    });
  }
  function crcTable(){ var t = [], c, n, k; for(n = 0; n < 256; n++){ c = n; for(k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }
  function setDpi(buf, dpi){   // write a pHYs chunk so viewers/printers know it is A4 at this dpi
    try{
      var src = new Uint8Array(buf), ppm = Math.round(dpi / 0.0254), chunk = new Uint8Array(21), dv = new DataView(chunk.buffer), T = crcTable();
      dv.setUint32(0, 9); chunk.set([0x70, 0x48, 0x59, 0x73], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1;
      var c = 0xFFFFFFFF; for(var i = 4; i < 17; i++) c = T[(c ^ chunk[i]) & 255] ^ (c >>> 8); dv.setUint32(17, (c ^ 0xFFFFFFFF) >>> 0);
      var out = new Uint8Array(src.length + 21); out.set(src.subarray(0, 33), 0); out.set(chunk, 33); out.set(src.subarray(33), 54);
      return out;
    }catch(e){ return new Uint8Array(buf); }
  }
  function sheetSvg(f, pw, ph){
    var box = document.createElement('div'); box.innerHTML = sheetHtml(f, vals);
    var im = box.querySelector('img'); if(im && hdrData) im.setAttribute('src', hdrData);
    var markup = new XMLSerializer().serializeToString(box.firstChild);
    var css = ((smj ? smj.faceCss : '') + XF_CSS.split('/* ---- edit screen ---- */')[0]).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    var sw = f.w * 96 / 25.4, sh = f.h * 96 / 25.4;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + pw + '" height="' + ph + '" viewBox="0 0 ' + pw + ' ' + ph + '">'
      + '<foreignObject x="0" y="0" width="' + sw + '" height="' + sh + '"><div xmlns="http://www.w3.org/1999/xhtml" style="width:' + sw + 'px;height:' + sh + 'px;background:#fff"><style>' + css + '</style>' + markup + '</div></foreignObject></svg>';
  }
  function renderPng(f){
    var pw = 210 * 96 / 25.4, ph = 297 * 96 / 25.4;
    var p = hdrData ? Promise.resolve() : toDataUrl(HDR).then(function(d){ hdrData = d; });
    return p.then(function(){ return ensureSmj(); }).then(smjFonts).then(function(){ return (document.fonts && document.fonts.ready) || 0; }).then(function(){
      var img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sheetSvg(f, pw, ph));
      return (img.decode ? img.decode() : new Promise(function(r, j){ img.onload = r; img.onerror = j; })).then(function(){ return img; });
    }).then(function(img){
      /* the first draw makes the browser load the font embedded in the SVG; give it a moment, then draw the real page */
      if(!smj) return img;
      try{ var w0 = document.createElement('canvas'); w0.width = 40; w0.height = 56; w0.getContext('2d').drawImage(img, 0, 0, 40, 56); }catch(e){}
      return new Promise(function(r){ setTimeout(function(){ r(img); }, 800); });
    }).then(function(img){
      var tiers = [600, 450, 300, 200], i = 0;
      function attempt(){
        if(i >= tiers.length) return Promise.reject(new Error('canvas'));
        var dpi = tiers[i++], W = Math.round(210 / 25.4 * dpi), H = Math.round(297 / 25.4 * dpi);
        var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        var cx = cv.getContext('2d'); if(!cx) return attempt();
        try{
          cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H); cx.drawImage(img, 0, 0, W, H);
          if(cx.getImageData(0, 0, 1, 1).data[3] !== 255) { cv.width = cv.height = 1; return attempt(); }
        }catch(e){ cv.width = cv.height = 1; return attempt(); }
        return new Promise(function(res){ cv.toBlob(res, 'image/png'); }).then(function(b){
          cv.width = cv.height = 1;
          if(!b || !b.size) return attempt();
          return b.arrayBuffer().then(function(buf){ return new Blob([setDpi(buf, dpi)], { type:'image/png' }); });
        });
      }
      return attempt();
    });
  }
  /* NOC export: A4 PDF (A4 size = blank.js PAPERS.a4, 595.28 x 841.89 pt). The application comes first, then the attached notice PDF. */
  var PDFLIB_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js', pdfLibP = null;
  function loadPdfLib(){
    if(window.PDFLib) return Promise.resolve(window.PDFLib);
    if(!pdfLibP) pdfLibP = new Promise(function(res, rej){
      var s = document.createElement('script'); s.src = PDFLIB_URL;
      s.onload = function(){ window.PDFLib ? res(window.PDFLib) : rej(new Error('pdf-lib')); };
      s.onerror = function(){ s.remove(); pdfLibP = null; rej(new Error('pdf-lib')); };
      document.head.appendChild(s);
    });
    return pdfLibP;
  }
  /* attached notice PDF: pages are shown as thumbnails (pdf.js) so the user can cross out the pages that must not go into the final PDF */
  var PDFJS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', PDFJS_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js', pdfJsP = null;
  var nocAppBlob = null, nocSkip = {};
  function loadPdfJs(){
    if(window.pdfjsLib && window.pdfjsLib.getDocument) return Promise.resolve(window.pdfjsLib);
    if(!pdfJsP) pdfJsP = new Promise(function(res, rej){
      var s = document.createElement('script'); s.src = PDFJS_URL;
      s.onload = function(){ if(!window.pdfjsLib){ rej(new Error('pdfjs')); return; } window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; res(window.pdfjsLib); };
      s.onerror = function(){ s.remove(); pdfJsP = null; rej(new Error('pdfjs')); };
      document.head.appendChild(s);
    });
    return pdfJsP;
  }
  function nocSave(bytes, name){
    var u = URL.createObjectURL(new Blob([bytes], { type:'application/pdf' })), a = document.createElement('a');
    a.href = u; a.download = name || 'NOC.pdf'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(u); }, 15000);
  }
  /* final PDF: the application page (unless crossed out) + the attached PDF's pages that are not crossed out */
  /* selected pages of the attached PDF as white-background JPEGs (pdf.js renders them; this avoids pdf-lib page copying, which fails on some PDFs) */
  function rasterAttached(skip){
    return loadPdfJs().then(function(pj){ return pj.getDocument({ data: nocAtt.slice() }).promise; }).then(function(doc){
      var idx = [], out = [], chain = Promise.resolve();
      for(var i = 0; i < doc.numPages; i++) if(!skip[i]) idx.push(i);
      idx.forEach(function(i){
        chain = chain.then(function(){ return doc.getPage(i + 1).then(function(pg){
          var vp1 = pg.getViewport({ scale:1 }), vp = pg.getViewport({ scale:2 }), cv = document.createElement('canvas'), cx;
          cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
          cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
          return pg.render({ canvasContext: cx, viewport: vp }).promise
            .then(function(){ return new Promise(function(res){ cv.toBlob(res, 'image/jpeg', 0.92); }); })
            .then(function(bl){ return bl.arrayBuffer(); })
            .then(function(ab){ out.push({ w: vp1.width, h: vp1.height, bytes: new Uint8Array(ab) }); });
        }); });
      });
      return chain.then(function(){ return out; });
    });
  }
  /* final PDF: application page(s) first (x2 when a notice is attached), then the selected notice pages */
  function nocBuild(withApp, skip){
    var pagesP = nocAtt ? rasterAttached(skip) : Promise.resolve([]);
    return Promise.all([ loadPdfLib(), pagesP ]).then(function(r){
      var L = r[0], imgs = r[1], copies = imgs.length ? 2 : 1;
      return L.PDFDocument.create().then(function(doc){
        var p = Promise.resolve();
        if(withApp){
          p = nocAppBlob.arrayBuffer().then(function(ab){ return doc.embedPng(new Uint8Array(ab)); }).then(function(im){
            for(var c = 0; c < copies; c++) doc.addPage([595.28, 841.89]).drawImage(im, { x:0, y:0, width:595.28, height:841.89 });
          });
        }
        imgs.forEach(function(pg){
          p = p.then(function(){ return doc.embedJpg(pg.bytes); }).then(function(im){
            doc.addPage([pg.w, pg.h]).drawImage(im, { x:0, y:0, width:pg.w, height:pg.h });
          });
        });
        return p.then(function(){ return doc.save(); });
      });
    });
  }
  /* one small thumbnail per page of the attached PDF */
  function attachThumbs(){
    return loadPdfJs().then(function(pj){ return pj.getDocument({ data: nocAtt.slice() }).promise; }).then(function(doc){
      var out = [], chain = Promise.resolve();
      for(var n = 1; n <= doc.numPages; n++) (function(n){
        chain = chain.then(function(){ return doc.getPage(n).then(function(pg){
          var v0 = pg.getViewport({ scale:1 }), vp = pg.getViewport({ scale: 260 / v0.width }), cv = document.createElement('canvas');
          cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
          return pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise.then(function(){ out.push({ i:n - 1, url: cv.toDataURL('image/jpeg', .85) }); });
        }); });
      })(n);
      return chain.then(function(){ return out; });
    });
  }
  var xnCssDone = false;
  function injectXnCss(){
    if(xnCssDone) return; xnCssDone = true;
    var st = document.createElement('style');
    st.textContent = '.xn-ov{position:fixed;inset:0;z-index:20002;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:10px;}'
      + '.xn-box{background:#1b1b1f;color:#ececf0;border-radius:14px;width:100%;max-width:560px;max-height:92vh;display:flex;flex-direction:column;padding:12px;box-sizing:border-box;font-family:inherit;}'
      + '.xn-h{font-size:16px;font-weight:700;margin:2px 4px;}.xn-note{font-size:12.5px;color:#a9a9b3;margin:4px 4px 8px;line-height:1.5;}'
      + '.xn-grid{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;padding:4px;flex:1 1 auto;}'
      + '.xn-card{position:relative;border:1px solid #3b3b42;border-radius:8px;padding:4px;background:#101012;}'
      + '.xn-card img{width:100%;display:block;background:#fff;border-radius:4px;}'
      + '.xn-card span{display:block;text-align:center;font-size:12px;color:#b5b5bf;margin-top:3px;}'
      + '.xn-x{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:50%;border:0;background:#e53935;color:#fff;font-size:14px;font-weight:700;line-height:26px;padding:0;cursor:pointer;}'
      + '.xn-card.off{opacity:.45;}.xn-card.off img{filter:grayscale(1);}.xn-card.off .xn-x{background:#555;}'
      + '.xn-row{display:flex;gap:8px;justify-content:flex-end;margin-top:10px;}'
      + '.xn-row button{height:40px;padding:0 14px;border-radius:10px;border:1px solid #3b3b42;background:#26262b;color:#ececf0;font-size:14px;cursor:pointer;font-family:inherit;}'
      + '.xn-row button.pri{background:#e8c35a;color:#1a1405;border-color:#e8c35a;font-weight:700;}'
      + '.xn-row button[disabled]{opacity:.6;}';
    document.head.appendChild(st);
  }
  /* preview popup: application page + every page of the attached PDF; crossed pages are left out of the final PDF */
  function nocPreview(){
    nocSkip = {};
    injectXnCss();
    var ov2 = document.createElement('div'); ov2.className = 'xn-ov';
    ov2.innerHTML = '<div class="xn-box"><div class="xn-h">Select pages before export</div>'
      + '<div class="xn-note">Tap ✕ on a page to leave it out of the final PDF. Tap again to put it back.</div>'
      + '<div class="xn-grid"></div><div class="xn-row"><button type="button" data-a="cancel">Cancel</button><button type="button" class="pri" data-a="go">Export PDF</button></div></div>';
    document.body.appendChild(ov2);
    var grid = ov2.querySelector('.xn-grid'), go = ov2.querySelector('[data-a="go"]'), appUrl = URL.createObjectURL(nocAppBlob);
    function addCard(key, url, label){
      var c = document.createElement('div'); c.className = 'xn-card'; c.setAttribute('data-key', key);
      c.innerHTML = '<img alt="" src="' + url + '"><span>' + label + '</span><button type="button" class="xn-x" data-x="1" aria-label="Leave out">✕</button>';
      grid.appendChild(c);
    }
    function count(){
      var n = 0; Array.prototype.forEach.call(grid.querySelectorAll('.xn-card'), function(c){ if(!nocSkip[c.getAttribute('data-key')]) n++; });
      go.textContent = 'Export PDF (' + n + (n === 1 ? ' page)' : ' pages)'); return n;
    }
    function close(){ URL.revokeObjectURL(appUrl); ov2.remove(); }
    addCard('app', appUrl, nocAtt ? 'Application (2 copies)' : 'Application'); count();
    if(nocAtt){
      attachThumbs().then(function(list){
        list.forEach(function(p){ addCard(String(p.i), p.url, 'Page ' + (p.i + 1)); });
        count();
      }).catch(function(){
        var n = document.createElement('div'); n.className = 'xn-note'; n.textContent = 'Could not load the attached PDF pages. Check the internet connection, then try again.';
        ov2.querySelector('.xn-box').insertBefore(n, grid);
      });
    }
    ov2.addEventListener('click', function(e){
      var t = e.target, x = t.closest && t.closest('[data-x]');
      if(x){ var c = x.parentNode, k = c.getAttribute('data-key'); nocSkip[k] = !nocSkip[k]; c.classList.toggle('off', !!nocSkip[k]); x.textContent = nocSkip[k] ? '↺' : '✕'; count(); return; }
      var act = t.getAttribute && t.getAttribute('data-a');
      if(t === ov2 || act === 'cancel'){ close(); return; }
      if(act === 'go'){
        if(!count()){ alert('Keep at least one page.'); return; }
        go.disabled = true; go.textContent = '⏳';
        nocBuild(!nocSkip.app, nocSkip).then(function(bytes){ nocSave(bytes); close(); })
          .catch(function(){ alert('Could not create the PDF. Try again.'); go.disabled = false; count(); });
      }
    });
  }
  function nocPdf(btn){
    if(vals.attName && !nocAtt){ alert('The attached notice PDF is missing. Please select it again, then export.'); return; }
    btn.disabled = true; var old = btn.innerHTML; btn.textContent = '⏳';
    renderPng(FORMS.noc).then(function(b){ nocAppBlob = b; nocPreview(); })
      .catch(function(){ alert('Could not create the PDF. Check the internet connection and try again.'); })
      .then(function(){ btn.disabled = false; btn.innerHTML = old; });
  }
  /* every form exports as an A4 PDF: the 600 dpi page image is placed on one A4 page (no attachment for these forms) */
  function formPdf(btn, f){
    var old = btn.innerHTML, keepAtt = nocAtt, keepBlob = nocAppBlob;
    btn.disabled = true; btn.textContent = '⏳';
    renderPng(f).then(function(b){
      nocAtt = null; nocAppBlob = b;
      return nocBuild(true, {}).then(function(bytes){ nocSave(bytes, (f.png || 'form.png').replace(/\.png$/i, '') + '.pdf'); });
    }).catch(function(){ alert('PDF বানানো যায়নি। ইন্টারনেট চেক করে আবার চেষ্টা করুন।'); })
    .then(function(){ nocAtt = keepAtt; nocAppBlob = keepBlob; btn.disabled = false; btn.innerHTML = old; });
  }
  function doPng(btn){
    if(btn.disabled) return;
    if(cur === 'noc'){ return nocPdf(btn); }
    return formPdf(btn, FORMS[cur]);
  }
  function doPngOld(btn){
    var f = FORMS[cur], old = btn.innerHTML;
    btn.disabled = true; btn.textContent = '⏳';
    renderPng(f).then(function(blob){
      var a = document.createElement('a'), u = URL.createObjectURL(blob);
      a.href = u; a.download = f.png; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(u); }, 15000);
    }).catch(function(){ alert('PNG বানানো যায়নি। আবার চেষ্টা করুন, অথবা প্রিন্ট থেকে “Save as PDF” ব্যবহার করুন।'); })
    .then(function(){ btn.disabled = false; btn.innerHTML = old; });
  }

  /* ---------- signature popup: draw with a finger, or take a photo of a paper signature; saved signatures can be reused ---------- */
  var sigOv = null, sigSlot = '', sigPad = null, sigCtx = null, sigDraw = false, sigLast = null;
  function sigLib(){ try{ var a = JSON.parse(localStorage.getItem('hsia_sig_lib') || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
  function sigLibSave(a){ try{ localStorage.setItem('hsia_sig_lib', JSON.stringify(a.slice(0, 6))); }catch(e){} }
  function sigTrim(cv){   /* crop to the ink, return a PNG data URL ('' when empty) */
    var w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1, x, y;
    for(y = 0; y < h; y++) for(x = 0; x < w; x++) if(d[(y * w + x) * 4 + 3] > 24){ if(x < x0) x0 = x; if(x > x1) x1 = x; if(y < y0) y0 = y; if(y > y1) y1 = y; }
    if(x1 < 0) return '';
    var p = 6; x0 = Math.max(0, x0 - p); y0 = Math.max(0, y0 - p); x1 = Math.min(w - 1, x1 + p); y1 = Math.min(h - 1, y1 + p);
    var o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(cv, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    return o.toDataURL('image/png');
  }
  function sigClear(){ sigCtx.clearRect(0, 0, sigPad.width, sigPad.height); }
  function sigPos(e){ var r = sigPad.getBoundingClientRect(); return [(e.clientX - r.left) * sigPad.width / r.width, (e.clientY - r.top) * sigPad.height / r.height]; }
  function sigThumbs(){
    var box = sigOv.querySelector('.xs-lib'), a = sigLib();
    box.innerHTML = a.length ? a.map(function(u, i){ return '<span class="xs-th"><img data-use="' + i + '" alt="" src="' + u + '"><b data-del="' + i + '">✕</b></span>'; }).join('') : '<span class="xs-none">সংরক্ষিত স্বাক্ষর নেই</span>';
  }
  function sigClose(){ if(sigOv) sigOv.hidden = true; }
  function sigSet(url){ if(url) vals[sigSlot] = url; else delete vals[sigSlot]; save(); preview(); sigClose(); }
  function sigFromPhoto(file){
    var img = new Image(), u = URL.createObjectURL(file);
    img.onload = function(){
      var sc = Math.min(1, 900 / img.width), c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      var x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      var id = x.getImageData(0, 0, c.width, c.height), d = id.data;
      for(var i = 0; i < d.length; i += 4){   /* paper (light) -> transparent, ink (dark) -> opaque */
        var l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2], a = l < 100 ? 255 : l > 175 ? 0 : Math.round(255 * (175 - l) / 75);
        d[i] = Math.min(d[i], 40); d[i + 1] = Math.min(d[i + 1], 40); d[i + 2] = Math.min(d[i + 2], 70); d[i + 3] = a;
      }
      x.putImageData(id, 0, 0);
      var t = sigTrim(c); if(!t){ alert('ছবিতে স্বাক্ষর পাওয়া যায়নি। সাদা কাগজে গাঢ় কালিতে আবার তুলুন।'); return; }
      var im2 = new Image(); im2.onload = function(){ sigClear(); var s2 = Math.min(sigPad.width * .94 / im2.width, sigPad.height * .94 / im2.height); sigCtx.drawImage(im2, (sigPad.width - im2.width * s2) / 2, (sigPad.height - im2.height * s2) / 2, im2.width * s2, im2.height * s2); }; im2.src = t;
    };
    img.onerror = function(){ alert('ছবি পড়া যায়নি।'); };
    img.src = u;
  }
  function sigBuild(){
    var st = document.createElement('style');
    st.textContent = '.xs-ov{position:fixed;inset:0;z-index:20001;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:10px}.xs-ov[hidden]{display:none}.xs-box{background:#1b1b1f;color:#ececf0;border:1px solid #34343a;border-radius:16px;width:100%;max-width:440px;max-height:94vh;overflow:auto;padding:14px;font-family:system-ui,sans-serif}.xs-box h3{margin:0 0 4px;font-size:15px}.xs-box p{margin:0 0 8px;font-size:12px;color:#a9a9b3}.xs-pad{width:100%;aspect-ratio:5/2;background:#fff;border-radius:10px;touch-action:none;display:block}.xs-row{display:flex;gap:8px;margin-top:10px}.xs-row button,.xs-row label{flex:1;text-align:center;padding:11px 4px;border-radius:10px;border:1px solid #3b3b42;background:#26262b;color:#ececf0;font-size:13px;font-weight:600;cursor:pointer}.xs-row .pri{background:#e8c35a;color:#1a1405;border-color:#e8c35a;font-weight:700}.xs-lib{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px;min-height:20px}.xs-th{position:relative;background:#fff;border-radius:8px;padding:4px;width:30%;height:44px;display:flex;align-items:center;justify-content:center}.xs-th img{max-width:100%;max-height:100%;cursor:pointer}.xs-th b{position:absolute;top:-6px;right:-6px;background:#c33;color:#fff;border-radius:50%;width:18px;height:18px;font-size:10px;display:flex;align-items:center;justify-content:center;cursor:pointer}.xs-none{font-size:12px;color:#a9a9b3}.xs-lb{font-size:12px;color:#a9a9b3;margin-top:10px}';
    document.head.appendChild(st);
    sigOv = document.createElement('div'); sigOv.className = 'xs-ov'; sigOv.hidden = true;
    sigOv.innerHTML = '<div class="xs-box"><h3>স্বাক্ষর যোগ করুন</h3><p>নিচের সাদা ঘরে আঙুল দিয়ে স্বাক্ষর আঁকুন, অথবা কাগজে করা স্বাক্ষরের ছবি দিন।</p><canvas class="xs-pad" width="750" height="300"></canvas>'
      + '<div class="xs-row"><button type="button" data-a="clear">মুছুন</button><label>ছবি থেকে<input type="file" accept="image/*" hidden></label></div>'
      + '<div class="xs-lb">সংরক্ষিত স্বাক্ষর (চাপলে বসবে)</div><div class="xs-lib"></div>'
      + '<div class="xs-row"><button type="button" data-a="cancel">বাতিল</button><button type="button" data-a="remove">সরান</button><button type="button" class="pri" data-a="ok">ব্যবহার করুন</button></div></div>';
    document.body.appendChild(sigOv);
    sigPad = sigOv.querySelector('canvas'); sigCtx = sigPad.getContext('2d'); sigCtx.lineCap = 'round'; sigCtx.lineJoin = 'round'; sigCtx.strokeStyle = '#111';
    sigPad.addEventListener('pointerdown', function(e){ e.preventDefault(); sigDraw = true; try{ sigPad.setPointerCapture(e.pointerId); }catch(x){} sigLast = sigPos(e); sigCtx.lineWidth = 6; sigCtx.beginPath(); sigCtx.arc(sigLast[0], sigLast[1], 3, 0, 6.3); sigCtx.fillStyle = '#111'; sigCtx.fill(); });
    sigPad.addEventListener('pointermove', function(e){ if(!sigDraw) return; e.preventDefault(); var p = sigPos(e); sigCtx.beginPath(); sigCtx.moveTo(sigLast[0], sigLast[1]); sigCtx.lineTo(p[0], p[1]); sigCtx.stroke(); sigLast = p; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function(n){ sigPad.addEventListener(n, function(){ sigDraw = false; }); });
    sigOv.querySelector('input').addEventListener('change', function(e){ var f = e.target.files && e.target.files[0]; if(f) sigFromPhoto(f); e.target.value = ''; });
    sigOv.addEventListener('click', function(e){
      var t = e.target, a = t.getAttribute && t.getAttribute('data-a');
      if(t === sigOv || a === 'cancel'){ sigClose(); return; }
      if(a === 'clear'){ sigClear(); return; }
      if(a === 'remove'){ sigSet(''); return; }
      if(a === 'ok'){
        var u = sigTrim(sigPad); if(!u){ alert('প্রথমে স্বাক্ষর আঁকুন বা ছবি দিন।'); return; }
        var lib = sigLib().filter(function(x){ return x !== u; }); lib.unshift(u); sigLibSave(lib); sigSet(u); return;
      }
      if(t.hasAttribute && t.hasAttribute('data-del')){ var l2 = sigLib(); l2.splice(+t.getAttribute('data-del'), 1); sigLibSave(l2); sigThumbs(); return; }
      if(t.hasAttribute && t.hasAttribute('data-use')){ sigSet(sigLib()[+t.getAttribute('data-use')] || ''); return; }
    });
  }
  function openSig(slot){
    if(!sigOv) sigBuild();
    sigSlot = slot; sigClear(); sigThumbs(); sigOv.hidden = false;
    if(vals[slot]){ var im = new Image(); im.onload = function(){ var s2 = Math.min(sigPad.width * .94 / im.width, sigPad.height * .94 / im.height); sigCtx.drawImage(im, (sigPad.width - im.width * s2) / 2, (sigPad.height - im.height * s2) / 2, im.width * s2, im.height * s2); }; im.src = vals[slot]; }
  }

  /* ---------- CL duty picker: all-shift calendar -> own shift -> CL days -> position ---------- */
  var XD_PER = ['0730-1400', '1400-2030', '2030-0730'], XD_MN = ['morning', 'evening', 'night'], XD_LB = ['সকাল', 'বিকাল', 'রাত'];
  var XD_POS = { 'Controllers':['APP', 'APP-1', 'FDO', 'EOC'], 'Aerodrome Assistant':['ACC UPPER-1', 'ACC UPPER-3', 'ACC LOWER-1', 'ACC LOWER-3', 'SMC-2', 'RCC'] };
  var xdOv = null, xdStep = 0, xdTeam = -1, xdSel = {}, xdY = 0, xdM = 0;
  function xdRoster(){ return window.hsiaRoster || {}; }   /* optional hook: { teams:[..], positions:{group:[..]}, shift:function(team, year, month0, day){ return 0 morning | 1 evening | 2 night | -1 off } } */
  function xdTeams(){ var t = xdRoster().teams; return t && t.length ? t : ['A', 'B', 'C', 'D', 'E']; }
  function xdPos(){ var p = xdRoster().positions; return p && typeof p === 'object' ? p : XD_POS; }
  function xdShift(t, y, m, d){
    var R = xdRoster();
    if(typeof R.shift === 'function'){ try{ var r = R.shift(t, y, m, d); if(typeof r === 'number') return r > 2 || r < 0 ? -1 : r; }catch(e){} }
    var n = Math.round((Date.UTC(y, m, d) - Date.UTC(2026, 9, 22)) / 864e5);   /* fallback 5-shift cycle: 22/10/2026 = D morning, A evening, C night */
    var k = (((n + 1 - 2 * t) % 5) + 5) % 5; return k > 2 ? -1 : k;
  }
  function p2(n){ return (n < 10 ? '0' : '') + n; }
  function xdKey(y, m, d){ return y + '-' + p2(m + 1) + '-' + p2(d); }
  function xdText(key, t, k){
    var a = key.split('-'), y = +a[0], m = +a[1] - 1, d = +a[2], base = p2(d) + '/' + p2(m + 1) + '/' + y;
    if(k === 2){
      var n = new Date(y, m, d + 1), d2 = p2(n.getDate()), m2 = p2(n.getMonth() + 1);
      if(n.getFullYear() !== y) base = p2(d) + '/' + p2(m + 1) + '/' + y + '-' + d2 + '/' + m2 + '/' + n.getFullYear();
      else if(n.getMonth() !== m) base = p2(d) + '/' + p2(m + 1) + '-' + d2 + '/' + m2 + '/' + y;
      else base = p2(d) + '-' + d2 + '/' + p2(m + 1) + '/' + y;
    }
    return base + ' (' + XD_PER[k] + ') ' + xdTeams()[t] + '-shift ' + XD_MN[k];
  }
  var BN_M = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  function bnNum(n){ return String(n).replace(/\d/g, function(c){ return '০১২৩৪৫৬৭৮৯'.charAt(c); }); }
  function xdPosLib(){ try{ var a = JSON.parse(localStorage.getItem('hsia_cl_pos') || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } }
  function xdPosSave(p){ var a = xdPosLib().filter(function(x){ return x !== p; }); a.unshift(p); try{ localStorage.setItem('hsia_cl_pos', JSON.stringify(a.slice(0, 8))); }catch(e){} }
  function xdBuild(){
    var st = document.createElement('style');
    st.textContent = '.xd-ov{position:fixed;inset:0;z-index:20002;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;padding:10px;font-family:system-ui,"Noto Sans Bengali",sans-serif}.xd-ov[hidden]{display:none}'
      + '.xd-box{background:#1b1b1f;color:#ececf0;border:1px solid #34343a;border-radius:16px;width:100%;max-width:440px;max-height:94vh;overflow:auto;padding:14px}.xd-box h3{margin:0 0 4px;font-size:15px}.xd-box p{margin:0 0 10px;font-size:12px;color:#a9a9b3}'
      + '.xd-nav{display:flex;align-items:center;gap:8px;margin-bottom:8px}.xd-nav b{flex:1;text-align:center;font-size:14px}.xd-nav button{width:38px;height:36px;border-radius:10px;border:1px solid #3b3b42;background:#26262b;color:#ececf0;font-size:16px;cursor:pointer}'
      + '.xd-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.xd-chip{flex:1;min-width:52px;padding:10px 0;text-align:center;border:1px solid #3b3b42;border-radius:10px;font-weight:800;cursor:pointer;background:transparent;color:#ececf0;font-size:14px}'
      + '.xd-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}.xd-cal .h{font-size:10px;color:#a9a9b3;text-align:center}'
      + '.xd-d{border:1px solid #3b3b42;border-radius:8px;min-height:50px;padding:3px;font-size:10px;line-height:1.25;text-align:center}.xd-d .n{font-weight:800;font-size:12px;display:block}'
      + '.xd-d.sel{background:#e8c35a;color:#000;border-color:#e8c35a}.xd-d.duty{cursor:pointer}.xd-d.off{opacity:.35}'
      + '.xd-m{color:#7db3f0}.xd-e{color:#f0a84a}.xd-ni{color:#b39cf0}.xd-d.sel .xd-m,.xd-d.sel .xd-e,.xd-d.sel .xd-ni{color:#000}'
      + '.xd-row{display:flex;gap:8px;margin-top:12px}.xd-btn{flex:1;padding:12px;border-radius:10px;border:1px solid #3b3b42;background:transparent;color:#ececf0;font-weight:700;font-size:14px;cursor:pointer}.xd-btn.pri{background:#e8c35a;color:#1a1405;border-color:#e8c35a}'
      + '.xd-grp{font-size:11px;color:#a9a9b3;margin:10px 0 4px;font-weight:700}.xd-pos{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.xd-pos button{padding:10px 4px;border:1px solid #3b3b42;border-radius:10px;background:transparent;color:#ececf0;font-weight:700;font-size:13px;cursor:pointer}'
      + '.xd-man{display:flex;gap:6px;margin-top:6px}.xd-man input{flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid #3b3b42;background:#101012;color:#f2f2f5;font-size:15px}';
    document.head.appendChild(st);
    xdOv = document.createElement('div'); xdOv.className = 'xd-ov'; xdOv.hidden = true; document.body.appendChild(xdOv);
    xdOv.addEventListener('click', function(e){
      var t = e.target, b;
      if(t === xdOv){ xdClose(); return; }
      if(!t.closest) return;
      if((b = t.closest('[data-xa]'))){
        var a = b.getAttribute('data-xa');
        if(a === 'close') xdClose();
        else if(a === 'prev' || a === 'next'){ xdM += a === 'next' ? 1 : -1; if(xdM < 0){ xdM = 11; xdY--; } if(xdM > 11){ xdM = 0; xdY++; } xdRender(); }
        else if(a === 'team'){ xdTeam = +b.getAttribute('data-t'); xdStep = 2; xdRender(); }
        else if(a === 'back2'){ xdStep = 1; xdRender(); }
        else if(a === 'next2'){ if(!Object.keys(xdSel).length){ alert('অন্তত একটা দিন বেছে নিন'); return; } xdStep = 3; xdRender(); }
        else if(a === 'back3'){ xdStep = 2; xdRender(); }
        else if(a === 'pos') xdAdd(b.getAttribute('data-p'));
        else if(a === 'man'){ var inp = xdOv.querySelector('input'); xdAdd(inp.value); }
        return;
      }
      if((b = t.closest('[data-key]'))){ var k = b.getAttribute('data-key'); if(xdSel[k]) delete xdSel[k]; else xdSel[k] = 1; xdRender(); return; }
    });
    xdOv.addEventListener('keydown', function(e){ if(e.key === 'Enter' && e.target.tagName === 'INPUT'){ e.preventDefault(); xdAdd(e.target.value); } });
  }
  function xdCal(fn){
    var f = new Date(xdY, xdM, 1).getDay(), n = new Date(xdY, xdM + 1, 0).getDate(), h = '';
    ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(function(x){ h += '<div class="h">' + x + '</div>'; });
    for(var i = 0; i < f; i++) h += '<div></div>';
    for(var d = 1; d <= n; d++) h += fn(d);
    return '<div class="xd-cal">' + h + '</div>';
  }
  function xdNav(){ return '<div class="xd-nav"><button type="button" data-xa="prev">‹</button><b>' + BN_M[xdM] + ' ' + bnNum(xdY) + '</b><button type="button" data-xa="next">›</button></div>'; }
  function xdRender(){
    var T = xdTeams(), h = '';
    if(xdStep === 1){
      h = '<h3>সব শিফটের ডিউটি ক্যালেন্ডার</h3><p>নিজের শিফট বেছে নিন।</p>' + xdNav()
        + '<div class="xd-chips">' + T.map(function(t, i){ return '<button type="button" class="xd-chip" data-xa="team" data-t="' + i + '">' + t + ' শিফট</button>'; }).join('') + '</div>'
        + xdCal(function(d){
            var L = ['', '', '']; T.forEach(function(t, i){ var k = xdShift(i, xdY, xdM, d); if(k >= 0) L[k] = t; });
            return '<div class="xd-d"><span class="n">' + d + '</span><span class="xd-m">M ' + L[0] + '</span><br><span class="xd-e">E ' + L[1] + '</span><br><span class="xd-ni">N ' + L[2] + '</span></div>';
          })
        + '<div class="xd-row"><button type="button" class="xd-btn" data-xa="close">বাতিল</button></div>';
    } else if(xdStep === 2){
      h = '<h3>' + T[xdTeam] + ' শিফটের ডিউটি ক্যালেন্ডার</h3><p>যেসব দিন CL নিচ্ছেন সেগুলোতে চাপুন (আবার চাপলে বাদ)।</p>' + xdNav()
        + xdCal(function(d){
            var k = xdShift(xdTeam, xdY, xdM, d); if(k < 0) return '<div class="xd-d off"><span class="n">' + d + '</span>অফ</div>';
            var key = xdKey(xdY, xdM, d), c = ['xd-m', 'xd-e', 'xd-ni'][k];
            return '<div class="xd-d duty' + (xdSel[key] ? ' sel' : '') + '" data-key="' + key + '"><span class="n">' + d + '</span><span class="' + c + '">' + XD_LB[k] + '</span></div>';
          })
        + '<div class="xd-row"><button type="button" class="xd-btn" data-xa="back2">← শিফট বদলান</button><button type="button" class="xd-btn pri" data-xa="next2">পরের ধাপ</button></div>';
    } else if(xdStep === 3){
      var ks = Object.keys(xdSel).sort(), P = xdPos(), lib = xdPosLib();
      h = '<h3>পজিশন বেছে নিন</h3><p>নির্বাচিত দিন: ' + ks.map(function(k){ return +k.split('-')[2] + '/' + (+k.split('-')[1]); }).join(', ') + '</p>';
      if(lib.length) h += '<div class="xd-grp">আমার লেখা পজিশন</div><div class="xd-pos">' + lib.map(function(p){ return '<button type="button" data-xa="pos" data-p="' + esc(p) + '">' + esc(p) + '</button>'; }).join('') + '</div>';
      Object.keys(P).forEach(function(g){ h += '<div class="xd-grp">' + esc(g) + '</div><div class="xd-pos">' + P[g].map(function(p){ return '<button type="button" data-xa="pos" data-p="' + esc(p) + '">' + esc(p) + '</button>'; }).join('') + '</div>'; });
      h += '<div class="xd-grp">রোস্টারে নেই? নিজে লিখুন</div><div class="xd-man"><input placeholder="যেমন: APP-2" autocomplete="off" autocapitalize="off"><button type="button" class="xd-btn pri" data-xa="man" style="flex:0 0 80px;padding:10px">যোগ</button></div>'
        + '<div class="xd-row"><button type="button" class="xd-btn" data-xa="back3">← দিন বদলান</button></div>';
    }
    xdOv.innerHTML = '<div class="xd-box">' + h + '</div>';
  }
  function xdClose(){ if(xdOv) xdOv.hidden = true; }
  function xdAdd(p){
    p = String(p || '').replace(/\s+/g, ' ').trim(); if(!p){ alert('পজিশন লিখুন বা বেছে নিন'); return; }
    var T = xdTeams(); if(!vals.duty) vals.duty = [];
    Object.keys(xdSel).sort().forEach(function(key){
      var a = key.split('-'), k = xdShift(xdTeam, +a[0], +a[1] - 1, +a[2]); if(k < 0) return;
      vals.duty.push({ p:p, t:xdText(key, xdTeam, k) });
    });
    var known = false, P = xdPos(); Object.keys(P).forEach(function(g){ if(P[g].indexOf(p) >= 0) known = true; }); if(!known) xdPosSave(p);
    xdSel = {}; save(); xdClose(); preview();
    var sh = ov.querySelector('.xf-pvin .xf-sheet');
    if(sh && sh.scrollHeight > sh.clientHeight + 2) alert('সারি বেশি হওয়ায় ফর্মের নিচের অংশ পাতার বাইরে চলে যাচ্ছে। কিছু সারি ✕ দিয়ে কমান।');
  }
  function dutyOpen(){
    if(!xdOv) xdBuild();
    var n = new Date(); xdY = n.getFullYear(); xdM = n.getMonth(); xdTeam = -1; xdSel = {}; xdStep = 1; xdRender(); xdOv.hidden = false;
  }
  function dutyClick(e){
    var pv = ov && ov.querySelector('.xf-pv'); if(!pv || !pv.contains(e.target) || cur !== 'cl') return false;
    var t = e.target, x = t.closest && t.closest('[data-dx]');
    if(x){ vals.duty.splice(+x.getAttribute('data-dx'), 1); if(!vals.duty.length) delete vals.duty; save(); preview(); return true; }
    if(t.closest && t.closest('[data-dopen]')){ dutyOpen(); return true; }
    var du = t.closest && t.closest('.xf-duty');
    if(du && !du.firstChild){ dutyOpen(); return true; }
    var pc = t.closest && t.closest('td.p');
    if(pc && vals.duty){ var i = +pc.parentNode.getAttribute('data-di'), nv = prompt('পজিশন (ম্যানুয়ালি লিখুন)', vals.duty[i].p); if(nv != null && nv.trim()){ vals.duty[i].p = nv.trim(); save(); preview(); } return true; }
    return false;
  }
  function decorateDuty(inn){   /* edit-screen only: delete crosses and the "add more" button; never part of print / PNG */
    var du = inn.querySelector('.xf-duty'), tb = du && du.querySelector('table'); if(!tb) return;
    Array.prototype.forEach.call(tb.rows, function(tr, i){ var c = tr.cells[tr.cells.length - 1], x = document.createElement('span'); x.className = 'xf-dx'; x.setAttribute('data-dx', i); x.textContent = '✕'; c.appendChild(x); });
    var b = document.createElement('button'); b.type = 'button'; b.className = 'xf-dmore'; b.setAttribute('data-dopen', '1'); b.textContent = '＋ আরও ডিউটি যোগ'; du.appendChild(b);
  }
  window.hsiaOpenForm = open;
})();
