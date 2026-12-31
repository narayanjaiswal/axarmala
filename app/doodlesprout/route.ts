import {benefits} from '@/lib/family-benefits';
import {learningIntro} from '@/lib/learning-intro';
import {resolveStoreCountry} from '@/lib/store-country';

// Serve a standalone document so worksheet print styles stay isolated from the shop.
export const dynamic = 'force-dynamic';

export async function GET() {
  const home = '/' + encodeURIComponent(await resolveStoreCountry());
  const symbols = {payment:"check", download:"save", print:"print", read:"eye"};
  return new Response(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f0f8ff">
<meta name="description" content="Create and print illustrated handwriting practice for children aged 3–6. Choose what to trace and download a ready-to-print worksheet.">
<title>DoodleSprout · Axarmala Worksheet Maker</title>
<link rel="icon" href="/doodlesprout-assets/sprout.svg">
<link rel="preload" href="/doodlesprout-assets/fonts/fredoka.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/doodlesprout-assets/fonts/nunito.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/doodlesprout-assets/style.css">
<style id="pageRule">@page { size: A4 portrait; margin: 0 }</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" class="symbols" aria-hidden="true">
<defs>
<symbol id="i-print" viewBox="0 0 24 24"><path d="M6 8V3h12v5M6 18H4a2 2 0 0 1-2-2v-5a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/><path d="M17.5 11h.5"/></symbol>
<symbol id="i-save" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></symbol>
<symbol id="i-reset" viewBox="0 0 24 24"><path d="M3 5v6h6M3 11a9 9 0 1 1 2.2 7.1"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2 12q4-8 10-8t10 8q-4 8-10 8T2 12z"/><circle cx="12" cy="12" r="3"/></symbol>
<symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></symbol>
<symbol id="i-expand" viewBox="0 0 24 24"><path d="M3 9V4a1 1 0 0 1 1-1h5m6 0h5a1 1 0 0 1 1 1v5m0 6v5a1 1 0 0 1-1 1h-5m-6 0H4a1 1 0 0 1-1-1v-5"/></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12 5 5 9-10" stroke-width="3.5"/></symbol>
<symbol id="i-dice" viewBox="0 0 24 24"><g transform="rotate(-14 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 16h.01M16 8h.01M8 16h.01M12 12h.01" stroke-width="3.2"/></g></symbol>
<symbol id="i-paper" viewBox="0 0 24 24"><path d="M5 4a2 2 0 0 1 2-2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM14 2v5h5M9 12h6M9 16h5"/></symbol>
<symbol id="i-letterpaper" viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h9l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM15 3v5h5M9 12h6M9 16h5"/></symbol>
<symbol id="i-edit" viewBox="0 0 24 24"><path d="m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5"/></symbol>
<symbol id="i-prev" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></symbol>
<symbol id="i-next" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>
</defs></svg>
<div class="studio" id="studio">
  <div class="sky" aria-hidden="true">
    <svg class="cloud clouds-left" viewBox="0 0 220 130"><path d="M0 126V43Q12 32 33 35C59 -21 142 9 145 65C212 43 231 126 187 126Z"/></svg>
    <svg class="cloud clouds-right" viewBox="0 0 262 140"><path d="M262 136H35C-14 136 -13 71 45 78Q50 23 122 48Q164 -34 234 26L262 57Z"/></svg>
    <svg class="plane" viewBox="0 0 165 220"><path fill="none" stroke="#93c8ea" stroke-linecap="round" stroke-width="2.8" stroke-dasharray="6 9" d="M157 218C61 200 111 109 143 149C174 189 2 188 64 69"/><g transform="rotate(-11 80 34)"><path fill="#acd9f5" d="M15 26 121 1 83 84 60 56 39 73 44 42Z"/><path fill="#77b4e7" d="M44 42 121 1 57 51 39 73Z"/><path fill="#559bd3" d="M57 51 39 73 65 59Z"/><path fill="#c4e7fa" d="M15 26 121 1 44 42Z"/></g></svg>
    <svg class="doodle" viewBox="0 0 120 140"><path d="M15 40 Q39 35 41 6 Q44 35 67 39 Q44 45 42 73 Q37 46 15 40M68 96Q86 93 87 72Q90 92 105 96Q88 98 87 118Q84 98 68 96" fill="#ffd272" stroke="#ffc859" stroke-width="3" stroke-linejoin="round"/></svg>
  </div>
  <header class="topbar">
    <div class="wrap top-inner">
      <div><a class="back-home" href="/">← Axarmala.com</a><div class="logo"><img src="/doodlesprout-assets/sprout.svg" alt="" width="50" height="55"><span>Doodle<span>Sprout</span></span></div></div>
      <div class="actions">
        <button id="save" class="button secondary"><svg class="icon"><use href="#i-save"/></svg>Save PDF</button>
        <button id="print" class="button solid"><svg class="icon"><use href="#i-print"/></svg><span>Print<span class="long"> worksheet</span></span></button>
      </div>
    </div>
    <nav class="phone-tabs" id="tabs" aria-label="Workspace">
      <button id="editTab" type="button" aria-pressed="true" aria-controls="editor"><svg class="icon"><use href="#i-edit"/></svg>Edit worksheet</button>
      <button id="viewTab" type="button" aria-pressed="false" aria-controls="preview"><svg class="icon"><use href="#i-eye"/></svg>Preview</button>
    </nav>
  </header>
  <main class="wrap layout">
    <section class="editor" id="editor" aria-labelledby="settingsTitle">
      <div class="panel-head">
        <h1 id="settingsTitle">Worksheet maker</h1>
        <button id="reset"><svg class="icon"><use href="#i-reset"/></svg>Reset</button>
      </div>
      <div class="controls">
        <fieldset><legend>Age range</legend><div id="age" class="choices segment"></div></fieldset>
        <fieldset><legend>Practice</legend><div id="kind" class="choices tiles"></div></fieldset>
        <div class="field" id="entry">
          <div id="textValues">
            <label for="content" id="contentLabel">Letters to trace</label>
            <div class="entry-row"><input id="content" aria-describedby="inputHint" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="characters"><button type="button" class="shuffle" id="shuffle"><svg class="icon"><use href="#i-dice"/></svg>Shuffle</button></div>
            <div class="sr" id="inputHint"></div>
          </div>
          <fieldset id="shapeValues" hidden><legend>Shapes to trace</legend><div class="choices shape-list" id="shapes"></div></fieldset>
          <div id="feedback" role="status" hidden></div>
        </div>
        <fieldset id="caseBlock"><legend>Letter case</legend><div id="casing" class="choices segment"></div></fieldset>
        <fieldset><legend>Theme</legend><div id="theme" class="choices tiles"></div></fieldset>
        <fieldset class="paper-field"><legend>Paper size</legend><div id="paper" class="choices segment"></div></fieldset>
      </div>
    </section>
    <section class="preview" id="preview" aria-labelledby="liveLabel">
      <div class="toolbar">
        <h2 id="liveLabel"><svg class="icon"><use href="#i-eye"/></svg>Live preview</h2>
        <div id="pageNav" class="toolgroup" hidden>
          <button type="button" id="prev" aria-label="Previous page"><svg class="icon"><use href="#i-prev"/></svg></button>
          <span id="pageLabel" aria-live="polite"></span>
          <button type="button" id="next" aria-label="Next page"><svg class="icon"><use href="#i-next"/></svg></button>
        </div>
        <div class="zoom-tools">
          <div class="toolgroup">
            <button id="minus" aria-label="Zoom out" title="Zoom out"><svg class="icon"><use href="#i-minus"/></svg></button>
            <button id="zoomLabel" aria-label="Reset zoom" title="Reset zoom">100%</button>
            <button id="plus" aria-label="Zoom in" title="Zoom in"><svg class="icon"><use href="#i-plus"/></svg></button>
          </div>
          <button id="expand" class="toolgroup" aria-label="Expand preview" title="Expand preview"><svg class="icon"><use href="#i-expand"/></svg></button>
        </div>
      </div>
      <div class="viewport" id="viewport">
        <div class="sheet" id="sheet"></div>
      </div>
      <div class="sheet-caption" id="caption"></div>
      <div class="sr" role="status" id="announcement"></div>
    </section>
  </main>
  <section class="learning-banner" aria-labelledby="learning-title">
    <div>
      <h2 id="learning-title">Learning at home,<br>made <span>joyful!</span></h2>
      <p>${learningIntro}</p>
      <nav aria-label="Learning materials">
        <a href="${home}/learning-materials">Shop learning materials →</a>
        <a href="${home}/free-worksheets">Free worksheets</a>
      </nav>
    </div>
    <img src="/home-storybook.svg" alt="" width="420" height="320" loading="lazy">
  </section>
  <footer class="studio-footer">
    <ul class="studio-benefits" aria-label="Shopping and reading with Axarmala">
      ${benefits.map(({icon,title,text})=>`<li><span><svg class="icon" aria-hidden="true"><use href="#i-${symbols[icon]}"/></svg></span><div><strong>${title}</strong><p>${text}</p></div></li>`).join('')}
    </ul>
    <a href="${home}">Axarmala.com</a> · Little minds, big discoveries</footer>
  <div class="notice" role="status" id="notice" hidden></div>
</div>
<div id="printPages" aria-hidden="true"></div>
<noscript>Please enable JavaScript to create a worksheet.</noscript>
<script src="/doodlesprout-assets/studio.js" type="module"></script>
</body>
</html>
`, {
    headers: {'Cache-Control':'private, no-store','Content-Type': 'text/html; charset=utf-8'}
  });
}
