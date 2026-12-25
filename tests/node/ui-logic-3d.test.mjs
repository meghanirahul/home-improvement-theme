import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { nextMegaPanel } from '../../assets/core--ui-logic.js';

describe('nextMegaPanel', () => {
  it('open resets active to 0, zone to rail, focus null, tabbable 0', () => {
    const state = { count: 4, active: 3, zone: 'pane' };
    const result = nextMegaPanel(state, { type: 'open' });
    assert.deepEqual(result, { active: 0, zone: 'rail', focus: null, tabbable: 0 });
  });

  it('hover sets clamped active and keeps zone unchanged with focus null', () => {
    const state = { count: 4, active: 0, zone: 'pane' };
    assert.deepEqual(nextMegaPanel(state, { type: 'hover', index: 2 }), {
      active: 2,
      zone: 'pane',
      focus: null,
      tabbable: 2,
    });
  });

  it('hover clamps negative and overflowing indices', () => {
    assert.equal(nextMegaPanel({ count: 3, active: 1, zone: 'rail' }, { type: 'hover', index: -5 }).active, 0);
    assert.equal(nextMegaPanel({ count: 3, active: 1, zone: 'rail' }, { type: 'hover', index: 99 }).active, 2);
  });

  it('focus sets clamped active, forces zone to rail, focus null', () => {
    const state = { count: 4, active: 0, zone: 'pane' };
    assert.deepEqual(nextMegaPanel(state, { type: 'focus', index: 3 }), {
      active: 3,
      zone: 'rail',
      focus: null,
      tabbable: 3,
    });
  });

  it('focus clamps out-of-range indices', () => {
    assert.equal(nextMegaPanel({ count: 3, active: 2, zone: 'rail' }, { type: 'focus', index: -1 }).active, 0);
    assert.equal(nextMegaPanel({ count: 3, active: 0, zone: 'rail' }, { type: 'focus', index: 10 }).active, 2);
  });

  it('ArrowDown in rail increments active with focus rail', () => {
    assert.deepEqual(nextMegaPanel({ count: 4, active: 1, zone: 'rail' }, { type: 'key', key: 'ArrowDown' }), {
      active: 2,
      zone: 'rail',
      focus: 'rail',
      tabbable: 2,
    });
  });

  it('ArrowDown in rail clamps at count - 1 (no wrap)', () => {
    assert.deepEqual(nextMegaPanel({ count: 3, active: 2, zone: 'rail' }, { type: 'key', key: 'ArrowDown' }), {
      active: 2,
      zone: 'rail',
      focus: 'rail',
      tabbable: 2,
    });
  });

  it('ArrowUp in rail decrements active with focus rail', () => {
    assert.deepEqual(nextMegaPanel({ count: 4, active: 2, zone: 'rail' }, { type: 'key', key: 'ArrowUp' }), {
      active: 1,
      zone: 'rail',
      focus: 'rail',
      tabbable: 1,
    });
  });

  it('ArrowUp in rail clamps at 0 (no wrap)', () => {
    assert.deepEqual(nextMegaPanel({ count: 3, active: 0, zone: 'rail' }, { type: 'key', key: 'ArrowUp' }), {
      active: 0,
      zone: 'rail',
      focus: 'rail',
      tabbable: 0,
    });
  });

  it('Home in rail jumps to 0 with focus rail', () => {
    assert.deepEqual(nextMegaPanel({ count: 5, active: 4, zone: 'rail' }, { type: 'key', key: 'Home' }), {
      active: 0,
      zone: 'rail',
      focus: 'rail',
      tabbable: 0,
    });
  });

  it('End in rail jumps to count - 1 with focus rail', () => {
    assert.deepEqual(nextMegaPanel({ count: 5, active: 1, zone: 'rail' }, { type: 'key', key: 'End' }), {
      active: 4,
      zone: 'rail',
      focus: 'rail',
      tabbable: 4,
    });
  });

  it('ArrowRight in rail moves zone and focus to pane keeping active', () => {
    assert.deepEqual(nextMegaPanel({ count: 4, active: 2, zone: 'rail' }, { type: 'key', key: 'ArrowRight' }), {
      active: 2,
      zone: 'pane',
      focus: 'pane',
      tabbable: 2,
    });
  });

  it('ArrowLeft in pane moves zone and focus to rail keeping active', () => {
    assert.deepEqual(nextMegaPanel({ count: 4, active: 2, zone: 'pane' }, { type: 'key', key: 'ArrowLeft' }), {
      active: 2,
      zone: 'rail',
      focus: 'rail',
      tabbable: 2,
    });
  });

  it('other keys in pane return state unchanged with focus null', () => {
    const state = { count: 4, active: 2, zone: 'pane' };
    for (const key of ['ArrowDown', 'ArrowUp', 'ArrowRight', 'Home', 'End', 'Enter']) {
      assert.deepEqual(nextMegaPanel(state, { type: 'key', key }), {
        active: 2,
        zone: 'pane',
        focus: null,
        tabbable: 2,
      });
    }
  });

  it('unknown key in rail returns state unchanged with focus null', () => {
    assert.deepEqual(nextMegaPanel({ count: 4, active: 1, zone: 'rail' }, { type: 'key', key: 'Tab' }), {
      active: 1,
      zone: 'rail',
      focus: null,
      tabbable: 1,
    });
  });

  it('count <= 0 returns state unchanged with focus null', () => {
    assert.deepEqual(nextMegaPanel({ count: 0, active: 0, zone: 'rail' }, { type: 'open' }), {
      active: 0,
      zone: 'rail',
      focus: null,
      tabbable: 0,
    });
    assert.deepEqual(nextMegaPanel({ count: -2, active: 1, zone: 'pane' }, { type: 'key', key: 'ArrowLeft' }), {
      active: 1,
      zone: 'pane',
      focus: null,
      tabbable: 1,
    });
  });

  it('non-integer, NaN, or missing index returns state unchanged with focus null', () => {
    const state = { count: 4, active: 1, zone: 'rail' };
    for (const badIndex of [NaN, 1.5, '2', null, undefined, Infinity]) {
      assert.deepEqual(nextMegaPanel(state, { type: 'hover', index: badIndex }), {
        active: 1,
        zone: 'rail',
        focus: null,
        tabbable: 1,
      });
      assert.deepEqual(nextMegaPanel(state, { type: 'focus', index: badIndex }), {
        active: 1,
        zone: 'rail',
        focus: null,
        tabbable: 1,
      });
    }
  });

  it('unknown event type or invalid event never throws and preserves state', () => {
    const state = { count: 3, active: 1, zone: 'rail' };
    assert.deepEqual(nextMegaPanel(state, { type: 'unknown' }), {
      active: 1,
      zone: 'rail',
      focus: null,
      tabbable: 1,
    });
    assert.deepEqual(nextMegaPanel(state, null), {
      active: 1,
      zone: 'rail',
      focus: null,
      tabbable: 1,
    });
  });

  it('never mutates input state', () => {
    const state = Object.freeze({ count: 4, active: 1, zone: 'rail' });
    const event = Object.freeze({ type: 'key', key: 'ArrowDown' });
    const result = nextMegaPanel(state, event);
    assert.equal(result.active, 2);
    assert.equal(state.active, 1);
  });
});
