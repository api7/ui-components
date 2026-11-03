import { getPageItems, type PaginationByPositionProps, type PaginationProps } from './pagination';
import { describe, expect, it } from 'vitest';

describe('getPageItems', () => {
  it('lists every page when pageCount is small', () => {
    expect(getPageItems(0, 1)).toEqual([0]);
    expect(getPageItems(0, 5)).toEqual([0, 1, 2, 3, 4]);
  });

  it('collapses distant pages behind a single ellipsis at each edge', () => {
    expect(getPageItems(0, 20)).toEqual([0, 1, 2, 'ellipsis', 19]);
    expect(getPageItems(19, 20)).toEqual([0, 'ellipsis', 17, 18, 19]);
  });

  it('shows a page directly instead of an ellipsis when only one page is skipped', () => {
    expect(getPageItems(2, 20)).toEqual([0, 1, 2, 3, 'ellipsis', 19]);
    expect(getPageItems(3, 20)).toEqual([0, 1, 2, 3, 4, 'ellipsis', 19]);
  });

  it('uses an ellipsis on both sides when the window sits in the middle', () => {
    expect(getPageItems(10, 20)).toEqual([0, 'ellipsis', 9, 10, 11, 'ellipsis', 19]);
  });

  it('returns ascending pages without duplicates', () => {
    for (let pageIndex = 0; pageIndex < 20; pageIndex++) {
      const items = getPageItems(pageIndex, 20);
      const pages = items.filter((item): item is number => item !== 'ellipsis');
      expect(pages).toEqual([...pages].sort((a, b) => a - b));
      expect(new Set(pages).size).toBe(pages.length);
    }
  });
});

// The props of the form with a total stay an interface, so a consumer can extend them, which cannot be done with a union. A union of the
// two forms is what the component takes.
describe('PaginationProps', () => {
  it('can be extended, and the form read by position is a type of its own', () => {
    interface ExtendedPaginationProps extends PaginationProps {
      extra?: string;
    }
    const withTotal: ExtendedPaginationProps = {
      pageIndex: 0,
      pageSize: 10,
      rowCount: 1,
      onPageIndexChange: () => {},
      onPageSizeChange: () => {},
    };
    const byPosition: PaginationByPositionProps = {
      pageIndex: 0,
      pageSize: 10,
      hasNextPage: true,
      onPageIndexChange: () => {},
      onPageSizeChange: () => {},
    };
    expect(withTotal.rowCount).toBe(1);
    expect(byPosition.hasNextPage).toBe(true);
  });
});
