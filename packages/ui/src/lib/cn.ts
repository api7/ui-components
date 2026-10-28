import { type CnFunction, cn as merge } from 'cn';

/** Merges class names; a later utility replaces an earlier one that sets the same property. */
export const cn: CnFunction = merge;
