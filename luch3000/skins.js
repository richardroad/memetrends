/*
 * ЛУЧ-3000 — скины.
 * Скин = набор CSS-токенов (vars) + необязательный CSS поверх (css).
 * Любой новый скин, в том числе сгенерированный, достаточно описать в этом формате.
 */
window.LUCH_SKINS = [
{
  id: "bort07",
  name: "Борт-07",
  note: "Ночная консоль корабля: дымчатое стекло, фосфорный голубой, янтарные действия.",
  vars: {},
  css: ""
},
{
  id: "aqua2001",
  name: "Аква-2001",
  note: "Глянцевый пластик и полупрозрачная аква нулевых, скруглённые капсулы, светлый металл.",
  vars: {
    "--hull": "rgba(16, 52, 86, 0.58)",
    "--hull-deep": "rgba(8, 30, 52, 0.92)",
    "--edge": "rgba(200, 240, 255, 0.32)",
    "--edge-hot": "rgba(220, 248, 255, 0.85)",
    "--ink": "#f2fbff",
    "--ink-dim": "#a9cbe0",
    "--ink-faint": "#6d93ad",
    "--phos": "#5fe1ff",
    "--amber": "#c6ff4a",
    "--cut": "0px",
    "--radius": "20px",
    "--f-display": "\"Exo 2\", \"IBM Plex Sans\", system-ui, sans-serif",
    "--btn-top": "#5cc8ff", "--btn-bot": "#0b5fa8", "--btn-ink": "#ffffff",
    "--act-top": "#e6ff9a", "--act-bot": "#5fae0a", "--act-ink": "#0f2600",
    "--knob-hi": "#ffffff", "--knob-mid": "#cfe3f2", "--knob-lo": "#4f7894", "--knob-ind": "#0b3a5c"
  },
  css: `
.panel::before, .panel::after { display: none; }
.bar { background: linear-gradient(180deg, #e9f1f7, #a9b9c6 48%, #8fa1b0 52%, #d0dbe4) padding-box, linear-gradient(180deg, #fff, #6d8395) border-box; }
.bar .logo b, .bar .ticker { color: #0b2a42; }
.bar .logo small { color: #3b5a72; }
.ph span, .mh, .tabs button, .modeswitch button { font-style: italic; }
.aqua { border-radius: 999px; }
.module { border-radius: 18px; }
`
},
{
  id: "phosphor",
  name: "Фосфор",
  note: "Монохромный янтарный терминал: квадратные рамки, свечение люминофора, никакого глянца.",
  vars: {
    "--hull": "rgba(12, 7, 0, 0.86)",
    "--hull-deep": "rgba(8, 5, 0, 0.95)",
    "--edge": "rgba(255, 176, 0, 0.22)",
    "--edge-hot": "rgba(255, 176, 0, 0.6)",
    "--ink": "#ffcf73",
    "--ink-dim": "#c98f2a",
    "--ink-faint": "#7a5512",
    "--phos": "#ffb000",
    "--amber": "#ffe29a",
    "--ok": "#ffd24d",
    "--alert": "#ff6a3d",
    "--cut": "0px",
    "--radius": "0px",
    "--f-display": "\"IBM Plex Mono\", ui-monospace, monospace",
    "--f-body": "\"IBM Plex Mono\", ui-monospace, monospace",
    "--knob-hi": "#3a2600", "--knob-mid": "#1a1000", "--knob-lo": "#000000", "--knob-ind": "#ffb000"
  },
  css: `
.panel::before, .panel::after { display: none; }
.bar, .readouts, .term, .seg-switch, .module, .card, .vcard, .tabs button { border-radius: 0 !important; }
.aqua, .aqua.primary, .seg-switch button[aria-selected="true"], .seg-switch button[aria-pressed="true"] { background: transparent !important; color: var(--phos) !important; border: 1px solid var(--phos) !important; box-shadow: 0 0 10px rgba(255,176,0,.25) !important; border-radius: 0 !important; text-shadow: 0 0 6px rgba(255,176,0,.7); }
.aqua.primary, .seg-switch button[aria-selected="true"], .seg-switch button[aria-pressed="true"] { background: rgba(255,176,0,.16) !important; }
.pad[aria-pressed="true"] { background: var(--phos) !important; color: #120a00 !important; }
body { text-shadow: 0 0 4px rgba(255,176,0,.35); }
.card img, .vcard img { filter: sepia(1) saturate(2.2) hue-rotate(-12deg) brightness(.95); }
.scan-glass { background: repeating-linear-gradient(0deg, rgba(255,176,0,.05) 0 1px, transparent 1px 3px); }
`
},
{
  id: "lamp98",
  name: "Ламповый-98",
  note: "Плеер конца 90-х: серые фаски, полосатые заголовки, зелёный ЖК-экран, пиксельный шрифт.",
  vars: {
    "--hull": "#2a2c35", "--hull-deep": "#1c1d24", "--edge": "#0b0c10", "--edge-hot": "#5a5e6c",
    "--ink": "#d7dbe4", "--ink-dim": "#9aa0ad", "--ink-faint": "#5c6170", "--phos": "#3cff5a", "--amber": "#ffcc33", "--mod": "#ffcc33", "--ok": "#3cff5a",
    "--cut": "0px", "--radius": "0px", "--f-display": "\"Press Start 2P\", \"Pixelify Sans\", monospace", "--f-body": "\"IBM Plex Mono\", ui-monospace, monospace",
    "--btn-top": "#5a5e6c", "--btn-bot": "#2c2e37", "--btn-ink": "#e3e6ee", "--act-top": "#7ee07e", "--act-bot": "#1d7a2a", "--act-ink": "#04150a",
    "--knob-hi": "#c9ccd6", "--knob-mid": "#6a6e7c", "--knob-lo": "#22242b", "--knob-ind": "#3cff5a"
  },
  css: `
.panel, .module, .bar { background: #2a2c35 !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; border: 0 !important; box-shadow: inset 1px 1px 0 #6f7383, inset -1px -1px 0 #0a0b0e, 0 0 0 1px #000; }
.panel { clip-path: none; } .panel::before, .panel::after, .scan-glass { display: none; }
.bar, .module, .monitor { border-radius: 0 !important; }
.ph { background: repeating-linear-gradient(180deg, #3a3d48 0 2px, #22242b 2px 4px); border-bottom: 1px solid #000; padding: 7px 10px; }
.ph span, .ptabs button { font-size: 8px; letter-spacing: .04em; background: #2a2c35; padding: 3px 6px; }
.ph i { display: none; }
.mh, .sublabel { font-size: 7.5px; letter-spacing: .04em; color: #ffcc33; }
.mh b { color: #3cff5a; }
.logo b { font-size: 11px; letter-spacing: .08em; } .logo .mark { border-radius: 0; width: 14px; height: 14px; background: #3cff5a; box-shadow: 0 0 8px #3cff5a; }
.readouts, .term, #scope, .monitor canvas { background: #000 !important; border-radius: 0 !important; box-shadow: inset 1px 1px 0 #0a0b0e, inset -1px -1px 0 #6f7383 !important; }
.ticker { font-size: 8px; letter-spacing: .04em; color: #3cff5a; background: #000; padding: 6px 8px; box-shadow: inset 1px 1px 0 #0a0b0e, inset -1px -1px 0 #6f7383; }
.aqua, .aqua.primary { border-radius: 0 !important; font-family: "IBM Plex Mono", monospace; font-size: 10px; letter-spacing: 0; text-transform: none; padding: 5px 9px; background: linear-gradient(#4b4e5b, #2c2e37) !important; box-shadow: inset 1px 1px 0 #8a8fa0, inset -1px -1px 0 #0d0e12 !important; color: #e3e6ee !important; }
.aqua.primary { background: linear-gradient(#2f6b37, #163a1b) !important; color: #3cff5a !important; }
.aqua:active { box-shadow: inset -1px -1px 0 #8a8fa0, inset 1px 1px 0 #0d0e12 !important; }
.seg-switch, .tabs button, .chip, .vcard, .card, .ops button, .pad, .swatch, .skinmenu, .skinmenu button { border-radius: 0 !important; }
.seg-switch button[aria-pressed="true"], .seg-switch button[aria-selected="true"] { background: #000 !important; color: #3cff5a !important; box-shadow: inset 1px 1px 0 #0a0b0e, inset -1px -1px 0 #6f7383 !important; }
.pad { background: linear-gradient(#45485a, #25272f); box-shadow: inset 1px 1px 0 #8a8fa0, inset -1px -1px 0 #0d0e12; font-family: "IBM Plex Mono", monospace; text-transform: none; }
.pad[aria-pressed="true"] { background: #3cff5a !important; color: #031006 !important; box-shadow: inset -1px -1px 0 #8a8fa0, inset 1px 1px 0 #0d0e12 !important; }
.mon-head { background: repeating-linear-gradient(180deg, #3a3d48 0 2px, #22242b 2px 4px); font-size: 7px; letter-spacing: .04em; padding: 6px; }
.fader::-webkit-slider-runnable-track { border-radius: 0; background: #000; opacity: 1; }
`
},
{
  id: "organic02",
  name: "Органика-2002",
  note: "Плеер начала нулевых: текучие асимметричные формы, синий хром, кнопки-капли.",
  vars: {
    "--hull": "rgba(22, 52, 104, 0.8)", "--hull-deep": "rgba(10, 26, 60, 0.95)", "--edge": "rgba(190, 225, 255, 0.35)", "--edge-hot": "rgba(230, 245, 255, 0.9)",
    "--ink": "#eef6ff", "--ink-dim": "#a8c4e6", "--ink-faint": "#6f8fb8", "--phos": "#7fe3ff", "--amber": "#a8ff3e", "--mod": "#ffd24a",
    "--cut": "0px", "--radius": "28px", "--f-display": "\"Exo 2\", \"IBM Plex Sans\", system-ui, sans-serif",
    "--btn-top": "#7fc8ff", "--btn-bot": "#1a4f9e", "--btn-ink": "#ffffff", "--act-top": "#d8ff8a", "--act-bot": "#3c9c12", "--act-ink": "#0c2600",
    "--knob-hi": "#ffffff", "--knob-mid": "#b9d4ef", "--knob-lo": "#2b4f80", "--knob-ind": "#0b2a4f"
  },
  css: `
.panel::before, .panel::after { display: none; }
.query { clip-path: none; border-radius: 52px 16px 52px 16px; }
.lib { clip-path: none; border-radius: 16px 52px 16px 52px; }
.module { border-radius: 30px 10px 30px 10px; }
.bar { background: linear-gradient(180deg, #f3f8fd, #b9c7d6 45%, #8ea2b8 55%, #dfe8f1) padding-box, linear-gradient(180deg, #fff, #5d7591) border-box; border-radius: 60px / 40px; }
.bar .logo b, .bar .ticker { color: #0b2a4f; } .bar .logo small { color: #3e5b7c; }
.scan-glass { background: linear-gradient(180deg, rgba(255,255,255,.24), rgba(255,255,255,.05) 28%, transparent 55%); border-radius: inherit; }
.ph span, .mh, .sublabel, .ptabs button { font-style: italic; }
.pads { grid-template-columns: repeat(5, 40px); gap: 6px; }
.pad { border-radius: 50%; height: 40px; font-size: 7px; background: radial-gradient(circle at 35% 28%, rgba(255,255,255,.85), rgba(127,200,255,.4) 30%, #123c7a 78%); box-shadow: 0 3px 8px rgba(0,0,0,.5), inset 0 -3px 5px rgba(0,0,0,.35); }
.pad kbd { display: none; }
.pad[aria-pressed="true"] { background: radial-gradient(circle at 35% 28%, #fff, #d8ff8a 35%, #3c9c12 82%); color: #0c2600; }
#scope, .term { border-radius: 18px; }
.card, .vcard { border-radius: 16px; }
.monitor { border-radius: 30px 10px 30px 10px; padding: 0 10px 10px; }
.monitor canvas { border-radius: 22px 6px 22px 6px; }
.mon-head { font-style: italic; }
`
},
{
  id: "media06",
  name: "Медиацентр-06",
  note: "Медиацентр середины нулевых: чёрное стекло, голубое свечение, отражения под обложками.",
  vars: {
    "--hull": "rgba(6, 8, 12, 0.84)", "--hull-deep": "rgba(2, 3, 6, 0.96)", "--edge": "rgba(120, 230, 255, 0.16)", "--edge-hot": "rgba(140, 240, 255, 0.6)",
    "--ink": "#e9f4ff", "--ink-dim": "#8fa3b8", "--ink-faint": "#4d5b6b", "--phos": "#36d7ff", "--amber": "#7cf0ff", "--mod": "#c58bff",
    "--cut": "0px", "--radius": "10px", "--f-display": "\"IBM Plex Sans\", system-ui, sans-serif",
    "--btn-top": "#2a2f38", "--btn-bot": "#07090c", "--btn-ink": "#e9f4ff", "--act-top": "#5fe7ff", "--act-bot": "#0a6fa3", "--act-ink": "#00131f",
    "--knob-hi": "#6b7480", "--knob-mid": "#1d222a", "--knob-lo": "#000000", "--knob-ind": "#36d7ff"
  },
  css: `
.panel::before, .panel::after { display: none; }
.panel { clip-path: none; border-radius: 10px; }
.bar { border-radius: 10px; }
.scan-glass { background: linear-gradient(180deg, rgba(255,255,255,.1), transparent 38%); }
.ph span, .mh, .sublabel, .ptabs button { font-weight: 500; letter-spacing: .32em; }
.grid { row-gap: 26px; }
.card { -webkit-box-reflect: below 3px linear-gradient(transparent 55%, rgba(255,255,255,.22)); }
.aqua { border-radius: 6px; box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 0 0 1px rgba(54,215,255,.35), 0 0 14px rgba(54,215,255,.18); }
.pad { border-radius: 6px; }
.pad[aria-pressed="true"] { background: radial-gradient(circle at 50% 120%, #36d7ff, #062a3a 72%); color: #e9f4ff; box-shadow: 0 0 18px rgba(54,215,255,.7); }
.logo .mark { background: radial-gradient(circle at 50% 35%, #fff 0 6%, #36d7ff 25%, #003a55 70%); }
.knob .kv { font-family: "IBM Plex Mono", monospace; font-size: 12px; }
.monitor canvas { -webkit-box-reflect: below 2px linear-gradient(transparent 70%, rgba(255,255,255,.15)); margin-bottom: 30px; }
`
},
{
  id: "acid",
  name: "Кислота",
  note: "Самодельные скины нулевых: кислотный зелёный и розовый, неон, рваные формы, всё светится.",
  vars: {
    "--hull": "rgba(8, 0, 14, 0.86)", "--hull-deep": "#0a0012", "--edge": "rgba(180, 255, 0, 0.3)", "--edge-hot": "#b6ff00",
    "--ink": "#f0ffd8", "--ink-dim": "#c38bff", "--ink-faint": "#6b3c8f", "--phos": "#b6ff00", "--amber": "#ff2bd6", "--mod": "#ff2bd6", "--ok": "#b6ff00",
    "--cut": "22px", "--radius": "0px", "--f-display": "\"Pixelify Sans\", \"Exo 2\", system-ui, sans-serif",
    "--btn-top": "#3a0057", "--btn-bot": "#120020", "--btn-ink": "#b6ff00", "--act-top": "#ff7af0", "--act-bot": "#a3008c", "--act-ink": "#1a0016",
    "--knob-hi": "#e0ff8a", "--knob-mid": "#7a2aa8", "--knob-lo": "#12001f", "--knob-ind": "#b6ff00"
  },
  css: `
.ph span, .mh, .logo b, .sublabel { text-shadow: 0 0 6px #b6ff00, 2px 0 #ff2bd6, -2px 0 #00e5ff; }
.bar { border-radius: 999px 18px 999px 18px; box-shadow: 0 0 22px rgba(255,43,214,.45); }
.module { border-radius: 22px 2px 22px 2px; box-shadow: inset 0 0 0 1px rgba(182,255,0,.35), 0 0 16px rgba(255,43,214,.18); }
.aqua { border-radius: 14px 2px 14px 2px; text-shadow: 0 0 6px currentColor; }
.pad { border-radius: 12px 2px 12px 2px; box-shadow: inset 0 0 0 1px #b6ff00; }
.pad[aria-pressed="true"] { background: #ff2bd6; color: #1a0016; box-shadow: 0 0 24px #ff2bd6; }
.scan-glass { background: repeating-linear-gradient(90deg, rgba(182,255,0,.045) 0 1px, transparent 1px 6px), repeating-linear-gradient(0deg, rgba(255,43,214,.045) 0 1px, transparent 1px 6px); }
.logo .mark { background: conic-gradient(#b6ff00, #ff2bd6, #00e5ff, #b6ff00); animation: luchspin 4s linear infinite; }
@keyframes luchspin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .logo .mark { animation: none; } }
.card { border-radius: 16px 2px 16px 2px; }
.monitor { border-radius: 24px 2px 24px 2px; box-shadow: 0 0 0 1px #b6ff00, 0 0 30px rgba(255,43,214,.4); }
`
},
{
  id: "alu05",
  name: "Алюминий-05",
  note: "Шлифованный алюминий середины нулевых, серо-зелёный ЖК-дисплей, синие капсулы.",
  vars: {
    "--hull": "#cfd4da", "--hull-deep": "#b7bdc5", "--edge": "rgba(0,0,0,.22)", "--edge-hot": "rgba(255,255,255,.95)",
    "--ink": "#1b1f25", "--ink-dim": "#4b525d", "--ink-faint": "#7b828d", "--phos": "#1a6fd6", "--amber": "#e66a00", "--mod": "#d9480f", "--ok": "#2f9e44",
    "--cut": "0px", "--radius": "12px", "--f-display": "\"IBM Plex Sans\", system-ui, sans-serif",
    "--btn-top": "#fbfcfd", "--btn-bot": "#b8bfc9", "--btn-ink": "#1b1f25", "--act-top": "#8ec5ff", "--act-bot": "#1a6fd6", "--act-ink": "#ffffff",
    "--knob-hi": "#ffffff", "--knob-mid": "#c7ccd3", "--knob-lo": "#7d848e", "--knob-ind": "#1b1f25"
  },
  css: `
.panel, .module, .bar { background: repeating-linear-gradient(90deg, rgba(255,255,255,.1) 0 1px, rgba(0,0,0,.035) 1px 2px), linear-gradient(180deg, #e1e5ea, #b9bfc7) !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; border: 0 !important; box-shadow: inset 0 1px 0 #fff, 0 1px 4px rgba(0,0,0,.55); }
.panel { clip-path: none; border-radius: 12px; } .panel::before, .panel::after, .scan-glass { display: none; }
.bar { border-radius: 12px; }
.readouts, .ticker { background: linear-gradient(180deg, #c9d6b5, #aebd96) !important; box-shadow: inset 0 1px 3px rgba(0,0,0,.55) !important; border-radius: 6px; }
.ticker { color: #1d2a10; padding: 4px 10px; } .seg { color: #1d2a10; text-shadow: none; } .seg-l { color: #46542f; }
.term, #scope { background: #151a20 !important; } .term textarea { color: #e8eef5; }
.card .cap { color: #fff; }
.chip, .vcard, .ops button { background: rgba(255,255,255,.5); color: #1b1f25; }
.knob .kv { color: #1a6fd6; text-shadow: none; } .knob .val { filter: none; } .knob .trk { stroke: rgba(0,0,0,.15); }
.pad { background: linear-gradient(180deg, #fdfdfe, #c4cad2); color: #1b1f25; box-shadow: inset 0 0 0 1px rgba(0,0,0,.25), 0 1px 2px rgba(0,0,0,.35); }
.pad kbd { color: #7b828d; }
.pad[aria-pressed="true"] { background: linear-gradient(180deg, #8ec5ff, #1a6fd6); color: #fff; }
.seg-switch { background: rgba(0,0,0,.12); }
select.sel { background: #fff; color: #1b1f25; }
.toast { color: #1b1f25; }
.monitor { background: linear-gradient(180deg, #e1e5ea, #b9bfc7); }
.skinmenu { background: #e1e5ea; }
`
}

];
