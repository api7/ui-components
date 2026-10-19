import type { CnFunction } from 'cn';
import { createCn } from 'cn/config';

/** Merges class names; conflict resolution only applies to utilities with the library's `asu` prefix. */
export const cn: CnFunction = createCn({ prefix: 'asu' });
