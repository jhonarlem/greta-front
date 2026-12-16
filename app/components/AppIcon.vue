<template>
  <span
    class="relative inline-flex shrink-0 items-center justify-center overflow-hidden text-white shadow-sm"
    :style="{
      borderRadius: 'var(--ui-radius)',
      background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 52%, #1d4ed8 100%)'
    }"
    aria-hidden="true"
  >
    <span class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.32),transparent_58%)]" />
    <svg
      viewBox="0 0 64 64"
      class="relative size-full"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
    >
      <g fill="#FFFFFF">
        <ellipse
          cx="16.5"
          cy="29.5"
          rx="4.4"
          ry="6.1"
          transform="rotate(-24 16.5 29.5)"
        />
        <ellipse
          cx="26"
          cy="21.5"
          rx="4.5"
          ry="6.3"
          transform="rotate(-9 26 21.5)"
        />
        <ellipse
          cx="38"
          cy="21.5"
          rx="4.5"
          ry="6.3"
          transform="rotate(9 38 21.5)"
        />
        <ellipse
          cx="47.5"
          cy="29.5"
          rx="4.4"
          ry="6.1"
          transform="rotate(24 47.5 29.5)"
        />
        <path d="M32 34.2c-5.4 0-10.7 5.1-12.4 10.5-1.3 4.3 1.5 8.2 5.7 8.2 2.2 0 4.4-1.1 6.7-1.1s4.5 1.1 6.7 1.1c4.2 0 7-3.9 5.7-8.2-1.7-5.4-7-10.5-12.4-10.5Z" />
      </g>
    </svg>
  </span>
</template>
