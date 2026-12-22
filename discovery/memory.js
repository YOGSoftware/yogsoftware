// Shared by School, the studio and the standalone labs. No account, analytics
// or network access. Calendar days use local dates, including across DST.
(() => {
  'use strict';
  const key = 'yog.memories.v1';
  const intervals = [1, 7, 21, 45, 90];
  const moods = ['Happy', 'Proud', 'Surprised', 'Curious', 'Still thinking'];
  const day = (offset = 0) => {
    const d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate() + offset) / 86400000;
  };
  const date = n => new Date(n * 86400000).toLocaleDateString(undefined,
    {timeZone:'UTC', month:'short', day:'numeric', year:'numeric'});
  const idPattern = /^(?:community\/star-relay|model-(?:proof|sky|light)\/[0-2]|g(?:[0-9]|1[0-2])-(?:math|science|ela|social-studies)\/[0-2]|(?:history|foundation|function|quest)\/[a-z0-9-]{1,80})$/;
  function clean(item) {
    const {id, title, idea, mood, note, created, due, level, reviews} = item;
    const validText = (s,max) => typeof s === 'string' && s.length <= max;
    const validDay = n => Number.isInteger(n) && n > 0 && n < 100000;
    if (!validText(id,100) || !idPattern.test(id) || !validText(title,256) || !title ||
        !validText(idea,1500) || !idea || !validText(note,180) || !(mood === '' || moods.includes(mood)) ||
        !validDay(created) || !validDay(due) || !Number.isInteger(level) || !intervals[level] ||
        !Number.isSafeInteger(reviews) || reviews < 0) throw new Error('Invalid memory');
    return {id,title,idea,mood,note,created,due,level,reviews};
  }
  function parse(raw) {
    const data = JSON.parse(raw);
    if (data?.format !== key || !Array.isArray(data.items) || data.items.length > 500) throw new Error('Invalid file');
    return new Map(data.items.map(clean).map(m => [m.id, m]));
  }
  let entries = new Map(), temporary = false;
  function read() {
    if (temporary) return entries;
    try {
      const raw = localStorage.getItem(key);
      entries = raw === null ? new Map() : parse(raw);
    } catch { temporary = true; }
    return entries;
  }
  const serialize = () => JSON.stringify({format:key,items:[...entries.values()]});
  function write() {
    try {
      if (entries.size) localStorage.setItem(key,serialize());
      else localStorage.removeItem(key);
      temporary = false;
    } catch { temporary = true; }
  }
  function save({id,title,idea}, mood, note) {
    const prior = read().get(id);
    if (!prior && entries.size >= 500) return;
    const entry = clean({created:day(),due:day(1),level:0,reviews:0,...prior,id,title,idea,mood,note});
    entries.set(id,entry);
    write();
    return entry;
  }
  function review(id, remembered) {
    const entry = read().get(id);
    if (!entry) return;
    // Early recall is always available but cannot skip a scheduled interval.
    if (!remembered || entry.due <= day()) {
      entry.level = remembered ? Math.min(entry.level + 1, intervals.length-1) : 0;
      entry.due = day(intervals[entry.level]);
    }
    entry.reviews++;
    write();
    return entry;
  }
  function restore(raw) {
    const incoming = parse(raw);
    read();
    const merged = new Map([...incoming,...entries]);
    if (merged.size > 500) throw new Error('Too many memories');
    const added = merged.size - entries.size;
    entries = merged;
    write();
    return added;
  }
  function download() {
    read();
    const file = new Blob([serialize()], {type:'application/json'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'YOG-memories.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  }
  function mount(host, concept, url = './explore.html#memories', afterSave) {
    const prior = read().get(concept.id);
    host.className = 'keepsake';
    host.innerHTML = `<details ${afterSave ? 'open' : ''}>
      <summary>${prior ? 'Edit this memory' : 'Save a memory'}</summary>
      <p class="memory-idea"></p>
      <div role="group" aria-label="How did it feel?">${moods.map(m =>
        `<button type="button" aria-pressed="${m===prior?.mood}">${m}</button>`).join('')}</div>
      <label>What made it stick? <span>(optional)</span>
      <textarea maxlength="180" rows="2" placeholder="I’ll remember when…"></textarea></label>
      <small>Skip names and private details. Anyone using this browser profile can see this log, even after sign-out.</small>
      <button type="button" class="keep-button">${prior?'Update memory':'Keep in my log'}</button>
      </details><div role="status"></div>`;
    host.querySelector('.memory-idea').textContent = concept.idea;
    const note = host.querySelector('textarea');
    note.value = prior?.note || '';
    const buttons = host.querySelectorAll('[aria-pressed]');
    let mood = prior?.mood || '';
    for (const b of buttons) b.onclick = () => {
      mood = mood === b.textContent ? '' : b.textContent;
      for (const other of buttons) other.setAttribute('aria-pressed', other.textContent === mood);
    };
    host.querySelector('.keep-button').onclick = () => {
      const entry = save(concept,mood,note.value.trim());
      const status = host.querySelector('[role=status]');
      if (!entry) {
        status.textContent = 'Your log is full. Export your memories and delete an entry before saving a new one.';
        return;
      }
      host.querySelector('details').open = false;
      const summary = host.querySelector('summary');
      summary.textContent = 'Edit this memory';
      host.querySelector('.keep-button').textContent = 'Update memory';
      if (temporary) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Export JSON';
        button.onclick = download;
        status.replaceChildren('Only in this tab. Export before leaving. ',button);
      } else {
        const link = document.createElement('a');
        link.textContent = 'Memory log';
        link.href = url;
        status.replaceChildren('Saved · Review ' + date(entry.due) + ' · ',link);
      }
      summary.focus();
      afterSave?.();
    };
  }
  window.yogMemory = {
    key, date, day, mount, save, review, restore, download, parse,
    get temporary() { return temporary; },
    list: () => [...read().values()].sort((a,b) => a.due-b.due || b.created-a.created),
    countDue: () => [...read().values()].filter(e => e.due<=day()).length,
    exportFile: () => { read(); return serialize(); },
    remove(id) { read().delete(id); write(); },
    clear() { entries.clear(); write(); }
  };
})();
