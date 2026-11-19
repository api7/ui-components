export type Locale = 'en-US' | 'zh-CN';

export interface Messages {
  /** Cascader text. Omitted keys inherit the locale defaults. */
  readonly cascader?: {
    /** Placeholder when no path is selected. */
    readonly placeholder: string;
    /** Accessible name of the clear selection button. */
    readonly clear: string;
    /** Explains that search includes only supplied and already loaded options. An empty string omits the hint row. */
    readonly searchHint: string;
    /** Accessible name of the search results listbox. */
    readonly results: string;
    /** Accessible description of an option that opens another level. */
    readonly branch: string;
    /** Empty state for a level or search with no options. */
    readonly empty: string;
    /** Status while root options or a branch's children are loading. */
    readonly loading: string;
    /** Generic status when loading a branch's children fails. */
    readonly error: string;
    /** Label of the button that retries a failed branch request. */
    readonly retry: string;
    /** Names a listbox using its one-based level and the parent label, or the root placeholder. */
    readonly level: (args: { level: number; label: string }) => string;
  };
  readonly code: { readonly copy: string; readonly copied: string; readonly copyError: string };
  readonly breadcrumb?: { readonly label: string };
  readonly button: { readonly loading: string };
  /** Accessible name of a Spinner, announced as a status. */
  readonly spinner: { readonly label: string };
  readonly steps: {
    readonly label: string;
    readonly wait: string;
    readonly process: string;
    readonly finish: string;
    readonly error: string;
  };
  readonly numberField: { readonly increment: string; readonly decrement: string };
  readonly dialog: { readonly close: string };
  readonly drawer: { readonly close: string };
  readonly toast: {
    readonly close: string;
    /** Accessible name of the notification region. Falls back to the locale default when omitted. */
    readonly notifications?: string;
  };
  readonly combobox: {
    readonly empty: string;
    readonly clear: string;
    readonly toggle: string;
    readonly remove: string;
    readonly loading?: string;
    readonly error?: string;
    readonly retry?: string;
    readonly loadMore?: string;
  };
  readonly select: { readonly clear: string };
  readonly fileUpload?: {
    readonly selectFile: string;
    readonly selectFiles: string;
    readonly selectedFiles: string;
    readonly progress: string;
    readonly remove: (args: { name: string }) => string;
    readonly invalidType: (args: { name: string; accept: string }) => string;
    readonly tooLarge: (args: { name: string; maxSize: number }) => string;
    readonly tooSmall: (args: { name: string; minSize: number }) => string;
    readonly tooMany: (args: { maxFiles: number }) => string;
  };
  readonly form: { readonly optional: string; readonly moreInfo: string };
  readonly dataTable: {
    /** Visually hidden header for the leading expansion column. */
    readonly rowDetails: string;
    /** Accessible name of a collapsed row's expansion button. */
    readonly expandRow: string;
    /** Accessible name of an expanded row's collapse button. */
    readonly collapseRow: string;
    readonly empty: string;
    /** Accessible name of the filter button in a column header, with the name of the column. */
    readonly filter: (args: { label: string }) => string;
    /** The same when values are chosen. */
    readonly filterActive: (args: { label: string; count: number }) => string;
    readonly resetFilter: string;
  };
  readonly pagination: {
    /** Accessible name of the pagination navigation region. */
    readonly label: string;
    readonly results: string;
    readonly range: (args: { from: string; to: string; total: string }) => string;
    readonly pageSize: (args: { size: string }) => string;
    readonly pageSizeLabel: string;
    readonly previous: string;
    readonly next: string;
    readonly page: (args: { page: string }) => string;
  };
  readonly datePicker: {
    readonly placeholder: string;
    readonly rangePlaceholder: string;
    /** Accessible name of the time input shown when DatePicker's `showTime` is set. */
    readonly time: string;
    /** Accessible name of DateRangePicker's start time input. */
    readonly startTime: string;
    /** Accessible name of DateRangePicker's end time input. */
    readonly endTime: string;
    /** Accessible name of DateRangePicker's preset button group. */
    readonly presetsLabel: string;
  };
  readonly relativeDateRangePicker: {
    readonly absolute: string;
    readonly from: string;
    readonly to: string;
    readonly apply: string;
    readonly search: string;
    readonly presets: string;
    readonly none: string;
    /** Label of the line that names the zone the fields are read and shown in. */
    readonly browserTime: string;
    readonly calendar: string;
    readonly closeCalendar: string;
    /** Accessible name of the button that opens the calendar for one end, with the label of that end. */
    readonly openCalendarFor: (args: { label: string }) => string;
    /** The same for the button that closes it while it is open. */
    readonly closeCalendarFor: (args: { label: string }) => string;
    /** Said under the fields for an end that cannot be read. */
    readonly understood: string;
    /** The reason of an end that cannot be read, with the label of the end in front. */
    readonly endError: (args: { label: string; reason: string }) => string;
    readonly future: string;
    readonly endBeforeStart: string;
    readonly tooLong: (args: { days: string }) => string;
    /** The words for a range that ends now, such as "Last 5 minutes". */
    readonly last: (args: { count: string; unit: 'm' | 'h' | 'd' | 'w' }) => string;
  };
}

export type ResolvedMessages = { [K in keyof Messages]-?: Required<NonNullable<Messages[K]>> };

export type MessagesOverride = { [K in keyof ResolvedMessages]?: Partial<ResolvedMessages[K]> };

// Freezes both the top-level dictionary and its nested sections so consumers
// cannot mutate the shared en-US/zh-CN objects at runtime.
function deepFreeze<T extends object>(value: T): Readonly<T> {
  for (const nested of Object.values(value)) {
    if (nested && typeof nested === 'object') Object.freeze(nested);
  }
  return Object.freeze(value);
}

export const enUS: ResolvedMessages = deepFreeze({
  cascader: {
    placeholder: 'Choose an option',
    clear: 'Clear selection',
    searchHint: 'Search includes loaded options only.',
    results: 'Search results',
    branch: 'Has child options',
    empty: 'No options',
    loading: 'Loading options',
    error: 'Could not load options.',
    retry: 'Retry',
    level: ({ level, label }) => `${label}, level ${level}`,
  },
  code: { copy: 'Copy code', copied: 'Copied', copyError: 'Copy failed. Try again.' },
  breadcrumb: { label: 'Breadcrumb' },
  button: { loading: 'Loading' },
  spinner: { label: 'Loading' },
  steps: { label: 'Steps', wait: 'Not started', process: 'In progress', finish: 'Completed', error: 'Error' },
  numberField: { increment: 'Increase', decrement: 'Decrease' },
  dialog: { close: 'Close' },
  drawer: { close: 'Close' },
  toast: { close: 'Close', notifications: 'Notifications' },
  combobox: {
    empty: 'No results',
    clear: 'Clear',
    toggle: 'Show options',
    remove: 'Remove',
    loading: 'Loading options',
    error: 'Could not load options.',
    retry: 'Retry',
    loadMore: 'Load more',
  },
  select: { clear: 'Clear' },
  fileUpload: {
    selectFile: 'Select file',
    selectFiles: 'Select files',
    selectedFiles: 'Selected files',
    progress: 'File upload progress',
    remove: ({ name }) => `Remove ${name}`,
    invalidType: ({ name, accept }) => `${name}: select a file matching ${accept}.`,
    tooLarge: ({ name, maxSize }) =>
      `${name}: the file must be ${maxSize} ${maxSize === 1 ? 'byte' : 'bytes'} or smaller.`,
    tooSmall: ({ name, minSize }) =>
      `${name}: the file must be at least ${minSize} ${minSize === 1 ? 'byte' : 'bytes'}.`,
    tooMany: ({ maxFiles }) => `Select no more than ${maxFiles} files.`,
  },
  form: { optional: 'Optional', moreInfo: 'More information' },
  dataTable: {
    rowDetails: 'Row details',
    expandRow: 'Expand row',
    collapseRow: 'Collapse row',
    empty: 'No Data',
    filter: ({ label }) => `Filter ${label}`,
    filterActive: ({ label, count }) => `Filter ${label}, ${count} selected`,
    resetFilter: 'Reset',
  },
  pagination: {
    label: 'Pagination',
    results: 'Results:',
    range: ({ from, to, total }) => `${from}-${to} of ${total}`,
    pageSize: ({ size }) => `${size} / page`,
    pageSizeLabel: 'Rows per page',
    previous: 'Previous page',
    next: 'Next page',
    page: ({ page }) => `Page ${page}`,
  },
  datePicker: {
    placeholder: 'Pick a date',
    rangePlaceholder: 'Pick a date range',
    time: 'Time',
    startTime: 'Start time',
    endTime: 'End time',
    presetsLabel: 'Quick ranges',
  },
  relativeDateRangePicker: {
    absolute: 'Absolute time range',
    from: 'From',
    to: 'To',
    apply: 'Apply',
    search: 'Search quick ranges',
    presets: 'Quick ranges',
    none: 'No quick range matches',
    browserTime: 'Browser time',
    calendar: 'Select time range',
    closeCalendar: 'Close the calendar',
    openCalendarFor: ({ label }) => `Open the calendar, ${label}`,
    closeCalendarFor: ({ label }) => `Close the calendar, ${label}`,
    understood: 'Write a time as now, now-5m (the units are m, h, d and w), or as a date such as 2026-10-01 08:30.',
    endError: ({ label, reason }) => `${label}: ${reason}`,
    future: 'The range cannot end in the future.',
    endBeforeStart: 'The range must end after it begins.',
    tooLong: ({ days }) => `The range cannot be longer than ${days} days.`,
    last: ({ count, unit }) => {
      const name = { m: 'minute', h: 'hour', d: 'day', w: 'week' }[unit];
      return `Last ${count} ${name}${count === '1' ? '' : 's'}`;
    },
  },
});

export const zhCN: ResolvedMessages = deepFreeze({
  cascader: {
    placeholder: '请选择',
    clear: '清除选择',
    searchHint: '仅搜索已加载的选项。',
    results: '搜索结果',
    branch: '有子选项',
    empty: '暂无选项',
    loading: '正在加载选项',
    error: '无法加载选项。',
    retry: '重试',
    level: ({ level, label }) => `${label}，第 ${level} 级`,
  },
  code: { copy: '复制代码', copied: '已复制', copyError: '复制失败，请重试。' },
  breadcrumb: { label: '面包屑导航' },
  button: { loading: '加载中' },
  spinner: { label: '加载中' },
  steps: { label: '步骤', wait: '未开始', process: '进行中', finish: '已完成', error: '错误' },
  numberField: { increment: '增加', decrement: '减少' },
  dialog: { close: '关闭' },
  drawer: { close: '关闭' },
  toast: { close: '关闭', notifications: '通知' },
  combobox: {
    empty: '无匹配结果',
    clear: '清除',
    toggle: '显示选项',
    remove: '移除',
    loading: '正在加载选项',
    error: '无法加载选项。',
    retry: '重试',
    loadMore: '加载更多',
  },
  select: { clear: '清除' },
  fileUpload: {
    selectFile: '选择文件',
    selectFiles: '选择多个文件',
    selectedFiles: '已选文件',
    progress: '文件上传进度',
    remove: ({ name }) => `移除 ${name}`,
    invalidType: ({ name, accept }) => `${name}：请选择符合 ${accept} 的文件。`,
    tooLarge: ({ name, maxSize }) => `${name}：文件不能超过 ${maxSize} 字节。`,
    tooSmall: ({ name, minSize }) => `${name}：文件不能小于 ${minSize} 字节。`,
    tooMany: ({ maxFiles }) => `最多选择 ${maxFiles} 个文件。`,
  },
  form: { optional: '可选', moreInfo: '更多信息' },
  dataTable: {
    rowDetails: '行详情',
    expandRow: '展开行',
    collapseRow: '收起行',
    empty: '暂无数据',
    filter: ({ label }) => `筛选${label}`,
    filterActive: ({ label, count }) => `筛选${label}，已选 ${count} 项`,
    resetFilter: '重置',
  },
  pagination: {
    label: '分页',
    results: '结果：',
    range: ({ from, to, total }) => `${from}-${to}，共 ${total} 条`,
    pageSize: ({ size }) => `${size} 条/页`,
    pageSizeLabel: '每页条数',
    previous: '上一页',
    next: '下一页',
    page: ({ page }) => `第 ${page} 页`,
  },
  datePicker: {
    placeholder: '选择日期',
    rangePlaceholder: '选择日期范围',
    time: '时间',
    startTime: '开始时间',
    endTime: '结束时间',
    presetsLabel: '快捷区间',
  },
  relativeDateRangePicker: {
    absolute: '绝对时间范围',
    from: '开始',
    to: '结束',
    apply: '应用',
    search: '搜索快捷范围',
    presets: '快捷范围',
    none: '没有匹配的快捷范围',
    browserTime: '浏览器时区',
    calendar: '选择时间范围',
    closeCalendar: '关闭日历',
    openCalendarFor: ({ label }) => `打开日历，${label}`,
    closeCalendarFor: ({ label }) => `关闭日历，${label}`,
    understood: '时间可写作 now、now-5m（单位为 m、h、d、w），或日期，如 2026-10-01 08:30。',
    endError: ({ label, reason }) => `${label}：${reason}`,
    future: '时间范围不能结束于未来。',
    endBeforeStart: '结束时间必须晚于开始时间。',
    tooLong: ({ days }) => `时间范围不能超过 ${days} 天。`,
    last: ({ count, unit }) => `最近 ${count} ${{ m: '分钟', h: '小时', d: '天', w: '周' }[unit]}`,
  },
});

const dictionaries: Record<Locale, ResolvedMessages> = { 'en-US': enUS, 'zh-CN': zhCN };

// A plain object spread would overwrite a key with `undefined` for an override leaf like
// `{ loading: undefined }`, dropping the dictionary value instead of leaving it untouched.
function mergeSection<T extends object>(base: T, override?: Partial<T>): T {
  if (!override) return base;
  const merged = { ...base };
  for (const [key, value] of Object.entries(override)) {
    if (value !== undefined) (merged as Record<string, unknown>)[key] = value;
  }
  return merged;
}

export function resolveMessages(locale: Locale, override?: MessagesOverride): ResolvedMessages {
  const base = dictionaries[locale];
  if (!override) return base;
  const keys = Object.keys(base) as (keyof ResolvedMessages)[];
  return Object.fromEntries(
    keys.map((key) => [key, mergeSection(base[key], override[key])])
  ) as unknown as ResolvedMessages;
}
