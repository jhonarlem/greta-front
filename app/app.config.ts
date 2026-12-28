export default defineAppConfig({
  ui: {
    colors: {
      primary: 'blue',
      neutral: 'neutral'
    },
    button: {
      defaultVariants: {
        size: 'md'
      }
    },
    input: {
      defaultVariants: {
        size: 'md'
      }
    },
    select: {
      defaultVariants: {
        size: 'md'
      }
    },
    card: {
      slots: {
        root: 'rounded-xl overflow-hidden',
        header: 'p-4 sm:px-6',
        description: 'mt-1 text-toned text-sm',
        body: 'p-4 sm:p-6',
        footer: 'p-4 sm:px-6'
      }
    },
    modal: {
      slots: {
        content: 'rounded-xl bg-default divide-y divide-default flex flex-col focus:outline-none',
        header: 'flex items-center gap-1.5 p-4 sm:px-6 min-h-(--ui-header-height)',
        description: 'mt-1 text-toned text-sm',
        body: 'flex-1 p-4 sm:p-6',
        footer: 'flex flex-wrap items-center justify-end gap-2 p-4 sm:px-6'
      }
    },
    table: {
      slots: {
        th: 'px-4 py-3.5 text-sm text-highlighted text-start font-semibold [&:has([role=checkbox])]:pe-0',
        td: 'p-4 text-sm text-toned whitespace-nowrap [&:has([role=checkbox])]:pe-0',
        separator: 'absolute z-1 start-0 w-full h-px bg-(--ui-border)'
      }
    }
  }
})
