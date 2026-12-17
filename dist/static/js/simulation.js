/* Motor determinista, sin DOM, red ni almacenamiento. Un controlador por pestaña. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.VitalSimulation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const clone = value => structuredClone(value);
  const ordered = records => [...records].sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || a.id.localeCompare(b.id));
  const categories = data => [...Object.keys(data.metrics), 'controls'];
  function createState(data) {
    const records = ordered(clone(data.initialRecords));
    return {
      people: clone(data.people), links: clone(data.links), device: clone(data.device),
      records, latest: Object.fromEntries(Object.keys(data.metrics).map(key => [key, records.filter(r => r.indicator === key).at(-1) || null])),
      sharing: clone(data.permissions), interactions: [], reviews: [], sequence: 0,
      clock: { now: data.simulation.start, index: 0, cycle: 0, playing: false, finished: false },
      mode: 'personal', period: 'week', metric: 'pulse', family: 'ana',
      familyMetric: 'pressure', professionalMetric: 'pressure', professionalSelected: false,
      wellbeing: null, preferences: {}, tour: null, step: 0,
      editor: { recipient: 'elena', draft: null, pendingRecipient: null }, pendingMessage: null
    };
  }
  function visibleRecords(state, who, indicator) {
    return state.records.filter(record => record.personId === 'ana' &&
      (!indicator || record.indicator === indicator) && (!who || state.sharing[who]?.[record.indicator] === true));
  }
  function series(state, indicator, period = 'week', who = null) {
    const days = { week: 7, month: 30, quarter: 90 }[period] || 7;
    const end = Date.parse(state.clock.now), start = end - days * 86400000;
    return visibleRecords(state, who, indicator).filter(r => Date.parse(r.at) >= start && Date.parse(r.at) <= end);
  }
  function reviewStatus(state, who = 'isabel') {
    const records = visibleRecords(state, who);
    const covered = new Set(state.reviews.filter(r => r.professionalId === who).flatMap(r => r.recordIds));
    const pending = records.filter(r => !covered.has(r.id));
    return { code: !records.length ? 'empty' : pending.length ? 'pending' : 'reviewed',
      total: records.length, pending: pending.length,
      last: [...state.reviews].reverse().find(r => r.professionalId === who) || null };
  }
  function createController(data, options = {}) {
    let state = createState(data), timer = null;
    const schedule = options.setTimeout || globalThis.setTimeout.bind(globalThis);
    const cancel = options.clearTimeout || globalThis.clearTimeout.bind(globalThis);
    const listeners = new Set();
    const automatic = options.autoStart ?? data.simulation.autoplay ?? false;
    const repeat = options.repeat ?? data.simulation.repeat ?? false;
    const notify = reason => listeners.forEach(listener => listener(state, reason));
    const clear = () => { if (timer !== null) cancel(timer); timer = null; };
    const next = () => {
      if (repeat && state.clock.index >= data.simulation.events.length && data.simulation.events.length) {
        state.clock.cycle += 1; state.clock.index = 0;
      }
      const event = data.simulation.events[state.clock.index];
      if (!event) { state.clock.playing = false; state.clock.finished = true; return false; }
      const ids = new Set(state.records.map(r => r.id));
      const offset = state.clock.cycle * 86400000;
      const at = value => offset ? new Date(Date.parse(value) + offset).toISOString() : value;
      for (const original of event.records) {
        const record = { ...clone(original), id: state.clock.cycle ? `${original.id}-day-${state.clock.cycle + 1}` : original.id, at: at(original.at) };
        if (!ids.has(record.id)) { state.records.push(clone(record)); ids.add(record.id); }
      }
      state.records = ordered(state.records);
      for (const key of Object.keys(data.metrics)) state.latest[key] = state.records.filter(r => r.indicator === key).at(-1) || null;
      state.clock.now = at(event.at);
      state.clock.index += 1;
      state.clock.finished = !repeat && state.clock.index >= data.simulation.events.length;
      if (state.clock.finished) state.clock.playing = false;
      return true;
    };
    const arm = () => {
      if (!state.clock.playing || state.clock.finished || timer !== null) return;
      timer = schedule(() => { timer = null; next(); notify('event'); arm(); }, data.simulation.intervalMs);
    };
    function appendInteraction(type, from, content, extra = {}) {
      const interaction = { id: `interaction-${++state.sequence}`, sequence: state.sequence,
        type, from, to: 'ana', at: state.clock.now, content, ...extra };
      state.interactions.push(interaction);
      return interaction;
    }
    const controller = {
      get state() { return state; },
      subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
      play() {
        if (state.clock.playing || state.clock.finished) return false;
        state.clock.playing = true; arm(); notify('play'); return true;
      },
      pause() { clear(); state.clock.playing = false; notify('pause'); },
      advance() { clear(); const changed = next(); arm(); notify('event'); return changed; },
      reset() { clear(); state = createState(data); if (automatic) controller.play(); notify('reset'); },
      dispose() { clear(); state.clock.playing = false; listeners.clear(); },
      setPermissions(who, selection) {
        if (!state.links.some(link => link.owner === 'ana' && link.recipient === who)) return false;
        state.sharing[who] = Object.fromEntries(categories(data).map(key => [key, selection[key] === true]));
        notify('permissions'); return true;
      },
      sendMessage(messageId) {
        const message = data.messages.find(item => item.id === messageId);
        if (!message || state.interactions.some(item => item.type === 'message' && item.messageId === messageId && item.at === state.clock.now)) return false;
        appendInteraction('message', 'elena', message.content, { messageId });
        notify('message'); return true;
      },
      review() {
        if (reviewStatus(state).code !== 'pending') return false;
        const review = { id: `review-${state.reviews.length + 1}`, professionalId: 'isabel', personId: 'ana',
          at: state.clock.now, recordIds: visibleRecords(state, 'isabel').map(r => r.id), note: data.reviewNote };
        state.reviews.push(review);
        appendInteraction('review', 'isabel', data.reviewNote, { reviewId: review.id });
        notify('review'); return true;
      }
    };
    if (automatic) controller.play();
    return controller;
  }
  return { createState, createController, visibleRecords, series, reviewStatus, categories };
});
