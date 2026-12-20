import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Calc, SEM_LABELS, Subject, Exam } from './logic/calc';
import { StateCfg } from './data/states';
import { dateLabel, daysUntil, Klausur, KINDS } from './logic/klausur';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const f1 = (x: number) => x.toFixed(1).replace('.', ',');

type In = { cfg: StateCfg; calc: Calc; subjects: Subject[]; exams: Exam[]; target: number; klausuren: Klausur[] };

export function buildHtml({ cfg, calc, subjects, exams, target, klausuren }: In): string {
  const date = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' });
  const rows = subjects.map((s) => {
    const cells = s.sem.map((p, i) => {
      if (s.terms?.[i] === false) return '<td class="mut">–</td>';
      if (p === null) return '<td class="mut">offen</td>';
      return s.skip?.[i] ? `<td class="skip">(${p})</td>` : `<td>${p}</td>`;
    }).join('');
    const v = s.sem.filter((x, i): x is number => x !== null && s.terms?.[i] !== false);
    const avg = v.length ? f1(v.reduce((a, b) => a + b, 0) / v.length) : '–';
    const pi = exams.findIndex((e) => e.subjectId === s.id);
    return `<tr><td class="l">${esc(s.name)}${s.lk ? ' <b class="tag">LK</b>' : ''}${pi >= 0 ? ` <b class="tag dark">P${pi + 1}</b>` : ''}</td>${cells}<td><b>${avg}</b></td></tr>`;
  }).join('');
  const exRows = exams.map((e, i) => {
    const s = subjects.find((x) => x.id === e.subjectId);
    return `<tr><td class="l">P${i + 1}</td><td class="l">${s ? esc(s.name) : '–'}</td><td class="l">${esc(cfg.exams[i] ?? '')}</td><td>${e.points ?? 'offen'}</td><td>${e.points === null ? '–' : Math.round(e.points * cfg.examMult * 10) / 10}</td></tr>`;
  }).join('');
  const checks = calc.checks.map((c) => `<li class="${c.state}"><b>${c.state === 'ok' ? '✓' : c.state === 'fail' ? '✗' : '…'}</b> ${esc(c.label)} <span>${esc(c.detail)}</span></li>`).join('');
  const up = klausuren.filter((k) => daysUntil(k.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  const kl = up.length ? `<h2>Klausuren</h2><table>${up.map((k) => `<tr><td class="l">${dateLabel(k.date)}</td><td class="l">${esc(subjects.find((s) => s.id === k.sid)?.name ?? '')}</td><td class="l">${KINDS[k.kind]} · ${esc(k.period)}</td></tr>`).join('')}</table>` : '';
  const status = calc.status === 'ok' ? 'Bestanden' : calc.status === 'fail' ? 'Gefährdet' : 'Noch offen';
  return `<html><head><meta charset="utf-8"><style>
body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#111114;padding:36px;font-size:12px}
h1{font-size:26px;margin:0 0 2px}h2{font-size:15px;margin:22px 0 6px}.sub{color:#5E6070;margin-bottom:16px}
.hero{display:flex;gap:12px}.box{flex:1;border-radius:14px;padding:12px 14px;background:#E9EDF8}
.box.a{background:#A3B8F8}.box.y{background:#F9E7A8}.box.m{background:#CDE5DC}
.big{font-size:34px;font-weight:800;line-height:1.1}.lab{font-size:11px;font-weight:700}
table{width:100%;border-collapse:collapse}th,td{padding:6px 8px;text-align:center;border-bottom:1px solid #E6E8F0}
th{font-size:11px;color:#5E6070}td.l,th.l{text-align:left}.mut{color:#9A9DAE}.skip{color:#9A9DAE;text-decoration:line-through}
.tag{font-size:9px;background:#DCD3F5;border-radius:5px;padding:1px 5px}.tag.dark{background:#111114;color:#fff}
ul{list-style:none;padding:0;margin:0}li{padding:5px 0;border-bottom:1px solid #E6E8F0}li span{color:#5E6070;float:right}li.fail{color:#8A1C33}
.foot{margin-top:24px;color:#5E6070;font-size:10px}</style></head><body>
<h1>Abi Punkt</h1><div class="sub">${esc(cfg.name)} · Stand ${date}</div>
<div class="hero">
<div class="box a"><div class="lab">Abi-Schnitt (Prognose)</div><div class="big">${calc.grade === null ? '–' : f1(calc.grade)}</div><div class="lab">${calc.hasData ? calc.projTotal : 0} / 900 Punkte · Ziel ${f1(target)}</div></div>
<div class="box y"><div class="lab">Block I · Kurse</div><div class="big">${calc.block1}</div><div class="lab">von ${calc.block1Max}</div></div>
<div class="box m"><div class="lab">Block II · Prüfungen</div><div class="big">${calc.block2}</div><div class="lab">von ${calc.block2Max}</div></div>
</div>
<h2>Halbjahresnoten (Punkte)</h2>
<table><tr><th class="l">Fach</th>${SEM_LABELS.map((l) => `<th>${l}</th>`).join('')}<th>Ø</th></tr>${rows}</table>
<h2>Prüfungen</h2>
<table><tr><th class="l">Nr.</th><th class="l">Fach</th><th class="l">Art</th><th>Punkte</th><th>× ${String(cfg.examMult).replace('.', ',')}</th></tr>${exRows}</table>
<h2>Bestehen: ${status}</h2><ul>${checks}</ul>${kl}
<div class="foot">Näherung nach KMK-Modell, keine amtliche Berechnung. Maßgeblich ist die Schulordnung deines Landes. Gestrichene Kurse stehen in Klammern.</div>
</body></html>`;
}

export async function exportPdf(input: In) {
  const { uri } = await Print.printToFileAsync({ html: buildHtml(input), width: 595, height: 842 });
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Abi-Auswertung' });
  return uri;
}
