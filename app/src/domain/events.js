/** A trace frame is separate from the journal: no recursive snapshots in state. */
export function emit(state, events, type, message, details = {}) {
  const event = {
    id: ++state.sequence,
    type,
    message,
    ...structuredClone(details),
  };
  state.log.unshift(event);
  state.log.length = Math.min(state.log.length, 60);
  events.push({ ...event, snapshot: structuredClone(state) });
}
