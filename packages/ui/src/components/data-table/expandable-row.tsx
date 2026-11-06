'use client';

import { TableCell, TableRow } from '@/components/table/table';
import { useMessages } from '@/config/config-provider';
import { cn } from '@/lib/cn';
import type { CSSProperties, ReactNode } from 'react';
import { useId, useState } from 'react';

interface ExpandableRowProps {
  children: ReactNode;
  canExpand: boolean;
  expanded: boolean;
  onToggle: () => void;
  renderDetails: () => ReactNode;
  colSpan: number;
  detailsWidth?: number;
  controlClassName?: string;
  controlStyle?: CSSProperties;
}

export function ExpandableRow({
  children,
  canExpand,
  expanded,
  onToggle,
  renderDetails,
  colSpan,
  detailsWidth,
  controlClassName,
  controlStyle,
}: ExpandableRowProps) {
  const messages = useMessages();
  const detailsId = useId();
  const [visited, setVisited] = useState(expanded);
  // Preserve detail state while the parent row remains mounted and eligible to expand.
  if (expanded && !visited) setVisited(true);
  const hasDetails = canExpand && (expanded || visited);

  return (
    <>
      <TableRow>
        <TableCell className={cn('px-2 text-center', controlClassName)} style={controlStyle}>
          {canExpand && (
            <button
              type="button"
              aria-label={expanded ? messages.dataTable.collapseRow : messages.dataTable.expandRow}
              aria-expanded={expanded}
              aria-controls={hasDetails ? detailsId : undefined}
              onClick={onToggle}
              className={cn(
                'relative inline-flex size-4 cursor-pointer align-sub rounded-sm border border-border bg-background text-foreground outline-none hover:border-primary-text hover:text-primary-text focus-visible:ring-2 focus-visible:ring-ring/40',
                "before:absolute before:inset-x-[3px] before:top-1/2 before:h-px before:-translate-y-1/2 before:bg-current before:content-['']",
                "after:absolute after:inset-y-[3px] after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-current after:transition-transform after:duration-300 after:content-[''] motion-reduce:after:transition-none",
                expanded && 'after:rotate-90'
              )}
            />
          )}
        </TableCell>
        {children}
      </TableRow>
      {hasDetails && (
        <TableRow id={detailsId} hidden={!expanded} data-expanded-row="">
          {/* Details use a 2% foreground tint and 22px line height at the default 14px font size. */}
          <TableCell colSpan={colSpan} className="bg-foreground/[0.02] p-4 leading-[1.5714285714]">
            {detailsWidth === undefined ? (
              renderDetails()
            ) : (
              // The wrapper cancels and reapplies this cell's explicit p-4 padding.
              <div className="sticky start-0 -m-4 overflow-hidden p-4" style={{ width: detailsWidth || undefined }}>
                {renderDetails()}
              </div>
            )}
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
