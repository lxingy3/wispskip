const shapes={
  play:'<path d="M4 3.4a2 2 0 0 1 3-1.7l15 8.6a2 2 0 0 1 0 3.4L7 22.3a2 2 0 0 1-3-1.7z"/>',
  pause:'<rect x="5" y="3" width="5" height="18" rx="1.6"/><rect x="14" y="3" width="5" height="18" rx="1.6"/>',
  gear:'<path fill-rule="evenodd" d="M9 1h6l.7 2.8 2.2 1.3 2.8-.8 2.8 5-2 2V13l2 2-2.8 5-2.8-.9-2.2 1.2L15 23H9l-.7-2.7-2.2-1.2-2.8.9-2.8-5 2-2v-1.7l-2-2 2.8-5 2.8.8 2.2-1.3z M16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0"/>',
  undo:'<path d="M2 4q0-2 1.7-.8l2.6 2.5C15 1 23 7 22 14 21 21 12 23 7 19q-1.5-2 1-1.6C20 20 21 6 9 9l2 2.3q1.3 1.7-.9 1.6l-7.2-.4q-1-.2-1-1.3z"/>',
  restart:'<path d="M21 3v7h-7l2.5-2.6A6.7 6.7 0 1 0 18.6 14h3.6A10.3 10.3 0 1 1 19 4.9z"/>',
  lotus:'<path d="M12 3q-6 6 0 13 6-7 0-13M3 6q-.5 8 7.3 10Q7.5 12 8 8 6 6 3 6M21 6q.5 8-7.3 10Q16.5 12 16 8q2-2 5-2M0 14q3 7 12 5-5-1-9-5zM24 14q-3 7-12 5 5-1 9-5z"/>',
  calendar:'<path fill-rule="evenodd" d="M5 4h.5V2a1.4 1.4 0 0 1 2.8 0v2h7.4V2a1.4 1.4 0 0 1 2.8 0v2h.5q4 0 4 4v10q0 4-4 4H5q-4 0-4-4V8q0-4 4-4M4 9h16v9q0 1-1 1H5q-1 0-1-1z"/><circle cx="8" cy="12" r="1.35"/><circle cx="12" cy="12" r="1.35"/><circle cx="16" cy="12" r="1.35"/><circle cx="8" cy="16" r="1.35"/><circle cx="12" cy="16" r="1.35"/>',
  star:'<path d="M10.5 2q1.5-2.8 3 0l2.3 5.4 6 .6q2.3.6.5 2.6l-4.6 4.1 1.3 6q.4 2.5-2.1 1.1L12 18.6l-5 3.2q-2.5 1.3-2.1-1.1l1.3-6-4.5-4.1Q0 8.6 2 8l6.1-.6z"/>',
  bloom:'<path d="M12 1Q6 5 9 9 3 6 1 10q0 5 7 5-4 4-2 7 4 1 6-4 2 5 6 4 2-3-2-7 7 0 7-5-2-4-8-1 3-4-3-8Z"/><circle cx="12" cy="12.4" r="2.7" fill="#9e6514" stroke="none"/>',
};
const speaker='<path d="M1 10q0-2 2-2h3l5-4q2-1 2 1v14q0 2-2 1l-5-4H3q-2 0-2-2z"/>';
shapes.audio=speaker+'<path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none" d="M16 8q4 4 0 8M19 4q7 8 0 16"/>';
shapes.mute=speaker+'<path stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M16 9l6 6m0-6-6 6"/>';
export function icon(name,cls=''){
  return '<svg aria-hidden="true" class="symbol '+cls+'" viewBox="0 0 24 24">'+shapes[name]+'</svg>';
}
