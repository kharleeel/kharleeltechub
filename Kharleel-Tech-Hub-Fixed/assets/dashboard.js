(function () {
  const el = id => document.getElementById(id);
  const empty = () => ({ daily: [], devices: [], sources: [], locations: [], pages: [] });
  let data = empty();
  let mode = 'empty';
  let periodUsers = null;
  let metricLabels = {};
  const fmt = value => new Intl.NumberFormat('en-NG', { maximumFractionDigits: 1 }).format(value);
  const config = window.KTH_ANALYTICS || {};
  if (/^\d+$/.test(config.propertyId || '')) {
    el('ga-link').href = 'https://analytics.google.com/analytics/web/#/p' + config.propertyId + '/realtime/overview';
    el('ga-link').textContent = 'Open live GA4 report ↗';
  }
  function message(container, text) {
    const p = document.createElement('p'); p.className = 'empty-state'; p.textContent = text; container.replaceChildren(p);
  }
  function metric(label, value, note) {
    const box = document.createElement('div'); box.className = 'metric';
    const name = document.createElement('span'); name.textContent = label;
    const number = document.createElement('strong'); number.textContent = value;
    const detail = document.createElement('small'); detail.textContent = note;
    box.append(name, number, detail); return box;
  }
  function bucket(date, period) {
    const d = new Date(date + 'T00:00:00Z');
    if (period === 'year') return date.slice(0, 4);
    if (period === 'month') return date.slice(0, 7);
    if (period === 'week') { d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }
    return date;
  }
  function renderTrend() {
    const chart = el('trend'); chart.replaceChildren();
    if (!data.daily.length) { message(chart, 'Import daily totals to see the trend.'); return; }
    const groups = new Map();
    data.daily.forEach(row => { const key = bucket(row.date, el('period').value); groups.set(key, (groups.get(key) || 0) + row.users); });
    const rows = [...groups].sort((a,b) => a[0].localeCompare(b[0]));
    const max = Math.max(1, ...rows.map(row => row[1]));
    const interval = Math.ceil(rows.length / 6);
    rows.forEach(([date, value], index) => {
      const bar = document.createElement('div'); bar.className = 'trend-column';
      bar.style.height = Math.max(2, value / max * 165) + 'px'; bar.title = date + ': ' + fmt(value) + ' daily users';
      if (index % interval === 0) { const label = document.createElement('small'); label.textContent = date.slice(5) || date; if (date.length === 4) label.textContent = date; bar.appendChild(label); }
      chart.appendChild(bar);
    });
  }
  function breakdown(key) {
    const box = el(key); box.replaceChildren();
    const rows = [...data[key]].sort((a,b) => b.value - a.value).slice(0, 8);
    if (!rows.length) { message(box, 'Import this report to see its breakdown.'); return; }
    const caption = document.createElement('p'); caption.className = 'dash-caption';
    caption.textContent = 'Metric · ' + (metricLabels[key] || 'Users'); box.appendChild(caption);
    const max = Math.max(1, ...rows.map(row => row.value));
    rows.forEach(row => {
      const item = document.createElement('div'); item.className = 'breakdown-row';
      const label = document.createElement('div'); label.className = 'breakdown-label';
      const name = document.createElement('span'); name.textContent = row.label;
      const value = document.createElement('strong'); value.textContent = fmt(row.value);
      label.append(name, value);
      const track = document.createElement('div'); track.className = 'breakdown-track';
      const fill = document.createElement('div'); fill.className = 'breakdown-fill'; fill.style.width = row.value / max * 100 + '%';
      track.appendChild(fill); item.append(label, track); box.appendChild(item);
    });
  }
  function render() {
    const total = key => data.daily.reduce((sum,row) => sum + (row[key] || 0), 0);
    const present = key => data.daily.some(row => row[key] !== null && row[key] !== undefined);
    const sessions = total('sessions');
    const engagementRows = data.daily.filter(row => row.engagement !== null && row.sessions > 0);
    const engagementSessions = engagementRows.reduce((sum,row) => sum + row.sessions, 0);
    const average = engagementSessions ? engagementRows.reduce((sum,row) => sum + row.engagement * row.sessions, 0) / engagementSessions : null;
    el('metrics').replaceChildren(
      metric('Visitors', periodUsers !== null ? fmt(periodUsers) : present('users') ? fmt(total('users')) : '—', periodUsers !== null ? 'Users in selected period' : 'Sum of daily users'),
      metric('Page views', present('views') ? fmt(total('views')) : '—', 'Reported views'),
      metric('Sessions', present('sessions') ? fmt(sessions) : '—', 'Reported sessions'),
      metric('Engagement', average === null ? '—' : fmt(average) + 's', 'Avg. per session'),
      metric('Events', present('events') ? fmt(total('events')) : '—', 'Reported interactions and events')
    );
    renderTrend(); ['devices','sources','locations','pages'].forEach(breakdown);
    el('download').disabled = !data.daily.length;
    el('data-status').textContent = mode === 'sample' ? 'Sample data for demonstration. No live visitor data is shown.' : mode === 'import' ? 'Local report loaded. Data stays in this tab and is cleared when you reload.' : 'No report loaded. Open Google Analytics for live reporting, or import a report to explore it locally.';
  }
  function parseCsv(text) {
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.trim() && !line.trim().startsWith('#'));
    return lines.map(line => {
      const cells = []; let cell = '', quoted = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === '"') { if (quoted && line[i+1] === '"') { cell += '"'; i++; } else quoted = !quoted; }
        else if (c === ',' && !quoted) { cells.push(cell.trim()); cell = ''; } else cell += c;
      }
      cells.push(cell.trim()); return cells;
    });
  }
  const norm = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function number(value) {
    if (value === undefined || value === '' || value === '(not set)') return null;
    if (/^\d+:\d\d(?::\d\d)?$/.test(value)) return value.split(':').reduce((sum,part) => sum * 60 + Number(part), 0);
    const n = Number(value.replace(/,/g, '')); return Number.isFinite(n) && n >= 0 ? n : null;
  }
  function dateValue(value) {
    const compact = /^(\d{4})(\d{2})(\d{2})$/.exec(value || '');
    const date = compact ? compact[1] + '-' + compact[2] + '-' + compact[3] : value;
    return /^\d{4}-\d\d-\d\d$/.test(date || '') && !isNaN(Date.parse(date)) ? date : null;
  }
  function importRows(text, type) {
    const rows = parseCsv(text); if (rows.length < 2) throw new Error('The CSV needs a header and at least one data row.');
    const headers = rows.shift().map(norm);
    const find = (...names) => names.map(norm).map(name => headers.indexOf(name)).find(index => index >= 0) ?? -1;
    if (type === 'daily') {
      const date = find('Date','Day'), users = find('Total users','Users','Daily users','Active users');
      if (date < 0 || users < 0) throw new Error('Daily totals require Date and Total users (or Users).');
      const views = find('Views','Page views'), sessions = find('Sessions'), engagement = find('Average engagement time per session','Average engagement seconds','Average engagement time'), events = find('Event count','Events');
      const result = rows.map(r => ({ date: dateValue(r[date]), users: number(r[users]), views: number(r[views]), sessions: number(r[sessions]), engagement: number(r[engagement]), events: number(r[events]) })).filter(r => r.date && r.users !== null);
      if (!result.length) throw new Error('No dates found. Use YYYYMMDD or YYYY-MM-DD.');
      return result;
    }
    const dimensions = { devices: ['Operating system','Device category'], sources: ['Session source / medium','Session source','First user source / medium','Source / medium'], locations: ['Country','Region','City'], pages: ['Page path and screen class','Page title and screen class','Page path','Page title'] };
    const indexes = dimensions[type].map(name => find(name)).filter(i => i >= 0);
    const value = find('Views','Total users','Users','Sessions','Active users','Event count');
    if (!indexes.length || value < 0) throw new Error('The CSV needs a matching dimension and a numeric metric such as Views, Users or Sessions.');
    const grouped = new Map();
    rows.forEach(r => { const label = indexes.map(i => r[i]).filter(Boolean).join(' · '); const count = number(r[value]); if (label && count !== null) grouped.set(label, (grouped.get(label) || 0) + count); });
    if (!grouped.size) throw new Error('No usable rows found.');
    return [...grouped].map(([label,value]) => ({ label, value }));
  }
  el('report-file').addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file) return;
    const type = el('report-type').value;
    try {
      const rows = importRows(await file.text(), type);
      if (mode === 'sample') { data = empty(); metricLabels = {}; }
      if (type === 'daily') { periodUsers = null; el('period-users').value = ''; }
      else {
        const headers = parseCsv(await file.text())[0];
        metricLabels[type] = ['Views','Total users','Users','Sessions','Active users','Event count'].find(name => headers.some(h => norm(h) === norm(name))) || 'Reported metric';
      }
      data[type] = rows; mode = 'import'; render();
      el('import-status').textContent = 'Report imported into this tab.';
    } catch (error) { el('import-status').textContent = error.message; }
    event.target.value = '';
  });
  el('demo').addEventListener('click', () => {
    data = empty(); periodUsers = null; metricLabels = {}; el('period-users').value = '';
    for (let i = 29; i >= 0; i--) {
      const d = new Date(); d.setUTCDate(d.getUTCDate() - i);
      const users = 30 + ((i * 17 + 9) % 47);
      data.daily.push({ date: d.toISOString().slice(0,10), users, views: users * 3, sessions: users + 8, engagement: 64 + i % 23, events: users * 4 });
    }
    data.devices = [{label:'Android · mobile',value:840},{label:'Windows · desktop',value:420},{label:'iOS · mobile',value:310},{label:'Tablet',value:95}];
    data.sources = [{label:'Google',value:690},{label:'Direct',value:420},{label:'WhatsApp',value:280},{label:'Facebook',value:180}];
    data.locations = [{label:'Nigeria · Kaduna',value:620},{label:'Nigeria · Abuja',value:310},{label:'Nigeria · Lagos',value:240},{label:'Other',value:110}];
    data.pages = [{label:'Home',value:1800},{label:'Services',value:1240},{label:'Contact',value:720},{label:'About',value:410}];
    mode = 'sample'; render();
  });
  el('period').addEventListener('change', renderTrend);
  el('period-users').addEventListener('input', event => {
    const value = event.target.value;
    periodUsers = value === '' || !Number.isFinite(Number(value)) || Number(value) < 0 ? null : Number(value);
    render();
  });
  el('download').addEventListener('click', () => {
    const csv = ['Date,Daily users,Views,Sessions,Average engagement seconds,Events', ...data.daily.map(r => [r.date,r.users,r.views ?? '',r.sessions ?? '',r.engagement ?? '',r.events ?? ''].join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a'); a.href = url; a.download = mode === 'sample' ? 'sample-analytics-summary.csv' : 'analytics-summary.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  render();
})();
