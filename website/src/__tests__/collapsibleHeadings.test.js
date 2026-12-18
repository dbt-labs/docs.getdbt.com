import { computeHidden } from '../clientModules/collapsibleHeadings/sections';

const h = (level, collapsed = false) => ({ level, collapsed });
const p = { level: null, collapsed: false };

describe('computeHidden', () => {
  it('hides nothing when nothing is collapsed', () => {
    expect(computeHidden([h(2), p, h(3), p])).toEqual([false, false, false, false]);
  });

  it('collapsing an H2 hides everything until the next H2, including H3s', () => {
    expect(computeHidden([h(2, true), p, h(3), p, h(2), p])).toEqual([
      false, true, true, true, false, false,
    ]);
  });

  it('collapsing an H3 stops at the next H3 or H2', () => {
    expect(computeHidden([h(3, true), p, h(4), h(3), p, h(2)])).toEqual([
      false, true, true, false, false, false,
    ]);
  });

  it('keeps an inner collapsed heading collapsed after the outer one expands', () => {
    expect(computeHidden([h(2), h(3, true), p, h(3), p])).toEqual([
      false, false, true, false, false,
    ]);
  });

  it('handles the outer heading collapsed with an inner one also collapsed', () => {
    expect(computeHidden([h(2, true), h(3, true), p, h(2), p])).toEqual([
      false, true, true, false, false,
    ]);
  });
});
