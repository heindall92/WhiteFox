// Pruebas de la 2.7: datos hostiles, importación de .nessus, copias, programación, avisos, plan, buscador,
// teclado, deshacer, acentos, móvil y accesibilidad de las pantallas nuevas. Los grupos corren en paralelo.
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');
const FILE = 'file://' + path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
const SHOTS = process.argv[3] || path.join(__dirname, 'capturas');
fs.mkdirSync(SHOTS, { recursive: true });
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'whitefox-'));
const tmp = (n, c) => { const f = path.join(TMP, n); fs.writeFileSync(f, c); return f; };
let fails = 0, passes = 0;
let browser;

/* Un grupo: su propio contexto (localStorage aparte) y su propio registro, que se imprime junto al terminar */
async function grupo(nombre, opts, fn) {
  const log = [], ok = (c, m) => { c ? passes++ : fails++; log.push((c ? '  ok  ' : '  FALLO ') + m); };
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', locale: 'es-ES', timezoneId: 'Europe/Madrid', ...opts });
  const page = await ctx.newPage(), errors = [], external = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  page.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) external.push(r.url()); });
  try {
    await page.goto(FILE); await page.waitForSelector('.modal.ob-modal');
    await listo(page);
    await fn(page, ok, ctx);
  } catch (e) { ok(false, 'el grupo se ha interrumpido: ' + String(e.stack).split('\n').slice(0, 4).join(' ')); await page.screenshot({ path: `${SHOTS}/fallo-${nombre.replace(/\W+/g, '-')}.png` }).catch(() => {}); }
  ok(!errors.length, 'sin errores de consola' + (errors.length ? ': ' + errors.join(' | ') : ''));
  ok(!external.length, 'sin peticiones externas' + (external.length ? ': ' + external.join(', ') : ''));
  await ctx.close();
  console.log(`\n== ${nombre} ==\n${log.join('\n')}`);
}
const listo = page => page.evaluate(() => { UI.obFirst = false; closeModal(); S.profile = { name: 'Laura Gómez', user: 'laura', email: '', role: '', asked: 1 }; S.speed = 10; coachHidden = true; save(); render(); });
async function axe(page, ok, label) {
  await page.waitForTimeout(450);
  // con la máquina cargada, 450 ms no bastan: medir el contraste a mitad de una entrada da falsos fallos
  await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || a.effect.getComputedTiming().iterations === Infinity), null, { timeout: 8000 });
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () => (await axe.run({ exclude: [['.toasts']] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })).violations.map(v => v.id + ' (' + v.nodes.length + '): ' + v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(', ')));
  ok(!r.length, `axe ${label}: ${r.length ? r.join('; ') : '0 infracciones'}`);
}
const pulso = (page, ms = 900) => page.waitForTimeout(ms);

/* ---------- archivo .nessus con la estructura del formato v2 ---------- */
const X = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const item = (o) => `<ReportItem port="${X(o.port ?? 0)}" svc_name="general" protocol="${o.proto || 'tcp'}" severity="${o.sev || 0}" pluginID="${o.id}" pluginName="${X(o.name)}" pluginFamily="${X(o.fam || 'General')}">
${Object.entries(o.x || {}).map(([k, v]) => [].concat(v).map(z => `<${k}>${X(z)}</${k}>`).join('\n')).join('\n')}
<plugin_output>${X(o.out || '')}</plugin_output></ReportItem>`;
const nessus = (hosts, extra = '') => `<?xml version="1.0" ?>\n${extra}<NessusClientData_v2>\n<Policy><policyName>Basic</policyName></Policy>\n<Report name="Oficina Norte" xmlns:cm="http://www.nessus.org/cm">\n${hosts.map(h => `<ReportHost name="${X(h.name)}"><HostProperties>${Object.entries(h.tags || {}).map(([k, v]) => `<tag name="${k}">${X(v)}</tag>`).join('')}</HostProperties>\n${h.items.join('\n')}\n</ReportHost>`).join('\n')}\n</Report>\n</NessusClientData_v2>\n`;
const ETERNAL = { id: 97833, sev: 4, port: 445, name: 'MS17-010: Security Update for Microsoft Windows SMB Server', fam: 'Windows', out: 'Sent:\n00000054\nReceived: STATUS_INSUFF_SERVER_RESOURCES', x: { cve: ['CVE-2017-0143', 'CVE-2017-0144'], cvss3_base_score: '8.1', cvss3_vector: 'CVSS:3.0/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H', vpr_score: '9.7', epss_score: '0.9432', exploit_available: 'true', 'cisa-known-exploited': '2022/05/03', solution: 'Microsoft has released a set of patches for Windows.\n\nMore text.', synopsis: 'The remote Windows host is affected by multiple vulnerabilities.', description: 'Line one.\n\nLine two.', see_also: 'https://nvd.nist.gov/vuln/detail/CVE-2017-0144\njavascript:alert(1)', patch_publication_date: '2017/03/14', plugin_publication_date: '2017/03/20' } };
const BUENO = nessus([
  { name: '10.9.8.7', tags: { 'host-ip': '10.9.8.7', 'host-fqdn': 'srv-norte.ejemplo.test', 'operating-system': 'Microsoft Windows Server 2016 Standard', HOST_START_TIMESTAMP: '1766000000', HOST_END_TIMESTAMP: '1766000900', Credentialed_Scan: 'true' }, items: [item(ETERNAL), item({ id: 19506, name: 'Nessus Scan Information', fam: 'Settings', out: 'Credentialed checks : yes, as EJEMPLO\\svc' }), item({ id: 57608, sev: 2, port: 445, name: 'SMB Signing not required', fam: 'Misc.', x: { cvss3_base_score: '5.3', solution: 'Enforce message signing.' } })] },
  { name: 'linux-01', tags: { 'host-ip': '10.9.8.8', 'operating-system': 'Linux Kernel 5.15\nLinux Kernel 6.1' }, items: [item({ id: 57608, sev: 2, port: 445, name: 'SMB Signing not required', fam: 'Misc.' }), item({ id: 10287, name: 'Traceroute Information', proto: 'udp' })] }]);
const PWN = '<img src=x onerror="window.__xss=1">';
const HOSTIL = nessus([{ name: PWN, tags: { 'host-ip': "1');window.__xss=1;('", 'host-fqdn': PWN }, items: [item({ id: 1, name: 'x' })] },
  { name: '10.0.0.1', tags: { 'host-ip': '10.0.0.1', 'host-fqdn': PWN, 'operating-system': PWN, 'mac-address': PWN }, items: [item({ id: 424242, sev: 4, name: PWN, fam: "');window.__xss=1;//", port: PWN, out: PWN, x: { synopsis: PWN, description: PWN, solution: PWN, cve: [PWN, 'CVE-2024-0001'], see_also: 'https://ejemplo.test/"onmouseover="window.__xss=1', cvss3_vector: PWN, plugin_type: PWN, exploitability_ease: PWN, threat_recency: PWN, plugin_publication_date: PWN, patch_publication_date: '2024/01/01' } }), item({ id: 424243, sev: 4, name: PWN + '2', fam: "');window.__xss=1;//" })] }]);
const importar = async (page, f) => { await page.evaluate(() => { if (!document.querySelector('#modal [data-dz=nessus]')) { closeModal(); go({ top: 'scans', page: 'scans', folder: 'my' }); importModal(); } }); await page.setInputFiles('#modal [data-dz=nessus] input[type=file]', f); };

const G = [];
/* ===== 1. Datos hostiles ===== */
G.push(['Datos hostiles guardados o en una copia', {}, async (page, ok) => {
  const hostil = await page.evaluate(PWN => {
    const s = JSON.parse(JSON.stringify(S)), sc = s.scans[0];
    s.accent = PWN; s.theme = PWN; s.scans.push({ ...JSON.parse(JSON.stringify(sc)), id: "1);window.__xss=1;(", name: PWN, template: PWN, policyId: PWN });
    sc.settings.schedule = { enabled: true, freq: PWN, start: PWN, day: PWN }; sc.settings.desc = PWN; sc.runs[0].hosts[0].fqdn = PWN; sc.runs[0].hosts.push({ ...sc.runs[0].hosts[0], ip: "');window.__xss=1;//" }); sc.runs[0].hosts[0].items.push({ pid: 11219, port: PWN, out: PWN }); sc.runs[0].cred = { ssh: PWN, win: PWN }; sc.runs[0].tier = PWN;
    s.policies.push({ id: 77, name: PWN, template: 'basic', settings: { families: PWN }, creds: null, mod: PWN }); s.rules.push({ id: 78, host: PWN, pid: 57608, exp: PWN, sev: PWN, comment: PWN }, { id: 79, host: '', pid: PWN, exp: '', sev: 'hide' }, { id: 80, host: '', pid: 57608, exp: '2020-01-01', sev: 'hide', comment: PWN });
    s.plan = { tasks: [{ id: PWN, date: '2026-12-23', title: PWN }, { id: 5, date: PWN, title: 'x' }, { id: 6, date: '2026-12-24', ex: PWN }] }; s.notif = [{ k: 'done', t: PWN, p: { name: PWN, sid: "1);window.__xss=1;(", crit: PWN } }, { k: 'constructor', p: {} }]; s.recent = [PWN]; s.settings.proxyHost = PWN; s.view = { top: PWN, page: 'scan', scan: PWN, group: PWN }; s.profile = { name: PWN, user: PWN, photo: 'data:image/png;base64,"onerror="window.__xss=1', role: PWN, email: PWN, asked: 1 };
    s.case0 = PWN; s.lastEx = PWN; s.fixed = { [PWN]: 1 }; s.events[PWN] = 1; return s; }, PWN);
  const recorre = () => page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), id = S.scans[0].id, malos = [];
    const mira = n => { if (/Algo ha fallado/.test(document.querySelector('main').textContent)) malos.push(n); };
    for (const v of [{ top: 'scans', page: 'scans', folder: 'my' }, { top: 'scans', page: 'scans', folder: 'all' }, { top: 'scans', page: 'policies' }, { top: 'scans', page: 'rules' }, { top: 'scans', page: 'plan' }, { top: 'settings', page: 'settings', sub: 'proxy' }, { top: 'settings', page: 'settings', sub: 'account' }, { top: 'settings', page: 'settings', sub: 'about' }]) { go(v); await w(80); mira(v.page + v.sub); }
    for (const s of S.scans) for (const t of ['hosts', 'vulns', 'vpr', 'rem', 'notes', 'history']) { openScan(s.id, t); await w(30); mira(t); }
    editScan(id); for (const t of ['settings', 'credentials']) { UI.draft.top = t; render(); await w(30); } UI.draft.top = 'settings'; UI.draft.sec = 'schedule'; render(); mira('editor'); UI.draft = null;
    toggleMenu('m-bell'); await w(30); openSearch(); document.getElementById('wfs-q').value = 'img'; searchDraw(); await w(50); closeModal(); await w(150); return malos; });
  await page.evaluate(s => localStorage.setItem('vslab-nessus-v1', JSON.stringify(s)), hostil);
  await page.reload(); await page.waitForSelector('#top .brand');
  let malos = await recorre();
  ok(!malos.length, 'todas las pantallas se pintan con datos guardados manipulados' + (malos.length ? ': ' + malos : ''));
  ok(!(await page.evaluate(() => window.__xss)), 'lo guardado y manipulado no ejecuta código');
  ok(await page.evaluate(() => S.scans.every(s => Number.isSafeInteger(s.id)) && new Set(S.scans.map(s => s.id)).size === S.scans.length && S.scans[0].settings.schedule.freq === 'Weekly' && S.accent === 'artico' && !S.profile.photo && S.rules.length === 1 && S.plan.tasks.length === 1), 'se conservan los datos válidos y los imposibles vuelven a su valor por defecto');
  await page.evaluate(() => { go({ top: 'settings', page: 'settings', sub: 'lab' }); });
  await page.setInputFiles('[data-dz=backup] input', tmp('hostil.json', JSON.stringify({ app: 'WhiteFox', saved: PWN, state: hostil })));
  await page.waitForSelector('#modal .cmp-t'); await page.click('#modal button:has-text("Restaurar la copia")'); await pulso(page, 300);
  malos = await recorre();
  ok(!malos.length && !(await page.evaluate(() => window.__xss)), 'una copia manipulada se restaura saneada y no ejecuta código');
  ok(await page.evaluate(() => { localStorage.setItem('vslab-nessus-v1', '{"v":1}'); return true; }) && await (async () => { await page.reload(); await page.waitForSelector('#top .brand'); return page.evaluate(() => S.v === 1 && Array.isArray(S.scans)); })(), 'un estado guardado a medias no deja la aplicación en blanco');
}]);
/* ===== 2. Copias ===== */
G.push(['Copias de seguridad', {}, async (page, ok) => {
  await page.evaluate(() => { S.quiz.e0 = S.prog.e0 = Date.now(); S.rules.push({ id: uid(), host: '', pid: 57608, exp: '', sev: 'hide', comment: '', created: 1 }); S.scans[0].settings.schedule = { enabled: true, freq: 'Daily', start: '2026-01-01T09:00', day: 'MO' }; S.scans[0].schedAt = 1; save(); go({ top: 'settings', page: 'settings', sub: 'lab' }); });
  await pulso(page, 400);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('main button:has-text("Descargar progreso")')]); const f = path.join(TMP, 'copia.json'); await d.saveAs(f);
  await page.evaluate(() => { S.quiz = {}; S.prog = {}; S.rules = []; S.profile.name = 'Otra Persona'; save(); });
  await page.setInputFiles('[data-dz=backup] input', f); await page.waitForSelector('#modal .cmp-t');
  ok(await page.evaluate(() => /Otra Persona/.test(document.querySelector('.cmp-t').textContent) && /Laura Gómez/.test(document.querySelector('.cmp-t').textContent) && document.querySelectorAll('.cmp-t .diff').length === 3), 'antes de restaurar se compara lo que hay con lo que trae la copia');
  await axe(page, ok, 'vista previa de la copia');
  await page.click('#modal button:has-text("Cancelar")'); ok(await page.evaluate(() => S.profile.name === 'Otra Persona' && !S.quiz.e0), 'cancelar no cambia nada');
  await page.setInputFiles('[data-dz=backup] input', f); await page.click('#modal button:has-text("Restaurar la copia")'); await pulso(page, 300);
  ok(await page.evaluate(() => S.profile.name === 'Laura Gómez' && !!S.quiz.e0 && S.rules.length === 1), 'al aceptar se recupera todo');
  ok(await page.evaluate(() => { schedTick(); return S.scans[0].runs.length === 1; }), 'restaurar no dispara de golpe los escaneos programados atrasados');
  await page.click('.toast .tact'); await pulso(page, 300); ok(await page.evaluate(() => S.profile.name === 'Otra Persona' && !S.rules.length && JSON.parse(localStorage.getItem('vslab-nessus-v1')).profile.name === 'Otra Persona'), 'y se puede deshacer');
  for (const [n, c] of [['texto.json', 'hola'], ['otra.json', '{"app":"Otra","state":{"v":1}}'], ['nulo.json', 'null'], ['corta.json', '{"app":"WhiteFox","state":{"v":1,"scans":{}}}']]) { await page.setInputFiles('[data-dz=backup] input', tmp(n, c)); await page.waitForSelector('[data-dz=backup][data-phase=fail]'); ok(await page.evaluate(() => /no es una copia de WhiteFox/.test(document.querySelector('[data-dz=backup] .wfd-pill').textContent) && S.profile.name === 'Otra Persona'), `se rechaza ${n} y lo dice`); }
}]);
/* ===== 3. Importar ===== */
G.push(['Importar un .nessus', { acceptDownloads: true }, async (page, ok) => {
  const antes = await page.evaluate(() => ({ lic: licensedUsed(), ev: Object.keys(S.events).length, prog: Object.keys(S.prog).length }));
  await page.evaluate(() => go({ top: 'scans', page: 'scans', folder: 'my' })); await page.click('main button:has-text("Importar")'); await axe(page, ok, 'importar');
  await importar(page, tmp('norte.nessus', BUENO)); await page.waitForSelector('#imp-n');
  ok(await page.evaluate(() => document.getElementById('imp-n').value === 'Oficina Norte' && [...document.querySelectorAll('.imp-k b')].map(b => b.textContent).join() === '1,0,2,0,2'), 'la vista previa cuenta bien: 1 crítica, 2 medias y 2 informativas');
  await axe(page, ok, 'vista previa de la importación');
  await page.fill('#imp-n', 'Oficina <Norte>'); await page.click('#modal button:has-text("Importar")'); await pulso(page, 500);
  ok(await page.evaluate(() => { const s = curScan(), r = curRun(s); return s.name === 'Oficina <Norte>' && s.template === 'imported' && r.hosts.length === 2 && r.hosts[1].os === 'Linux Kernel 5.15 / Linux Kernel 6.1' && r.hosts[0].cred === 'ok' && r.start === 1766000000000 && r.end === 1766000900000; }), 'nombre, equipos, sistema, credenciales y fechas salen del archivo');
  ok(await page.evaluate(() => !/Configurar|Lanzar/.test(document.querySelector('main .actions').textContent) && /copia de solo lectura/.test(document.querySelector('.imp-note').textContent)), 'un importado no ofrece lanzar ni configurar y explica por qué');
  await page.click('main tr.click:has-text("MS17-010")'); await pulso(page, 400);
  ok(await page.evaluate(() => { const t = document.querySelector('main').textContent; return /CISA KEV/.test(t) && /9\.7/.test(t) && /0[.,]9432|94/.test(t) && /CVE-2017-0144/.test(t) && /STATUS_INSUFF_SERVER_RESOURCES/.test(t) && !document.querySelector('main a[href^="javascript"]'); }), 'el detalle usa los datos del archivo (VPR, EPSS, KEV, CVE y salida) y descarta enlaces que no son http');
  await axe(page, ok, 'detalle de un hallazgo importado');
  const S1 = await page.evaluate(() => S.view.scan);
  for (const t of ['hosts', 'vulns', 'vpr', 'rem', 'notes', 'history']) { await page.evaluate(([s, t]) => openScan(s, t), [S1, t]); await pulso(page, 120); ok(await page.evaluate(() => !/Algo ha fallado/.test(document.querySelector('main').textContent)), `pestaña ${t} de un importado`); }
  ok(await page.evaluate(a => licensedUsed() === a.lic && Object.keys(S.prog).length === a.prog && !S.events['plugin:97833'], antes), 'no gasta licencia ni completa ejercicios');
  // Informes y viaje de ida y vuelta
  const csv = await (async () => { const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(s => { reportModal(s, 'csv'); document.getElementById('rp-f').value = 'csv'; genReport(s); }, S1)]); const f = path.join(TMP, 'i.csv'); await d.saveAs(f); return fs.readFileSync(f, 'utf8'); })();
  ok(/97833/.test(csv) && /"8\.1"/.test(csv) && csv.includes('CVE-2017-0143,CVE-2017-0144'), 'el CSV sale con los datos importados');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.evaluate(s => exportNessus(s), S1)]); const f2 = path.join(TMP, 'vuelta.nessus'); await d2.saveAs(f2);
  await importar(page, f2); await page.waitForSelector('#imp-n'); await page.click('#modal button:has-text("Importar")'); await pulso(page, 400);
  ok(await page.evaluate(a => { const f = r => JSON.stringify([r.hosts, r.plug, r.start, r.end]), x = S.scans.find(s => s.id === a), y = curScan(); return x !== y && f(curRun(x)) === f(curRun(y)); }, S1), 'exportar e importar de nuevo da exactamente lo mismo');
  await page.click('.toast:last-child .tact'); await pulso(page, 300); ok(await page.evaluate(() => S.scans.filter(s => s.imported).length === 1), 'deshacer quita lo importado');
  // El propio laboratorio exportado se puede importar
  const lab = await page.evaluate(() => { const s = S.scans.find(x => !x.imported), p = importParse(nessusXml(s), 'l.nessus'); return p.err || [p.run.hosts.length, p.run.hosts[0].items.length, curRun(s).hosts[0].items.length]; });
  ok(lab[0] === 1 && lab[1] === lab[2], 'un escaneo del laboratorio exportado se importa entero');
  // Nessus DB cifrado
  const [d3] = await Promise.all([page.waitForEvent('download'), page.evaluate(s => { exportDbModal(s); document.getElementById('db-p').value = 'clave-larga-1'; exportDb(s); }, S1)]); const db = path.join(TMP, 'x.db'); await d3.saveAs(db); await pulso(page, 300);
  await importar(page, db); await page.waitForSelector('#imp-p'); await page.fill('#imp-p', 'otra-clave'); await page.press('#imp-p', 'Enter'); await page.waitForFunction(() => /incorrecta/.test(document.getElementById('imp-e').textContent)); ok(true, 'el .db cifrado con otra contraseña no se abre');
  await page.fill('#imp-p', 'clave-larga-1'); await page.press('#imp-p', 'Enter'); await page.waitForSelector('#imp-n'); ok(true, 'con su contraseña sí');
  await page.evaluate(() => closeModal());
  // Rechazos
  for (const [n, c, re] of [['dtd.nessus', BUENO.replace('<Ness', '<!DOCTYPE x [<!ENTITY a "aaaa">]><Ness'), /DTD/], ['roto.nessus', BUENO.slice(0, 900), /válido/], ['web.nessus', '<html><body>hola</body></html>', /válido/], ['politica.nessus', '<?xml version="1.0"?><NessusClientData_v2><Policy/></NessusClientData_v2>', /política/], ['vacio.nessus', nessus([]), /ningún resultado/], ['nada.nessus', '', /válido/]]) { await importar(page, tmp(n, c)); await page.waitForFunction(r => new RegExp(r).test((document.querySelector('#modal .wfd-pill') || {}).textContent), re.source); ok(await page.evaluate(() => S.scans.filter(s => s.imported).length === 1), `se rechaza ${n} y dice por qué`); await page.evaluate(() => closeModal()); }
  // Hostil
  await importar(page, tmp('hostil.nessus', HOSTIL)); await page.waitForSelector('#imp-n'); ok(await page.evaluate(() => /Se han dejado fuera 1/.test(document.querySelector('#modal').textContent)), 'un equipo con dirección imposible se deja fuera y se avisa');
  await page.click('#modal button:has-text("Importar")'); await pulso(page, 300);
  await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), id = S.view.scan; for (const t of ['hosts', 'vulns', 'vpr', 'rem', 'notes', 'history']) { openScan(id, t); await w(40); document.querySelectorAll('main tr.click').forEach(() => {}); } openScan(id); openHost('10.0.0.1'); await w(40); openPlugin(424242); await w(40); openScan(id, 'vulns'); await w(40); const g = document.querySelector('main tr[data-g]'); if (g) g.click(); await w(40); ruleModal(null, 424242, '10.0.0.1'); await w(40); saveRule(0); await w(40); go({ top: 'scans', page: 'rules' }); await w(60); document.body.insertAdjacentHTML('beforeend', '<iframe id="inf" sandbox="allow-same-origin allow-scripts"></iframe>'); const s = S.scans.find(x => x.id === id), r = curRun(s); for (const t of ['exec', 'host', 'plugin']) { document.getElementById('inf').srcdoc = htmlReport(s, r, effItems(r), t).replace('<head>', '<head><script>window.onerror=null</scr' + 'ipt>'); await w(120); if (document.getElementById('inf').contentWindow.__xss) window.__xss = 2; } document.getElementById('inf').remove(); });
  ok(!(await page.evaluate(() => window.__xss)), 'un .nessus con código en nombres, salidas, familias y enlaces no ejecuta nada, tampoco en los informes');
  // Soltar en la página
  await page.evaluate(() => { closeModal(); go({ top: 'scans', page: 'scans', folder: 'my' }); }); await pulso(page, 400);
  const dt = await page.evaluateHandle(t => { const d = new DataTransfer(); d.items.add(new File([t], 'arrastrado.nessus')); return d; }, BUENO);
  await page.dispatchEvent('main', 'dragenter', { dataTransfer: dt }); ok(await page.evaluate(() => document.body.classList.contains('dragging')), 'al arrastrar un archivo la lista se ofrece como destino');
  await page.dispatchEvent('main', 'drop', { dataTransfer: dt }); await page.waitForSelector('#imp-n'); ok(true, 'soltar el archivo en la lista abre la importación'); await page.evaluate(() => closeModal());
}]);
/* ===== 4. Archivo grande ===== */
G.push(['Importar un archivo grande', {}, async (page, ok) => {
  const relleno = 'salida larga del plugin con datos repetidos '.repeat(60), gordo = (n, largo = 2700) => nessus(Array.from({ length: n }, (_, h) => ({ name: `10.1.${h >> 8}.${h & 255}`, tags: { 'host-ip': `10.1.${h >> 8}.${h & 255}` }, items: Array.from({ length: 20 }, (_, i) => item({ id: 200000 + i, sev: i % 5, name: 'Plugin de carga ' + i, out: relleno.slice(0, largo) })) })));
  await importar(page, tmp('gordo.nessus', gordo(400))); await page.waitForSelector('#imp-n', { timeout: 60000 }); await page.click('#modal button:has-text("Importar")'); await page.waitForSelector('.imp-note');
  ok(await page.evaluate(() => curScan().imported.cut > 0 && curRun(curScan()).hosts.length === 400 && /Se han recortado/.test(document.querySelector('.imp-note').textContent)), '8.000 resultados: caben recortando las salidas, y se dice');
  const t = await page.evaluate(() => { const a = performance.now(); setTab('vulns'); render(); return performance.now() - a; }); ok(t < 1500, `la tabla de vulnerabilidades se pinta en ${Math.round(t)} ms`);
  await page.reload(); await page.waitForSelector('.imp-note'); ok(await page.evaluate(() => curRun(curScan()).hosts.length === 400), 'sigue ahí al recargar');
  const n = await page.evaluate(() => S.scans.length); await importar(page, tmp('enorme.nessus', gordo(1900, 400))); await page.waitForSelector('#imp-n', { timeout: 90000 }); await page.click('#modal button:has-text("Importar")'); await page.waitForFunction(() => /No cabe/.test((document.getElementById('imp-e') || {}).textContent || ''), null, { timeout: 60000 });
  ok(await page.evaluate(n => S.scans.length === n && JSON.parse(localStorage.getItem('vslab-nessus-v1')).scans.length === n, n), 'si no cabe ni recortando, lo dice y no pierde nada de lo guardado');
}]);
/* ===== 5. Programación, avisos y reglas ===== */
G.push(['Programación real y avisos', {}, async (page, ok) => {
  const o = await page.evaluate(() => { const f = (freq, start, day, from, n = 4) => occs({ enabled: true, freq, start, day }, +new Date(from), +new Date(from) + 4e11, n).map(t => { const d = new Date(t); return isoDay(d) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }).join();
    return { mes: f('Monthly', '2026-01-31T09:00', 'MO', '2026-01-31T09:00'), bis: f('Yearly', '2028-02-29T09:00', 'MO', '2028-01-01T00:00', 2), sem: f('Weekly', '2026-12-23T22:00', 'MO', '2026-12-23T00:00', 2), dom: f('Weekly', '2026-12-23T22:00', 'SU', '2026-12-23T00:00', 1), hoy: f('Weekly', '2026-12-23T22:00', 'WE', '2026-12-23T00:00', 1), dst: f('Daily', '2026-03-27T03:30', 'MO', '2026-03-28T00:00', 3), una: f('Once', '2026-12-24T10:00', 'MO', '2026-12-23T00:00'), pas: f('Once', '2020-12-24T10:00', 'MO', '2026-12-23T00:00'), viejo: f('Daily', '2001-01-01T08:00', 'MO', '2026-12-23T09:00', 1) }; });
  ok(o.mes === '2026-02-28 09:00,2026-03-31 09:00,2026-04-30 09:00,2026-05-31 09:00', 'mensual el día 31: se ajusta al último día de cada mes ' + o.mes);
  ok(o.bis === '2028-02-29 09:00,2029-02-28 09:00', 'anual del 29 de febrero'); ok(o.sem === '2026-12-28 22:00,2027-01-04 22:00' && o.dom === '2026-12-27 22:00' && o.hoy === '2026-12-23 22:00', 'semanal en el día elegido, también si es hoy');
  ok(o.dst === '2026-03-28 03:30,2026-03-29 03:30,2026-03-30 03:30', 'el cambio de hora no desplaza la ejecución'); ok(o.una === '2026-12-24 10:00' && o.pas === '' && o.viejo === '2026-12-24 08:00', 'una sola vez, ya pasada y con inicio de hace 25 años');
  await page.evaluate(() => { const s = S.scans[0]; s.settings.targets = '192.168.56.30'; s.settings.schedule = { enabled: true, freq: 'Daily', start: '2026-01-01T09:00', day: 'MO' }; s.schedAt = Date.now() - 5 * 864e5; s.name = 'Diario'; save(); schedTick(); schedTick(); });
  ok(await page.evaluate(() => S.scans[0].runs.length === 2 && !!curRun(S.scans[0]).auto && S.notif[0].k === 'sched' && S.notif[0].p.late === true), 'tras 5 días cerrada recupera una ejecución, no cinco');
  await page.waitForFunction(() => curRun(S.scans[0]).status === 'completed', null, { timeout: 40000 }); ok(await page.evaluate(() => S.notif[0].k === 'done' && S.notif[0].p.auto === true && S.notif[0].p.crit > 0), 'al terminar deja aviso con los críticos');
  ok(await page.evaluate(() => /2/.test(document.querySelector('.nbadge').textContent)), 'la campana cuenta los avisos sin leer');
  await page.click('#top button[aria-label^="Avisos"]'); await axe(page, ok, 'campana'); ok(await page.evaluate(() => !document.querySelector('.nbadge') && S.notif.every(n => n.read)), 'abrirla los marca como leídos');
  await page.click('.nit >> nth=0'); await pulso(page, 500); ok(await page.evaluate(() => S.view.page === 'scan' && S.view.scan === S.scans[0].id), 'un aviso lleva a su escaneo');
  ok(await page.evaluate(() => { const s = S.scans[0]; s.settings.targets = '192.168.56.0/24'; s.schedAt = Date.now() - 2 * 864e5; const n = s.runs.length; schedTick(); return s.runs.length === n && S.notif[0].k === 'fail' && S.notif[0].p.why === 'licence' && !document.querySelector('#modal .modal'); }), 'si supera la licencia avisa en la campana, sin ventanas');
  ok(await page.evaluate(() => { const s = S.scans[0]; s.settings.targets = '192.168.56.30'; s.folder = 'trash'; s.schedAt = Date.now() - 2 * 864e5; const n = s.runs.length; schedTick(); s.folder = 'my'; schedTick(); return s.runs.length === n; }), 'lo que está en la papelera no se lanza, ni de golpe al sacarlo');
  ok(await page.evaluate(() => { S.notif = []; const d = n => isoDay(new Date(Date.now() + n * 864e5)); S.rules = [{ id: 1, host: '', pid: 57608, exp: d(-1), sev: 'hide' }, { id: 2, host: '', pid: 97833, exp: d(3), sev: 'hide' }, { id: 3, host: '', pid: 11219, exp: d(30), sev: 'hide' }]; rulesDue(); rulesDue(); return S.notif.map(n => n.k).sort().join(); }) === 'rule,soon', 'avisa una vez de la regla caducada y de la que caduca en 7 días');
  // Editor
  await page.evaluate(() => { editScan(S.scans[0].id); UI.draft.sec = 'schedule'; render(); });
  ok(await page.evaluate(() => /Próximas ejecuciones/.test(document.getElementById('sch-next').textContent) && /Europe\/Madrid/.test([...document.querySelectorAll('main input')].map(i => i.value).join())), 'el editor enseña las próximas ejecuciones y tu zona horaria real');
  await axe(page, ok, 'editor · programación');
  await page.evaluate(() => { D('settings.schedule.start', ''); saveDraft(false); }); ok(await page.evaluate(() => S.view.page === 'editor' && /no es válida/.test(document.querySelector('main').textContent)), 'una fecha de inicio vacía no se guarda');
  // Escribir mientras termina un escaneo
  await page.evaluate(() => { UI.draft = null; launch(S.scans[0].id); go({ top: 'scans', page: 'plan' }); }); await page.fill('#pl-new', 'a medio escri'); await page.waitForFunction(() => curRun(S.scans[0]).status === 'completed', null, { timeout: 40000 }); await pulso(page, 200);
  ok(await page.evaluate(() => document.getElementById('pl-new').value === 'a medio escri' && document.activeElement.id === 'pl-new'), 'que termine un escaneo no borra lo que estás escribiendo');
}]);
/* ===== 6. Mi plan ===== */
G.push(['Mi plan', {}, async (page, ok) => {
  await page.evaluate(() => go({ top: 'scans', page: 'plan' })); await axe(page, ok, 'plan vacío');
  await page.click('main button:has-text("Crear mi plan")'); await pulso(page, 300); await axe(page, ok, 'crear el plan');
  for (const d of ['lunes', 'miércoles', 'viernes']) await page.click(`.pg-d label:has-text("${d}")`); ok(await page.isDisabled('#pg-go'), 'sin días no se puede crear'); await page.click('.pg-d label:has-text("martes")'); await page.click('#pg-go'); await pulso(page, 300);
  ok(await page.evaluate(() => { const t = S.plan.tasks, opt = MODS.find(m => m[2].opt)[1], pend = EXERCISES.filter(e => !exDone(e) && !opt.includes(e.id)); return t.length === pend.length && t.map(x => x.ex).join() === pend.map(e => e.id).join() && t.every(x => new Date(x.date + 'T12:00').getDay() === 2) && t.every((x, i) => !i || x.date >= t[i - 1].date); }), 'reparte los pendientes en orden y solo en los días elegidos');
  await page.fill('#pl-new', 'Leer NIST SP 800-40; tema, uno'); await page.press('#pl-new', 'Enter'); ok(await page.evaluate(() => document.activeElement.id === 'pl-new' && /NIST/.test(document.querySelector('.wftl').textContent)), 'añadir una tarea con Enter deja el foco para la siguiente');
  await page.click('.wftl [role=checkbox]'); ok(await page.evaluate(() => document.querySelector('.wftl [role=checkbox]').getAttribute('aria-checked') === 'true' && document.activeElement.getAttribute('role') === 'checkbox'), 'marcarla no pierde el foco'); await axe(page, ok, 'plan con tareas');
  await page.click('.wftl li:has([role=checkbox]) button[aria-label^="Quitar"]'); await page.click('.toast:last-child .tact'); ok(await page.evaluate(() => S.plan.tasks.some(t => /NIST/.test(t.title))), 'quitar una tarea se puede deshacer');
  await page.evaluate(() => { S.plan.tasks.find(t => t.title).done = 0; S.plan.tasks.push({ id: uid(), date: '2026-12-30', title: 'ñandú 🦊 '.repeat(14), done: 0 }); S.scans[0].settings.schedule = { enabled: true, freq: 'Weekly', start: '2026-01-01T09:00', day: 'MO' }; });
  const ics = await page.evaluate(() => icsText()), lin = ics.split('\r\n'); const plano = ics.replace(/\r\n /g, '');
  ok(lin.every(l => Buffer.byteLength(l) <= 75) && !/[^\r]\n/.test(ics) && plano.includes('ñandú 🦊 ñandú') && plano.includes('Leer NIST SP 800-40\\; tema\\, uno'), '.ics: líneas de 75 octetos como mucho, CRLF y texto escapado');
  ok((plano.match(/BEGIN:VEVENT/g) || []).length === (plano.match(/END:VEVENT/g) || []).length && new Set(plano.match(/UID:.*/g)).size === plano.match(/UID:/g).length && /DTSTART:\d{8}T\d{6}Z/.test(plano), '.ics: eventos cerrados, UID únicos y horas en UTC');
  await page.evaluate(() => { S.plan.tasks.forEach(t => { const d = new Date(t.date + 'T12:00'); d.setDate(d.getDate() - 20); t.date = isoDay(d); }); save(); render(); }); ok(await page.isVisible('text=Atrasado'), 'lo que se pasa de fecha aparece como atrasado');
  await page.click('button:has-text("Pasar todo a partir de hoy")'); ok(await page.evaluate(() => S.plan.tasks.every(t => taskDone(t) || t.date >= isoDay(new Date()))), 'y se recoloca desde hoy');
  await page.evaluate(() => { UI.planD = '2027-01-31'; UI.planM = null; render(); document.querySelector('[data-day="2027-01-31"]').focus(); }); await page.keyboard.press('ArrowRight'); const a = await page.evaluate(() => document.activeElement.dataset.day); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('PageDown'); const b = await page.evaluate(() => document.activeElement.dataset.day);
  ok(a === '2027-02-01' && b === '2027-02-28', 'el calendario se recorre con flechas y RePág/AvPág: ' + a + ' ' + b);
}]);
/* ===== 7. Buscador y teclado ===== */
G.push(['Buscador, teclado y foco', {}, async (page, ok) => {
  await page.keyboard.press('Control+k'); await page.waitForSelector('#wfs-q'); ok(await page.evaluate(() => document.activeElement.id === 'wfs-q' || new Promise(r => setTimeout(() => r(document.activeElement.id === 'wfs-q'), 80))), 'Ctrl K abre el buscador con el foco dentro'); await axe(page, ok, 'buscador');
  await page.fill('#wfs-q', '97833'); ok(await page.evaluate(() => !UI.srr.some(o => o.g === 'find')), 'no enseña hallazgos que todavía no has encontrado'); await page.fill('#wfs-q', '192.168.56.20'); ok(await page.evaluate(() => !UI.srr.some(o => o.id.startsWith('h:'))), 'ni equipos sin escanear');
  await page.fill('#wfs-q', 'openssh'); ok(await page.evaluate(() => UI.srr[0].g === 'find'), 'encuentra hallazgos de tus escaneos'); await page.keyboard.press('Enter'); await pulso(page, 500); ok(await page.evaluate(() => S.view.page === 'scan' && !!S.view.plugin && /OpenSSH/.test(document.querySelector('main h1, main h2').textContent + document.querySelector('main').textContent)), 'Enter abre el hallazgo');
  await page.keyboard.press('Control+k'); await page.fill('#wfs-q', 'politicas'); ok(await page.evaluate(() => UI.srr[0].id === 'p:pol'), 'busca sin acentos'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp'); ok(await page.evaluate(() => document.getElementById('wfs-q').getAttribute('aria-activedescendant') === 'wfs-0'), 'flechas y opción activa anunciada'); await page.keyboard.press('Enter'); await pulso(page, 400); ok(await page.evaluate(() => S.view.page === 'policies'), 'va a la página');
  await page.keyboard.press('Control+k'); await pulso(page, 100); ok(await page.evaluate(() => /Recientes/.test(document.getElementById('wfs-h').textContent) && UI.srr[0].id === 'p:pol'), 'recuerda lo último'); await page.fill('#wfs-q', 'zzzz'); ok(await page.isVisible('text=Nada coincide'), 'sin resultados lo dice'); await page.keyboard.press('Escape'); await pulso(page, 200);
  ok(await page.evaluate(() => !document.querySelector('#modal .modal') && !document.querySelector('.app').inert), 'Esc cierra y devuelve la página');
  // Filas y pestañas
  await page.evaluate(() => go({ top: 'scans', page: 'scans', folder: 'my' })); await pulso(page, 400); await page.focus('main tr.click'); await page.keyboard.press('Enter'); await pulso(page, 500); ok(await page.evaluate(() => S.view.page === 'scan'), 'una fila se abre con Enter'); ok(await page.evaluate(() => document.activeElement.id === 'main' || document.activeElement.tagName === 'MAIN'), 'y el foco pasa a la pantalla nueva');
  await page.focus('main [role=tab][aria-selected=true]'); await page.keyboard.press('ArrowRight'); await pulso(page, 500); ok(await page.evaluate(() => S.view.tab === 'vulns' && document.activeElement.getAttribute('aria-selected') === 'true'), 'las pestañas se cambian con flechas y conservan el foco'); await page.keyboard.press('End'); await pulso(page, 500); ok(await page.evaluate(() => S.view.tab === 'history' && document.querySelectorAll('main [role=tab][tabindex="0"]').length === 1), 'Fin va a la última y solo una entra en el orden de Tab');
  await page.evaluate(() => { setTab('vulns'); }); await pulso(page, 400); await page.focus('th.sort:has-text("CVSS") button'); await page.keyboard.press('Enter'); await pulso(page, 200); ok(await page.evaluate(() => UI.sort.k === 'cvss' && document.activeElement.classList.contains('thb') && document.activeElement.closest('th').getAttribute('aria-sort') !== 'none'), 'las columnas se ordenan con el teclado sin perder el foco');
  // Ventanas
  await page.evaluate(() => go({ top: 'scans', page: 'rules' })); await pulso(page, 400); await page.focus('[data-tour=new-rule]'); await page.keyboard.press('Enter'); await pulso(page, 200); const dentro = []; for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); dentro.push(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('#modal'))); } ok(dentro.every(Boolean), 'con una ventana abierta el foco no se escapa detrás'); await page.keyboard.press('Escape'); await pulso(page, 100); ok(await page.evaluate(() => document.activeElement.dataset.tour === 'new-rule'), 'al cerrarla vuelve al botón que la abrió');
  // Deshacer
  await page.evaluate(() => { S.rules.push({ id: uid(), host: '', pid: 57608, exp: '', sev: 'hide', comment: 'x' }); S.policies.push({ id: uid(), name: 'P', template: 'basic', settings: defaultSettings('basic'), creds: cleanCreds({}), mod: 1 }); render(); });
  const undo = async (borra, cuenta, m) => { const a = await page.evaluate(cuenta); await page.evaluate(borra); const b = await page.evaluate(cuenta); await page.click('.toast:last-child .tact'); await pulso(page, 150); ok(b !== a && await page.evaluate(cuenta) === a, m); };
  await undo("removeWithUndo('rules',S.rules[0].id,'x')", 'S.rules.length', 'deshacer el borrado de una regla'); await undo("removeWithUndo('policies',S.policies[0].id,'x')", 'S.policies.length', 'de una política'); await undo('trashScan(S.scans[0].id)', "S.scans.filter(s=>s.folder==='trash').length", 'de un escaneo'); await undo('openScan(S.scans[0].id);delRun(S.scans[0].id,S.scans[0].runs[0].id)', 'S.scans[0].runs.length+":"+S.scans[0].cur', 'de una ejecución del historial');
  await page.evaluate(() => { trashScan(S.scans[0].id); go({ top: 'scans', page: 'scans', folder: 'trash' }); emptyTrash(); }); ok(await page.isVisible('#modal >> text=Se borrará 1 escaneo'), 'vaciar la papelera pide confirmación'); await page.evaluate(() => emptyTrashNow()); await page.click('.toast:last-child .tact'); ok(await page.evaluate(() => S.scans.length === 1), 'y también se deshace');
}]);
/* ===== 8. Aspecto ===== */
for (const tema of ['light', 'dark']) G.push([`Acentos y pantallas nuevas · ${tema}`, { colorScheme: tema }, async (page, ok) => {
  for (const a of ['artico', 'carmesi', 'cian', 'turquesa', 'violeta', 'rosa', 'ambar']) { await page.evaluate(a => { setAccent(a); if (S.view.page !== 'plan') go({ top: 'scans', page: 'plan' }); S.plan.tasks = [{ id: 1, date: isoDay(new Date()), title: 'x', done: 1 }]; render(); }, a); await axe(page, ok, `acento ${a} ${tema}`); }
  await page.reload(); await page.waitForSelector('#top .brand'); ok(await page.evaluate(() => document.documentElement.dataset.accent === 'ambar' && S.accent === 'ambar'), 'el acento se recuerda');
  await page.evaluate(() => go({ top: 'settings', page: 'settings', sub: 'lab' })); await axe(page, ok, `simulador ${tema}`); await page.evaluate(() => { openScan(S.scans[0].id, 'vulns'); }); await axe(page, ok, `resultados ${tema}`);
}]);
G.push(['Tema antes de pintar y cambio con gota', { colorScheme: 'light' }, async (page, ok, ctx) => {
  await page.click('[data-theme-btn]'); await page.waitForFunction(() => S.theme === 'dark'); await page.waitForFunction(() => !document.querySelector('.fx-layer'), null, { timeout: 6000 }); ok(await page.evaluate(() => document.documentElement.dataset.theme === 'dark' && !document.documentElement.classList.contains('fx-vt')), 'la gota cambia el tema y no deja restos');
  await page.evaluate(() => { const b = () => document.querySelector('[data-theme-btn]').click(); b(); setTimeout(b, 90); }); await pulso(page, 2200); ok(await page.evaluate(() => !document.querySelector('.fx-layer') && document.documentElement.dataset.theme === S.theme), 'pulsar dos veces seguidas no la deja a medias');
  await page.evaluate(() => { S.theme = 'dark'; save(); }); const p2 = await ctx.newPage(); await p2.addInitScript(() => { new MutationObserver((_, o) => { if (document.body) { window.__t0 = document.documentElement.dataset.theme + document.documentElement.lang; o.disconnect(); } }).observe(document, { childList: true, subtree: true }); }); await p2.goto(FILE); ok(await p2.evaluate(() => window.__t0) === 'darkes', 'con el sistema en claro y tu tema oscuro, la página nace oscura'); await p2.close();
}]);
G.push(['Movimiento reducido', { reducedMotion: 'reduce' }, async (page, ok) => {
  await page.click('[data-theme-btn]'); ok(await page.evaluate(() => S.theme === 'dark' && !document.querySelector('.fx-layer')), 'el tema cambia al momento, sin gota');
  await page.evaluate(() => { openScan(S.scans[0].id); setTab('vulns'); }); await pulso(page, 100); ok(await page.evaluate(() => { const a = document.querySelector('.wf-ink i').getBoundingClientRect(), t = document.querySelector('main [aria-selected=true]').getBoundingClientRect(); return Math.abs(a.left - t.left) < 2 && Math.abs(a.width - t.width) < 2; }), 'el subrayado salta a su pestaña');
  const lejos = await page.evaluate(async () => { const o = []; for (const [n, f] of [['resultados', () => setTab('vpr')], ['editor', () => { editScan(S.scans[0].id); dtop('credentials'); }]]) { f(); await new Promise(r => setTimeout(r, 120)); const a = document.querySelector('main .wf-ink i').getBoundingClientRect(), t = document.querySelector('main [aria-selected=true]').getBoundingClientRect(); if (Math.abs(a.left - t.left) > 2 || Math.abs(a.width - t.width) > 2 || Math.abs(a.bottom - t.bottom) > 4) o.push(n); } UI.draft = null; go({ top: 'scans', page: 'scans', folder: 'my' }); return o; }); ok(!lejos.length, 'también en VPR y en el editor' + (lejos.length ? ': ' + lejos : ''));
  await page.evaluate(() => openSearch()); ok(await page.evaluate(() => getComputedStyle(document.querySelector('.modal.srch')).animationName === 'none'), 'el buscador aparece sin animación');
}]);
/* ===== 9. Anchos ===== */
/* La letra es la del sistema de cada cual: los extremos se repiten con una ancha (la de muchos Linux, y Verdana en Windows y macOS) */
for (const [w, h, ancha] of [[1440, 900], [1024, 768], [820, 1180], [390, 844], [320, 640], [1440, 900, 1], [1024, 768, 1], [320, 640, 1]]) G.push([`Maquetación a ${w} px${ancha ? ' con letra ancha' : ''}`, { viewport: { width: w, height: h }, hasTouch: w < 900, isMobile: w < 900, colorScheme: w === 390 ? 'dark' : 'light' }, async (page, ok) => {
  if (ancha) await page.addStyleTag({ content: 'body{font-family:"DejaVu Sans",Verdana,sans-serif!important}' });
  await page.evaluate(t => { const r = importParse(t, 'a.nessus'); const id = uid(); r.run.id = uid(); S.scans.push({ id, name: 'Un nombre de escaneo importado bastante largo para ver si cabe', template: 'imported', policyId: null, settings: defaultSettings('imported'), creds: cleanCreds({}), folder: 'my', runs: [r.run], cur: r.run.id, mod: Date.now(), imported: { file: 'oficina-norte-2026-exportado.nessus', at: Date.now(), cut: 0 } }); S.rules.push({ id: uid(), host: '10.9.8.7', pid: 57608, exp: '2027-01-15', sev: '1', comment: 'Riesgo aceptado hasta migrar el servidor de ficheros' }); S.plan.tasks.push({ id: uid(), date: isoDay(new Date()), title: 'Una tarea con un título largo que tiene que partirse en varias líneas', done: 0 }); save(); }, BUENO);
  const V = { lista: "go({top:'scans',page:'scans',folder:'all'})", equipos: "openScan(S.scans[1].id,'hosts')", fallos: "openScan(S.scans[0].id,'vulns')", vpr: "openScan(S.scans[1].id,'vpr')", soluciones: "openScan(S.scans[1].id,'rem')", historial: "openScan(S.scans[0].id,'history')", detalle: "openScan(S.scans[1].id);openPlugin(97833)", reglas: "go({top:'scans',page:'rules'})", plan: "go({top:'scans',page:'plan'})", cuenta: "go({top:'settings',page:'settings',sub:'account'})", laboratorio: "go({top:'settings',page:'settings',sub:'lab'})", editor: "editScan(S.scans[0].id)" }, mal = [];
  for (const [n, js] of Object.entries(V)) { await page.evaluate(js); await pulso(page, 420); const r = await page.evaluate(() => { const m = document.querySelector('main'), W = document.documentElement.clientWidth, o = []; if (document.documentElement.scrollHeight > innerHeight) o.push('la página sobra por abajo'); if (document.documentElement.scrollWidth > W + 1) o.push('página ' + document.documentElement.scrollWidth); if (m.scrollWidth > m.clientWidth + 1) o.push('main ' + m.scrollWidth + '>' + m.clientWidth); document.querySelectorAll('main button,main input,main select,#top button,#tabbar button').forEach(e => { const b = e.getBoundingClientRect(); if (b.width && b.right > W + 1 && !e.closest('.tabs,.t,.sr')) o.push('fuera: ' + (e.textContent || e.placeholder || '').slice(0, 30)); }); return o.slice(0, 3); }); if (r.length) mal.push(n + ' [' + r + ']'); if (w === 390 || w === 1440 || ancha) await page.screenshot({ path: `${SHOTS}/v27-${w}${ancha ? '-ancha' : ''}-${n}.png` }); if (w === 390 || w === 820) await axe(page, ok, n); }
  ok(!mal.length, 'nada se sale de la pantalla' + (mal.length ? ': ' + mal.join('; ') : ''));
  if (w === 1440) { await page.evaluate(() => openScan(S.scans[0].id, 'hosts')); await pulso(page, 400); ok(await page.evaluate(() => { const l = document.querySelector('main .results .tabs'); return l.scrollWidth <= l.clientWidth + 1; }), 'las seis pestañas de resultados caben enteras'); await page.evaluate(() => toggleDrawer(true)); await pulso(page, 600); ok(await page.evaluate(() => document.getElementById('drawer').getBoundingClientRect().top >= document.getElementById('top').getBoundingClientRect().bottom - 1), 'el panel de entrenamiento no tapa la barra superior'); }
  if (w === 390) {
    const chicos = await page.evaluate(() => { go({ top: 'scans', page: 'scans', folder: 'all' }); return [...document.querySelectorAll('#top button,#tabbar button,main .btn')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.height < 38 || r.width < 38); }).map(b => b.getAttribute('aria-label') || b.textContent); }); ok(!chicos.length, 'los botones se pueden tocar con el dedo (38 px o más)' + (chicos.length ? ': ' + chicos : ''));
    await page.evaluate(() => { openScan(S.scans[0].id, 'vulns'); }); await pulso(page, 400); await page.selectOption('.t-sort select', 'cvss'); ok(await page.evaluate(() => UI.sort.k === 'cvss'), 'en móvil se ordena con un desplegable'); await page.click('[data-tour="dd-m-scmore"]'); ok(await page.isVisible('#m-scmore >> text=Exportar CSV'), 'el resto de acciones está en «⋯»');
    await page.evaluate(() => { UI.menu = null; render(); toast('hola', 'check', { label: 'Deshacer', fn() {} }); }); await pulso(page, 400); ok(await page.evaluate(() => { const a = document.querySelector('.toast').getBoundingClientRect(), b = document.getElementById('tabbar').getBoundingClientRect(); return a.bottom <= b.top; }), 'los avisos no tapan la barra inferior');
    ok(await page.evaluate(async () => { UI.menu = null; coachHidden = false; closeModal(); openScan(S.scans[0].id, 'vulns'); document.querySelectorAll('.toast').forEach(t => t.remove()); await new Promise(r => setTimeout(r, 700)); const c = document.querySelector('.coach'); return !!c && c.getBoundingClientRect().bottom <= document.getElementById('tabbar').getBoundingClientRect().top; }), '«Siguiente paso» queda por encima de la barra inferior');
    const capas = await page.evaluate(async () => { go({ top: 'scans', page: 'plan' }); await vtx.ready; return getComputedStyle(document.documentElement, '::view-transition-group(wf-tabbar)').width; }); await pulso(page, 500); ok(capas === '390px', 'la barra inferior tiene su propia capa al cambiar de pantalla: el contenido no se pinta encima');
    await page.evaluate(() => { moreSheet(); }); await pulso(page, 500); ok(await page.evaluate(() => /Mi plan/.test(document.querySelector('.modal.sheet').textContent) && /Todos los escaneos/.test(document.querySelector('.modal.sheet').textContent)), 'Mi plan y Todos los escaneos están en «Más»'); await axe(page, ok, 'hoja «Más»');
  }
}]);
/* ===== 10. Inglés: las pantallas nuevas van marcadas como ya traducidas, así que idioma.js no las mira ===== */
G.push(['Pantallas nuevas en inglés', { locale: 'en-GB' }, async (page, ok) => {
  const ES = /[áéíóúñ¿¡]|\b(el|la|los|las|del|que|con|para|por|una|son|está|esta|sin|tus?|hay|aquí|cuando|ejercicios?|hallazgos?|equipos?|escaneos?|lunes|martes|viernes|avisos|copia|hoy)\b/i;
  await page.evaluate(() => { S.profile.name = 'Ann Lee'; S.scans[0].name = 'Weekly'; S.scans[0].settings.schedule = { enabled: true, freq: 'Monthly', start: '2026-01-31T09:00', day: 'MO' }; S.scans[0].schedAt = Date.now(); S.notif = [{ k: 'done', p: { sid: 1, name: 'A', crit: 1 } }, { k: 'done', p: { sid: 1, name: 'A', crit: 0, auto: true } }, { k: 'sched', p: { name: 'A', late: true } }, { k: 'sched', p: { name: 'A' } }, ...['licence', 'targets', 'running'].map(why => ({ k: 'fail', p: { name: 'A', why } })), { k: 'rule', p: { pid: 1 } }, { k: 'soon', p: { pid: 1 } }, { k: 'badge', p: { m: 0 } }].map(n => ({ t: Date.now() - 7e6, read: 0, ...n })); S.rules.push({ id: 9, host: '', pid: 57608, exp: isoDay(new Date()), sev: 'hide' }); S.plan.tasks.push({ id: 8, date: isoDay(new Date(Date.now() - 864e5)), title: 'Read', done: 0 }, { id: 7, date: isoDay(new Date()), ex: 'e1', title: '', done: 0 }); render(); });
  const P = { plan: "go({top:'scans',page:'plan'})", crear: 'planGen()', campana: "closeModal();toggleMenu('m-bell')", buscar: "UI.menu=null;render();openSearch()", buscarVacio: "document.getElementById('wfs-q').value='zzz';searchDraw()", buscarAprender: "document.getElementById('wfs-q').value='';UI.srg='learn';searchDraw()", buscarIr: "UI.srg='go';searchDraw()", importar: 'closeModal();importModal()', lista: "closeModal();go({top:'scans',page:'scans',folder:'my'})", simulador: "go({top:'settings',page:'settings',sub:'lab'})", cuenta: "go({top:'settings',page:'settings',sub:'account'})", programa: "editScan(S.scans[0].id);UI.draft.sec='schedule';render()", papelera: "UI.draft=null;S.scans[0].folder='trash';emptyTrash()" };
  const mira = async n => { await pulso(page, 350); const l = await page.evaluate(() => { const o = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let x; while ((x = w.nextNode())) { const p = x.nodeType === 3 ? x.parentNode : x; if (!p.closest || /^(SCRIPT|STYLE)$/.test(p.nodeName) || p.closest('.langsw,[lang=es],.brand') || !p.closest('[data-notr]')) continue; if (x.nodeType === 3) o.push(x.nodeValue.trim()); else for (const a of ['aria-label', 'title', 'placeholder']) if (x.getAttribute(a)) o.push(x.getAttribute(a)); } return o; }); const m = [...new Set(l)].filter(t => ES.test(t) && !/^Español$/.test(t)); ok(!m.length, `${n} en inglés${m.length ? ': ' + m.slice(0, 5).join(' | ') : ''}`); };
  for (const [n, js] of Object.entries(P)) { await page.evaluate(js); await mira(n); }
  await page.evaluate(() => { closeModal(); S.scans[0].folder = 'my'; }); await importar(page, tmp('en.nessus', HOSTIL)); await page.waitForSelector('#imp-n'); await mira('vista previa'); await page.click('#modal button:has-text("Import")'); await mira('escaneo importado');
  await page.evaluate(() => { go({ top: 'settings', page: 'settings', sub: 'lab' }); }); await page.setInputFiles('[data-dz=backup] input', tmp('en.json', JSON.stringify({ app: 'WhiteFox', saved: '2026-12-01T10:00:00Z', state: await page.evaluate(() => S) }))); await page.waitForSelector('.cmp-t'); await mira('restaurar'); await page.click('#modal button:has-text("Restore")'); await mira('restaurado');
}]);

(async () => {
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  const solo = process.env.SOLO, cola = G.filter(g => !solo || new RegExp(solo, 'i').test(g[0])), n = Math.max(1, Math.min(4, +process.env.PROCESOS || 3));
  await Promise.all(Array.from({ length: n }, async () => { while (cola.length) await grupo(...cola.shift()); }));
  await browser.close(); fs.rmSync(TMP, { recursive: true, force: true });
  console.log(`\n${passes} correctas, ${fails} fallos`);
  process.exit(fails ? 1 : 0);
})();
