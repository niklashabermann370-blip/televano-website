// Televano Produktseite: Beispielgespräch als Animation, Einblenden beim Scrollen, Hell/Dunkel.
(() => {
  // Kontakt-E-Mail (erscheint im Kontaktbereich der Seite).
  const CONTACT_EMAIL = '';

  const $ = (s) => document.querySelector(s);
  const root = document.documentElement;
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* egal */ } } };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hell / Dunkel
  const sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/></svg>';
  const current = () => root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const paint = () => { $('#theme').innerHTML = current() === 'dark' ? sun : moon; };
  $('#theme').addEventListener('click', () => { root.dataset.theme = current() === 'dark' ? 'light' : 'dark'; store.set('site:theme', root.dataset.theme); paint(); });
  paint();

  if (CONTACT_EMAIL) {
    $('#mailRow').hidden = false;
    $('#mailRow').href = `mailto:${CONTACT_EMAIL}`;
    $('#mailText').innerHTML = `${CONTACT_EMAIL}<small>E-Mail</small>`;
  }

  // Verlust-Rechner
  const calc = $('#iCalls');
  if (calc) {
    const fmt = (n) => Math.round(n).toLocaleString('de-DE') + ' €';
    const upd = () => {
      const c = +$('#iCalls').value, r = +$('#iRate').value, p = +$('#iPrice').value;
      $('#cCalls').textContent = c; $('#cRate').textContent = r + ' %'; $('#cPrice').textContent = p + ' €';
      const lost = c * 4.33 * (r / 100) * p;
      $('#cLost').textContent = fmt(lost);
      const terms = Math.ceil(129 / p);
      $('#cNote').textContent = `Schon ${terms} zusätzliche Termine im Monat bezahlen den Profi-Tarif. Beispielrechnung, keine Garantie.`;
    };
    ['#iCalls', '#iRate', '#iPrice'].forEach((id) => $(id).addEventListener('input', upd));
    upd();
  }

  // Einblenden beim Scrollen
  const io = 'IntersectionObserver' in window && !reduce
    ? new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 })
    : null;
  document.querySelectorAll('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

  // Beispielgespräch (gespielt, kein echter Anruf)
  const SCRIPT = [
    ['ai', 'Salon Muster, hier ist Lena, Ihre KI-Assistentin. Was kann ich für Sie tun?'],
    ['caller', 'Hallo, ich hätte gern einen Herrenhaarschnitt am Dienstag um drei.'],
    ['ai', 'Gern! Dienstag um drei ist noch frei. Auf welchen Namen darf ich eintragen?'],
    ['caller', 'Jonas Becker.'],
    ['ai', 'Also Herrenhaarschnitt am Dienstag um fünfzehn Uhr für Jonas Becker, richtig?'],
    ['caller', 'Passt so.'],
    ['event', '✓ Termin im Kalender eingetragen · Pop-up am Empfang'],
    ['ai', 'Super, ist eingetragen! Kann ich sonst noch etwas für Sie tun?'],
    ['caller', 'Nein, danke!'],
    ['ai', 'Gerne, einen schönen Tag noch, tschüss!'],
  ];
  const chat = $('#chat');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function play() {
    for (;;) {
      chat.querySelectorAll('.msg, .typing').forEach((n) => n.remove());
      for (const [who, text] of SCRIPT) {
        if (who === 'ai' && !reduce) {
          const t = document.createElement('div');
          t.className = 'typing';
          t.innerHTML = '<i></i><i></i><i></i>';
          chat.append(t);
          await wait(700);
          t.remove();
        }
        const m = document.createElement('div');
        m.className = `msg ${who}`;
        m.textContent = text;
        chat.append(m);
        requestAnimationFrame(() => m.classList.add('show'));
        await wait(reduce ? 0 : who === 'event' ? 1200 : 1100 + text.length * 18);
      }
      if (reduce) return;
      await wait(3500);
    }
  }
  play();

  // ---------- Tarif-Finder: Fragen zum Anklicken, Ergebnis = günstigster passender Tarif ----------
  // Preise wie im Preisbereich (Gründerpreise). Bei Preisänderung HIER und in index.html anpassen.
  const PLANS = [
    { id: 'basis', name: 'Basis', price: 69, setup: 249, min: 120, cal: false, incl: [], packs: true },
    { id: 'profi', name: 'Profi', price: 129, setup: 449, min: 400, cal: true, incl: [], packs: true },
    { id: 'premium', name: 'Premium', price: 229, setup: 890, min: 700, cal: true, incl: ['app', 'ausfall', 'sms'], packs: false },
    { id: 'plus', name: 'Premium Plus', price: 299, setup: 890, min: 1000, cal: true, incl: ['app', 'ausfall', 'sms'], packs: false },
  ];
  const EXTRAS = {
    cal: ['Kalender-Paket', 29], app: ['Team-App', 19], ausfall: ['Ausfall-Management', 29],
    online: ['Online-Buchung', 19], sms: ['SMS-Erinnerung (bald)', 29], sprache: ['Zweite Sprache (bald)', 19],
  };
  const PACK = 39; // +200 Minuten
  const Q = [
    { id: 'type', q: 'Was für ein Betrieb sind Sie?', opts: [
      ['friseur', 'Friseur oder Barbershop', '✂️'], ['kosmetik', 'Kosmetik, Nägel, Wimpern', '💅'],
      ['wellness', 'Massage oder Wellness', '💆'], ['andere', 'Anderer Betrieb mit Terminen', '🐾', 'z. B. Hundesalon']] },
    { id: 'calls', q: 'Wie viele Anrufe soll Lena an einem normalen Tag annehmen?', sub: 'Gemeint sind die Anrufe, die Sie gerade nicht schaffen, plus abends und am Wochenende.', opts: [
      [2, '1 bis 3 Anrufe', '📞'], [6, '4 bis 8 Anrufe', '📞', 'typisch für kleine Salons'], [12, '9 bis 15 Anrufe', '📞'], [20, 'Mehr als 15', '📞'], [6, 'Weiß ich nicht', '🤷', 'wir rechnen mit 4 bis 8']] },
    { id: 'team', q: 'Wie viele Personen arbeiten bei Ihnen?', opts: [
      [1, 'Nur ich', '🙋'], [3, '2 bis 3', '👥'], [5, '4 bis 6', '👥'], [8, '7 oder mehr', '🏢']] },
    { id: 'cal', q: 'Soll Lena Termine selbst in Ihren Kalender eintragen?', opts: [
      ['ja', 'Ja, direkt eintragen', '📅', 'am bequemsten, ohne Doppelbuchung'], ['nein', 'Nein, nur den Wunsch melden', '✍️', 'ich trage selbst ein'], ['ja', 'Weiß ich noch nicht', '🤔', 'wir empfehlen: direkt eintragen']] },
    { id: 'wants', multi: true, q: 'Was wäre Ihnen noch wichtig?', sub: 'Mehrere möglich. Nichts davon? Einfach auf „Weiter“.', opts: [
      ['app', 'Team sieht Termine auf dem Handy', '📱'], ['ausfall', 'Bei Krankheit automatisch umbuchen', '🤒'],
      ['online', 'Online-Buchung auf meiner Webseite', '🌐'], ['sms', 'SMS-Erinnerung gegen Nichterscheinen', '💬', 'E-Mail-Erinnerung ist schon dabei'],
      ['sprache', 'Lena spricht auch Englisch oder Türkisch', '🌍']] },
    { id: 'budget', q: 'Wie viel möchten Sie im Monat höchstens ausgeben?', opts: [
      [80, 'bis 80 €', '💶'], [150, 'bis 150 €', '💶'], [250, 'bis 250 €', '💶'], [Infinity, 'Egal, Hauptsache es passt', '✅']] },
  ];
  const TYPE_TXT = { friseur: 'Ihren Salon', kosmetik: 'Ihr Studio', wellness: 'Ihre Praxis für Wellness', andere: 'Ihren Betrieb' };
  const eur = (n) => n.toLocaleString('de-DE') + ' €';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function priceFor(plan, a, wants) {
    const minutes = a.calls * 2 * 26; // ca. 2 Minuten pro Anruf, 26 Arbeitstage
    if (!plan.packs && minutes > plan.min && plan.id !== 'plus') return null; // Premium reicht nicht -> Premium Plus
    const lines = [[`Tarif ${plan.name}`, plan.price]];
    if (a.cal === 'ja' && !plan.cal) lines.push([EXTRAS.cal[0], EXTRAS.cal[1]]);
    for (const w of wants) if (!plan.incl.includes(w)) lines.push([EXTRAS[w][0], EXTRAS[w][1]]);
    let packs = 0;
    if (plan.packs && minutes > plan.min) {
      packs = Math.ceil((minutes - plan.min) / 200);
      lines.push([`${packs} × 200 Zusatzminuten`, packs * PACK]);
    }
    const total = lines.reduce((s, l) => s + l[1], 0);
    return { plan, lines, total, minutes, packs };
  }
  function best(a, wants) {
    const opts = PLANS.map((p) => priceFor(p, a, wants)).filter(Boolean);
    // günstigster; bei Gleichstand der größere Tarif (mehr drin)
    return opts.sort((x, y) => x.total - y.total || y.plan.min - x.plan.min)[0];
  }

  const finder = $('#finder');
  if (finder) {
    let step = 0;
    const ans = {};
    let wants = [];

    const head = (label) => `<div class="f-top"><span>${label}</span><span>Gründerpreise · monatlich kündbar</span></div>`;
    const bar = (p) => `<div class="f-bar"><i style="width:${p}%"></i></div>`;

    function renderQ() {
      const q = Q[step];
      const sel = (v, i) => (q.multi ? wants.includes(v) : ans[q.id + ':i'] === i);
      finder.innerHTML = head(`Frage ${step + 1} von ${Q.length}`) + bar(Math.round((step / Q.length) * 100)) + `
        <div class="f-body">
          <div class="f-q">${q.q}</div>${q.sub ? `<p class="f-sub">${q.sub}</p>` : ''}
          <div class="f-opts">${q.opts.map(([v, label, em, small], i) => `
            <button type="button" class="f-opt" data-i="${i}" aria-pressed="${sel(v, i)}">
              <span class="em" aria-hidden="true">${em}</span><span>${esc(label)}${small ? `<small>${esc(small)}</small>` : ''}</span>${q.multi ? '<span class="chk">✓</span>' : ''}
            </button>`).join('')}
          </div>
          <div class="f-nav">
            <button type="button" class="btn btn-ghost btn-sm" data-back ${step === 0 ? 'disabled' : ''}>← Zurück</button>
            ${q.multi ? '<button type="button" class="btn btn-primary btn-sm" data-next>Weiter →</button>' : ''}
          </div>
        </div>`;
      finder.querySelectorAll('.f-opt').forEach((b) => b.addEventListener('click', () => {
        const i = +b.dataset.i;
        const v = q.opts[i][0];
        if (q.multi) {
          wants = wants.includes(v) ? wants.filter((w) => w !== v) : [...wants, v];
          b.setAttribute('aria-pressed', wants.includes(v));
          return;
        }
        ans[q.id] = v; ans[q.id + ':i'] = i;
        next();
      }));
      finder.querySelector('[data-back]').addEventListener('click', () => { if (step > 0) { step--; renderQ(); } });
      finder.querySelector('[data-next]')?.addEventListener('click', next);
      if (moved) finder.querySelector('.f-opt')?.focus({ preventScroll: true });
      moved = true;
    }
    let moved = false; // beim ersten Anzeigen keinen Fokus setzen
    function next() { step++; if (step < Q.length) renderQ(); else renderResult(); }

    function renderResult() {
      const r = best(ans, wants);
      const budget = ans.budget;
      let notes = '';
      if (r.total > budget) {
        const lean = best(ans, []);
        notes += `<div class="f-note warn"><strong>Etwas über Ihrem Budget (${eur(budget)}).</strong> `;
        notes += lean.total < r.total && lean.total <= budget
          ? `Ohne die Zusatzwünsche kostet ${esc(lean.plan.name)} nur <strong>${eur(lean.total)}</strong> im Monat. Extras können Sie jederzeit später dazubuchen.`
          : `Tipp: Lena nur dann einsetzen, wenn niemand abnimmt, und abends. Das spart Minuten. Wir finden gemeinsam eine Lösung, fragen Sie einfach.`;
        notes += '</div>';
      } else {
        notes += `<div class="f-note ok">✓ Passt in Ihr Budget${budget === Infinity ? '' : ` (${eur(budget)})`}.</div>`;
      }
      if (ans.team >= 4 && !wants.includes('app') && !r.plan.incl.includes('app')) {
        notes += '<div class="f-note">Bei Ihrer Teamgröße lohnt sich oft die <strong>Team-App</strong> (+19 €): Jeder sieht seine Termine auf dem Handy.</div>';
      }
      if (r.plan.id === 'plus' && r.minutes > 1000) notes += '<div class="f-note">Bei so vielen Anrufen machen wir Ihnen gern ein individuelles Angebot.</div>';
      if (wants.includes('sms') || wants.includes('sprache')) notes += '<div class="f-note">Mit „(bald)“ markierte Optionen kommen in Kürze. Bis dahin zahlen Sie dafür nichts.</div>';
      const other = PLANS.map((p) => priceFor(p, ans, wants)).filter((o) => o && o.plan.id !== r.plan.id).sort((x, y) => x.total - y.total)[0];
      const summary = [`Betrieb: ${Q[0].opts[ans['type:i']][1]}`, `Anrufe pro Tag: ${Q[1].opts[ans['calls:i']][1]}`, `Team: ${Q[2].opts[ans['team:i']][1]}`,
        `Empfehlung: ${r.lines.map((l) => `${l[0]} (${l[1]} €)`).join(', ')}`, `Monatlich: ${r.total} €`].join('\n');
      const mail = `mailto:info@televano.de?subject=${encodeURIComponent(`Anfrage Tarif ${r.plan.name}`)}&body=${encodeURIComponent(`Hallo Televano,\n\nich interessiere mich für folgendes Paket (Tarif-Finder):\n${summary}\n\nSalon:\nOrt:\nTelefon für Rückruf:\n`)}`;
      finder.innerHTML = head('Ihr Ergebnis') + bar(100) + `
        <div class="f-body">
          <div class="f-res-head">
            <div><small>Unsere Empfehlung für ${TYPE_TXT[ans.type] || 'Sie'}</small><strong>${esc(r.plan.name)}${r.lines.length > 1 ? ' + Extras' : ''}</strong></div>
            <div class="f-price"><small>pro Monat</small><strong>${eur(r.total)}</strong></div>
          </div>
          <ul class="f-lines">
            ${r.lines.map(([n, p]) => `<li><span>${esc(n)}</span><b>${eur(p)}</b></li>`).join('')}
            <li class="sum"><span>Monatlich gesamt</span><b>${eur(r.total)}</b></li>
            <li><span>Einrichtung einmalig (für die ersten 10 Salons gratis)</span><b>${eur(r.plan.setup)}</b></li>
            <li><span>Gesprächsminuten im Paket (Ihr Bedarf geschätzt: ca. ${r.minutes.toLocaleString('de-DE')})</span><b>${(r.plan.min + r.packs * 200).toLocaleString('de-DE')} Min.</b></li>
          </ul>
          ${notes}
          ${other ? `<p class="f-sub" style="margin-top:14px">Zum Vergleich: ${esc(other.plan.name)} mit denselben Wünschen kostet ${eur(other.total)} im Monat.</p>` : ''}
          <p class="f-sub">Die ersten 2 Monate sind kostenlos. Danach monatlich kündbar. Schätzung ohne Gewähr, alle Preise ohne USt. (§ 19 UStG).</p>
          <div class="f-actions">
            <a class="btn btn-primary" href="${mail}">Dieses Paket kostenlos testen</a>
            <button type="button" class="btn btn-ghost" data-restart>Neu starten</button>
            <a class="btn btn-ghost" href="#preise">Alle Tarife ansehen</a>
          </div>
        </div>`;
      finder.querySelector('[data-restart]').addEventListener('click', () => { step = 0; wants = []; for (const k of Object.keys(ans)) delete ans[k]; renderQ(); });
    }
    renderQ();
  }
})();
