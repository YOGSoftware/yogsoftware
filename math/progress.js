// Math practice is local to this browser origin. The same portable record is
// used for the public demos and the installed studio, separate from grades.
window.mathProgress = function (collections, onChange) {
  'use strict';
  const key = 'yog.math-labs.v1';
  const labs = Object.keys(collections);
  const ids = new Map(labs.map(lab => [lab, new Set(collections[lab].lessons.map(l => l.id))]));
  const size = labs.reduce((sum, lab) => sum + ids.get(lab).size, 0);
  const blank = () => ({
    format: key,
    labs: Object.fromEntries(labs.map(lab => [lab, {done: [], last: null}]))
  });

  // Rebuild the record using only known lesson IDs. Reject a bad file before
  // changing anything, including any valid collections earlier in that file.
  function parse(text) {
    const data = JSON.parse(text);
    if (data?.format !== key || !data.labs || Object.keys(data.labs).length !== labs.length) {
      throw new Error('Unknown progress format');
    }
    const record = blank();
    for (const lab of labs) {
      const {done, last} = data.labs[lab];
      const valid = id => ids.get(lab).has(id);
      if (!Array.isArray(done) || !done.every(valid) || !(last === null || valid(last))) {
        throw new Error('Invalid lesson record');
      }
      record.labs[lab] = {done: [...new Set(done)], last};
    }
    return record;
  }

  let state = blank(), temporary = false, refresh;
  function load() {
    let text;
    try { text = window.localStorage.getItem(key); }
    catch { temporary = true; return; }
    try { state = text === null ? blank() : parse(text); }
    catch { /* Ignore unreadable browser data without disrupting practice. */ }
  }
  load();

  function save(clear = false) {
    try {
      if (clear) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, JSON.stringify(state));
      temporary = false;
    } catch {
      temporary = true;
    }
  }

  function mark(lab, id, complete) {
    if (!ids.get(lab)?.has(id)) return;
    const entry = state.labs[lab];
    const added = complete && !entry.done.includes(id);
    if (!added && entry.last === id) return;
    if (added) entry.done.push(id);
    entry.last = id;
    save();
  }

  window.addEventListener('storage', event => {
    if (temporary || (event.key !== null && event.key !== key)) return;
    const before = JSON.stringify(state);
    load();
    if (JSON.stringify(state) !== before) {
      refresh?.('Progress updated in another tab.');
      onChange?.();
    }
  });

  function download() {
    const file = new Blob([JSON.stringify(state, null, 2)], {type: 'application/json'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'YOG-math-progress.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }

  function open(dialog) {
    dialog.className = 'progress';
    dialog.innerHTML = `
      <div class="modal-head">
        <h2 id="dialog-title">Math progress</h2>
        <button type="button" class="square" data-action="close" aria-label="Close progress">×</button>
      </div>
      <p>Choose a demo to resume at your last lesson.</p>
      <nav class="scores" aria-label="Resume a demo"></nav>
      <p class="storage"></p>
      <p>To move your progress, export a JSON file here and import it in Math labs on another device. Importing combines completed checks and restores the file’s bookmarks.</p>
      <div class="tools"></div>
      <input type="file" accept=".json,application/json" aria-label="Import math progress" hidden>
      <p class="message" role="status"></p>`;
    const scores = dialog.querySelector('.scores');
    const tools = dialog.querySelector('.tools');
    const input = dialog.querySelector('input');
    const message = dialog.querySelector('.message');

    function render(feedback = '') {
      if (!dialog.contains(scores)) return;
      scores.replaceChildren(...labs.map(lab => {
        const {name, file, lessons} = collections[lab];
        const {last, done} = state.labs[lab];
        const link = document.createElement('a');
        const score = document.createElement('strong');
        link.href = './' + file + '#' + (last || lessons[0].id);
        score.textContent = done.length + ' / ' + lessons.length;
        link.append(name + ' ', score);
        link.onclick = () => dialog.close();
        return link;
      }));
      dialog.querySelector('.storage').textContent = temporary
        ? 'This tab cannot save changes. Export before leaving. Earlier browser records may remain.'
        : 'Anyone using this browser profile can see these practice checks. School grades stay separate.';
      message.textContent = feedback;
    }

    function button(label, style, action) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = style;
      el.textContent = label;
      el.onclick = action;
      tools.append(el);
      return el;
    }

    function actions() {
      tools.replaceChildren();
      button('Export JSON', 'primary', download);
      button('Import JSON', 'quiet', () => input.click());
      return button('Clear progress', 'plain', () => {
        tools.replaceChildren();
        message.textContent = 'Clear all three demos’ checks and bookmarks from this browser? This cannot be undone.';
        button('Cancel', 'quiet', () => {
          message.textContent = '';
          actions().focus();
        }).focus();
        button('Clear all checks', 'primary', () => {
          state = blank();
          save(true);
          actions().focus();
          render(temporary ? 'Cleared this tab only.' : 'Math progress cleared.');
          onChange?.();
        });
      });
    }

    input.onchange = async () => {
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      let incoming;
      try {
        if (file.size > 65536) throw new Error('File too large');
        incoming = parse(await file.text());
      } catch {
        message.textContent = 'Choose a valid YOG math progress JSON file. Your progress is unchanged.';
        return;
      }
      if (!dialog.open || !dialog.contains(input)) return;
      for (const lab of labs) {
        const target = state.labs[lab], source = incoming.labs[lab];
        target.done = [...new Set([...target.done, ...source.done])];
        target.last = source.last ?? target.last;
      }
      save();
      render('Progress imported. Choose a demo above to continue.');
      onChange?.();
    };

    refresh = render;
    actions();
    render();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  return {
    completed: (lab, id) => ids.has(lab) && state.labs[lab].done.includes(id),
    count: lab => ids.has(lab) ? state.labs[lab].done.length : 0,
    last: lab => ids.has(lab) ? state.labs[lab].last ?? undefined : undefined,
    visit: (lab, id) => mark(lab, id, false),
    complete: (lab, id) => mark(lab, id, true),
    get total() { return labs.reduce((sum, lab) => sum + state.labs[lab].done.length, 0); },
    get size() { return size; },
    get temporary() { return temporary; },
    open
  };
};
