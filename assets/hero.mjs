// Generates assets/hero.svg — a self-animating version of the UI hero simulation,
// for the README (GitHub renders SVG via <img>, so CSS animation inside it still runs).
import { writeFileSync } from 'node:fs'

const C = {
  ink: '#0a0a0a',
  paper: '#ffffff',
  fog: '#fafaf9',
  line: '#e6e6e4',
  accent: '#3ec7b8',
  teal: '#0b7a70',
  muted: '#5b5b56',
  faint: '#8c8c86',
  okBg: '#dff3ef',
  okFg: '#0b7a70',
  warnBg: '#fbefd3',
  warnFg: '#8a6209',
  badBg: '#fbe4e4',
  badFg: '#b4231f',
  infoBg: '#e6e9f6',
  infoFg: '#3a4a84',
  muteBg: '#efefec',
  muteFg: '#46463f',
}
const SANS = "'Inter','Helvetica Neue',Arial,sans-serif"
const MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,monospace"

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const t = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" font-family="${o.mono ? MONO : SANS}" font-size="${o.size ?? 12}" ` +
  `fill="${o.fill ?? C.ink}"${o.weight ? ` font-weight="${o.weight}"` : ''}` +
  `${o.anchor ? ` text-anchor="${o.anchor}"` : ''}` +
  `${o.ls ? ` letter-spacing="${o.ls}"` : ''}` +
  `${o.deco ? ` text-decoration="${o.deco}"` : ''}>${esc(s)}</text>`

const rect = (x, y, w, h, o = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 0}" fill="${o.fill ?? 'none'}"` +
  `${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1}"` : ''}/>`

const TONE = {
  ok: [C.okBg, C.okFg],
  warn: [C.warnBg, C.warnFg],
  bad: [C.badBg, C.badFg],
  info: [C.infoBg, C.infoFg],
  mute: [C.muteBg, C.muteFg],
}

/** A status pill, right-aligned so its right edge sits at `right`. */
function chip(right, cy, text, tone) {
  const [bg, fg] = TONE[tone]
  const w = text.length * 5.9 + 20
  const x = right - w
  return (
    rect(x, cy - 9.5, w, 19, { rx: 9.5, fill: bg }) +
    t(x + w / 2, cy + 4, text, { size: 10.5, weight: 600, fill: fg, anchor: 'middle' })
  )
}

// ── scene content ───────────────────────────────────────────────────────────
const CHAIN_CHIP = {
  ok: ['Succeeded', 'ok'],
  pending: ['Running', 'info'],
  failed: ['Failed', 'bad'],
  orphan: ['Left behind', 'warn'],
  reversed: ['Reversed', 'ok'],
}
const CHAIN_BOX = {
  ok: [C.line, C.paper],
  pending: [C.line, C.paper],
  failed: [C.badFg, C.paper],
  orphan: ['#e3c98a', '#fffcf4'],
  reversed: [C.line, C.fog],
}

const ACTS = [
  ['01', 'The chain runs'],
  ['02', 'Step 5 is rejected'],
  ['03', 'What it left behind'],
  ['04', 'Undo, in reverse'],
  ['05', 'Nothing orphaned'],
]

const step = (key, tool, line, status, dep) => ({ key, tool, line, status, dep })
const rec = (id, value, struck = false) => ({ id, value, struck })

const SCENES = [
  {
    act: 0,
    bar: 'run 9d20 · provisioning_agent',
    clock: '14:08:04',
    leftTitle: 'Call chain · each step depends on the one above',
    mode: 'chain',
    chain: [
      step('S-1', 'create_account', 'ACC-77 · Northwind Ltd', 'ok'),
      step('S-2', 'charge_payment', '$1,200 · PAY-310', 'ok', 'needs ACC-77'),
      step('S-3', 'create_user', 'u-902 · admin@northwind', 'ok', 'needs ACC-77'),
      step('S-4', 'grant_role', 'owner on ACC-77', 'ok', 'needs u-902'),
    ],
    world: {
      Accounts: [rec('ACC-77', 'open')],
      Billing: [rec('PAY-310', '$1,200 · captured')],
      Identity: [rec('u-902', 'active · role: owner')],
    },
    narration: [
      'A provisioning agent sets up a new customer. Five calls,',
      'each declaring what it depends on.',
    ],
    money: '$1,200',
    moneyCaption: 'at risk',
    moneyTone: C.badFg,
  },
  {
    act: 1,
    bar: 'run 9d20 · provisioning_agent',
    clock: '14:08:05',
    leftTitle: 'Call chain · each step depends on the one above',
    mode: 'chain',
    chain: [
      step('S-1', 'create_account', 'ACC-77 · Northwind Ltd', 'ok'),
      step('S-2', 'charge_payment', '$1,200 · PAY-310', 'ok', 'needs ACC-77'),
      step('S-3', 'create_user', 'u-902 · admin@northwind', 'ok', 'needs ACC-77'),
      step('S-4', 'grant_role', 'owner on ACC-77', 'ok', 'needs u-902'),
      step('S-5', 'provision_license', 'Rejected: no seats left on this plan', 'failed', 'needs u-902'),
    ],
    world: {
      Accounts: [rec('ACC-77', 'open')],
      Billing: [rec('PAY-310', '$1,200 · captured')],
      Identity: [rec('u-902', 'active · role: owner')],
    },
    narration: [
      'The last call fails outright. A definite error, so the receipt is',
      'written as failed — nothing happened, nothing to undo.',
    ],
    money: '$1,200',
    moneyCaption: 'at risk',
    moneyTone: C.badFg,
  },
  {
    act: 2,
    bar: 'run 9d20 · failed · 4 writes already landed',
    clock: '14:08:07',
    leftTitle: 'Call chain · four writes already landed',
    mode: 'chain',
    chain: [
      step('S-1', 'create_account', 'ACC-77 · Northwind Ltd', 'orphan'),
      step('S-2', 'charge_payment', '$1,200 · PAY-310', 'orphan', 'needs ACC-77'),
      step('S-3', 'create_user', 'u-902 · admin@northwind', 'orphan', 'needs ACC-77'),
      step('S-4', 'grant_role', 'owner on ACC-77', 'orphan', 'needs u-902'),
      step('S-5', 'provision_license', 'Rejected: no seats left on this plan', 'failed', 'needs u-902'),
    ],
    world: {
      Accounts: [rec('ACC-77', 'open')],
      Billing: [rec('PAY-310', '$1,200 · captured')],
      Identity: [rec('u-902', 'active · role: owner')],
    },
    narration: [
      'The customer is charged $1,200 for a service they cannot use.',
      'Nothing rolls back on its own — a person decides.',
    ],
    money: '$1,200',
    moneyCaption: 'charged for nothing',
    moneyTone: C.badFg,
    gate: 'Undo this run',
  },
  {
    act: 3,
    bar: 'plan undo · run 9d20 · whole run',
    clock: '14:09:30',
    leftTitle: 'Undo plan · run 9d20 — reverse dependency order',
    mode: 'plan',
    plan: [
      ['Eligible', 'ok', '1 · Revoke owner role', 'S-4 depends on S-3, so it comes off first. revoke_role v2.'],
      ['Eligible', 'ok', '2 · Deactivate u-902', 'Safe once the role is gone. deactivate_user v1.'],
      ['Eligible', 'ok', '3 · Refund $1,200', 'PAY-310 unchanged since the charge. refund_payment v3.'],
      ['Eligible', 'ok', '4 · Close ACC-77', 'Last, because everything else hung off it. close_account v1.'],
      ['Nothing to undo', 'mute', 'Licence seat', 'The call failed, so there is nothing to reverse.'],
    ],
    world: {
      Accounts: [rec('ACC-77', 'open')],
      Billing: [rec('PAY-310', '$1,200 · captured')],
      Identity: [rec('u-902', 'active · role: owner')],
    },
    narration: [
      '4 eligible · 1 with nothing to undo. Approved by Priya in the console,',
      'and the plan is frozen at this exact version before anything runs.',
    ],
    money: '$1,200',
    moneyCaption: 'charged for nothing',
    moneyTone: C.badFg,
  },
  {
    act: 4,
    bar: 'undo U-21 · recovered',
    clock: '14:09:45',
    leftTitle: 'Undone · reverse order, verified at each step',
    mode: 'chain',
    chain: [
      step('S-1', 'create_account', 'ACC-77 closed · verified', 'reversed'),
      step('S-2', 'charge_payment', '$1,200 refunded · verified', 'reversed', 'needs ACC-77'),
      step('S-3', 'create_user', 'u-902 deactivated · verified', 'reversed', 'needs ACC-77'),
      step('S-4', 'grant_role', 'Role revoked · verified', 'reversed', 'needs u-902'),
      step('S-5', 'provision_license', 'Failed outright — nothing to reverse', 'failed', 'needs u-902'),
    ],
    world: {
      Accounts: [rec('ACC-77', 'closed', true)],
      Billing: [rec('PAY-310', '$1,200 · refunded', true)],
      Identity: [rec('u-902', 'deactivated', true)],
    },
    narration: [
      'Four writes off in four seconds, each confirmed by reading the record back.',
      'No half-built account, no charge for a service that was never provisioned.',
    ],
    money: '$1,200',
    moneyCaption: 'refunded and verified',
    moneyTone: C.teal,
  },
]

// ── layout ──────────────────────────────────────────────────────────────────
const W = 1000
const H = 566
const CARD = { x: 24, y: 200, w: 952, h: 342 }
const BAR_H = 34
const BODY_Y = CARD.y + BAR_H
const FOOT_Y = CARD.y + CARD.h - 66
const LEFT = { x: 44, w: 576 }
const RIGHT = { x: 660, w: 296 }
const SPLIT = 640

function chainRows(chain) {
  const rowH = 34
  const pitch = 42
  const top = BODY_Y + 32
  return chain
    .map((s, i) => {
      const y = top + i * pitch
      const [stroke, fill] = CHAIN_BOX[s.status]
      const [text, tone] = CHAIN_CHIP[s.status]
      const struck = s.status === 'reversed'
      const connector =
        i === 0
          ? ''
          : `<line x1="70" y1="${y - 8}" x2="70" y2="${y}" stroke="${
              struck ? C.teal : C.line
            }" stroke-width="1.5"/>` +
            t(82, y - 1, s.dep ?? '', { size: 9.5, fill: C.faint })
      return (
        connector +
        rect(LEFT.x, y, LEFT.w, rowH, { rx: 9, fill, stroke, sw: s.status === 'failed' ? 1.6 : 1 }) +
        t(LEFT.x + 12, y + 21, s.key, { size: 10, mono: true, fill: C.faint }) +
        t(LEFT.x + 50, y + 14, s.tool, {
          size: 11.5,
          mono: true,
          fill: struck ? C.faint : C.ink,
          deco: struck ? 'line-through' : '',
        }) +
        t(LEFT.x + 50, y + 27, s.line, { size: 10.5, fill: C.muted }) +
        chip(LEFT.x + LEFT.w - 12, y + rowH / 2, text, tone)
      )
    })
    .join('')
}

function planRows(plan) {
  const pitch = 40
  const top = BODY_Y + 30
  return plan
    .map(([chipText, tone, title, why], i) => {
      const y = top + i * pitch
      return (
        (i > 0
          ? `<line x1="${LEFT.x}" y1="${y - 8}" x2="${LEFT.x + LEFT.w}" y2="${y - 8}" stroke="${C.line}"/>`
          : '') +
        chip(LEFT.x + 112, y + 15, chipText, tone) +
        t(LEFT.x + 126, y + 13, title, { size: 12, weight: 600 }) +
        t(LEFT.x + 126, y + 27, why, { size: 10.5, fill: C.muted })
      )
    })
    .join('')
}

function worldPanel(world) {
  let y = BODY_Y + 34
  let out = ''
  for (const [name, records] of Object.entries(world)) {
    out += t(RIGHT.x, y, name, { size: 11, weight: 600, fill: C.muted })
    y += 10
    for (const r of records) {
      out +=
        rect(RIGHT.x, y, RIGHT.w, 28, { rx: 8, fill: C.paper, stroke: C.line }) +
        t(RIGHT.x + 12, y + 18, r.id, {
          size: 10.5,
          mono: true,
          fill: r.struck ? C.faint : C.ink,
          deco: r.struck ? 'line-through' : '',
        }) +
        t(RIGHT.x + RIGHT.w - 12, y + 18, r.value, { size: 11, fill: C.ink, anchor: 'end' })
      y += 36
    }
    y += 10
  }
  return out
}

function actRail(active) {
  const x0 = 24
  const colW = 952 / 5
  return ACTS.map(([num, title], i) => {
    const x = x0 + i * colW
    const done = i < active
    const on = i === active
    const stroke = on ? C.teal : done ? '#9fd9d0' : C.line
    return (
      `<line x1="${x}" y1="152" x2="${x + colW - 10}" y2="152" stroke="${stroke}" stroke-width="${on ? 2.5 : 1.5}"/>` +
      t(x, 170, num, { size: 10, mono: true, fill: on ? C.teal : C.faint }) +
      t(x, 187, title, {
        size: 12.5,
        weight: on ? 700 : 400,
        fill: on ? C.ink : done ? C.muted : C.faint,
      })
    )
  }).join('')
}

function scene(s, i) {
  const moneyX = CARD.x + CARD.w - 20
  const gate = s.gate
    ? rect(moneyX - 224, FOOT_Y + 14, 108, 30, { rx: 8, fill: C.ink }) +
      t(moneyX - 170, FOOT_Y + 33, s.gate, {
        size: 11.5,
        weight: 600,
        fill: C.paper,
        anchor: 'middle',
      })
    : ''
  return (
    `<g class="scene s${i + 1}">` +
    actRail(s.act) +
    t(CARD.x + 18, CARD.y + 22, s.bar, { size: 11, mono: true, fill: C.muted }) +
    t(CARD.x + CARD.w - 18, CARD.y + 22, s.clock, {
      size: 11,
      mono: true,
      fill: C.faint,
      anchor: 'end',
    }) +
    t(LEFT.x, BODY_Y + 22, s.leftTitle.toUpperCase(), {
      size: 9.5,
      weight: 600,
      fill: C.faint,
      ls: 0.8,
    }) +
    t(RIGHT.x, BODY_Y + 22, 'THE OUTSIDE WORLD', {
      size: 9.5,
      weight: 600,
      fill: C.faint,
      ls: 0.8,
    }) +
    (s.mode === 'chain' ? chainRows(s.chain) : planRows(s.plan)) +
    worldPanel(s.world) +
    t(LEFT.x, FOOT_Y + 26, s.narration[0], { size: 12.5 }) +
    t(LEFT.x, FOOT_Y + 43, s.narration[1] ?? '', { size: 12.5 }) +
    gate +
    t(moneyX, FOOT_Y + 32, s.money, {
      size: 21,
      weight: 700,
      fill: s.moneyTone,
      anchor: 'end',
    }) +
    t(moneyX, FOOT_Y + 47, s.moneyCaption, { size: 10.5, fill: C.faint, anchor: 'end' }) +
    '</g>'
  )
}

const DUR = SCENES.length * 5
const style = `
  .scene { opacity: 0; animation: hero-scene ${DUR}s linear infinite; }
  ${SCENES.map((_, i) => `.s${i + 1} { animation-delay: ${i * 5}s; }`).join('\n  ')}
  @keyframes hero-scene {
    0%   { opacity: 0 }
    1.6% { opacity: 1 }
    18.4%{ opacity: 1 }
    20%  { opacity: 0 }
    100% { opacity: 0 }
  }
  .dash { animation: hero-draw 9s linear infinite; }
  @keyframes hero-draw { to { stroke-dashoffset: -140 } }
  @media (prefers-reduced-motion: reduce) {
    .scene { animation: none }
    .s1 { opacity: 1 }
    .dash { animation: none }
  }
`

const backdrop =
  `<path d="M-20 300 C 60 300 60 206 110 206" fill="none" stroke="rgb(10 10 10 / 0.10)" stroke-width="1.4"/>` +
  `<path d="M-20 300 C 54 300 54 400 100 400" fill="none" stroke="rgb(10 10 10 / 0.10)" stroke-width="1.4"/>` +
  `<path d="M1020 300 C 940 300 940 206 890 206" fill="none" stroke="rgb(10 10 10 / 0.10)" stroke-width="1.4"/>` +
  `<path d="M1020 300 C 946 300 946 400 900 400" fill="none" stroke="rgb(10 10 10 / 0.10)" stroke-width="1.4"/>` +
  `<path class="dash" d="M100 400 C 54 400 54 300 -20 300" fill="none" stroke="rgb(11 122 112 / 0.45)" stroke-width="2" stroke-dasharray="7 7" stroke-linecap="round"/>` +
  `<path class="dash" d="M900 400 C 946 400 946 300 1020 300" fill="none" stroke="rgb(11 122 112 / 0.45)" stroke-width="2" stroke-dasharray="7 7" stroke-linecap="round"/>` +
  [
    [110, 206],
    [100, 400],
    [890, 206],
    [900, 400],
  ]
    .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="5" fill="#fff" stroke="rgb(10 10 10 / 0.18)" stroke-width="1.4"/>`)
    .join('')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="UndoGraph: an agent fails halfway and the four writes that already landed are undone in reverse order.">
<title>Undo what an agent did.</title>
<style>${style}</style>
<defs>
  <radialGradient id="glowA" cx="12%" cy="0%" r="70%">
    <stop offset="0%" stop-color="${C.accent}" stop-opacity="0.22"/>
    <stop offset="100%" stop-color="${C.accent}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glowB" cx="92%" cy="2%" r="68%">
    <stop offset="0%" stop-color="${C.teal}" stop-opacity="0.14"/>
    <stop offset="100%" stop-color="${C.teal}" stop-opacity="0"/>
  </radialGradient>
</defs>

<rect width="${W}" height="${H}" fill="${C.fog}"/>
<rect width="${W}" height="${H}" fill="url(#glowA)"/>
<rect width="${W}" height="${H}" fill="url(#glowB)"/>
${backdrop}

${t(W / 2, 44, 'RECEIPTS — REVERSIBLE — VERIFIED', { size: 11, weight: 700, fill: C.teal, ls: 2.6, anchor: 'middle' })}
${t(W / 2, 94, 'Undo what an agent did.', { size: 44, weight: 700, fill: C.ink, ls: -1.1, anchor: 'middle' })}
${t(W / 2, 123, 'Recovery infrastructure for agents that write to real systems.', { size: 15.5, fill: C.muted, anchor: 'middle' })}

${rect(CARD.x, CARD.y, CARD.w, CARD.h, { rx: 13, fill: C.paper, stroke: C.line })}
${rect(CARD.x, CARD.y, CARD.w, BAR_H, { rx: 13, fill: C.fog })}
${rect(CARD.x, CARD.y + BAR_H - 13, CARD.w, 13, { fill: C.fog })}
<line x1="${CARD.x}" y1="${BODY_Y}" x2="${CARD.x + CARD.w}" y2="${BODY_Y}" stroke="${C.line}"/>
${rect(SPLIT, BODY_Y, CARD.x + CARD.w - SPLIT - 0.5, FOOT_Y - BODY_Y, { fill: C.fog })}
<line x1="${SPLIT}" y1="${BODY_Y}" x2="${SPLIT}" y2="${FOOT_Y}" stroke="${C.line}"/>
<line x1="${CARD.x}" y1="${FOOT_Y}" x2="${CARD.x + CARD.w}" y2="${FOOT_Y}" stroke="${C.line}"/>

${SCENES.map(scene).join('\n')}
</svg>
`

writeFileSync(process.argv[2] ?? 'hero.svg', svg)
console.log('wrote', process.argv[2], svg.length, 'bytes')
