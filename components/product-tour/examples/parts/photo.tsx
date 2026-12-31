/** A drawn landscape for the photo editor example. */
export function Photo({ light, warmth }: { light: number; warmth: number }) {
  return (
    <svg
      viewBox="0 0 480 240"
      role="img"
      aria-label="Hills with a lake in the evening sun"
      preserveAspectRatio="xMidYMid slice"
      style={{ filter: `brightness(${light}%) sepia(${warmth}%)` }}
      className="h-52 w-full rounded-lg"
    >
      <rect width="480" height="240" className="fill-sky-200" />
      <rect y="70" width="480" height="80" className="fill-orange-100" />
      <circle cx="342" cy="88" r="26" className="fill-amber-200" />
      <path
        d="M0 142 90 74l58 44 70-62 84 78 62-38 116 60v60H0Z"
        className="fill-indigo-300"
      />
      <path
        d="M0 168c70-34 120-30 190-8s150 12 290-22v80H0Z"
        className="fill-teal-600"
      />
      <path d="M0 186h480v54H0Z" className="fill-cyan-700" />
      <path
        d="M300 196h84m-70 12h56m-42 12h28"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-amber-100/70"
      />
      <path
        d="M0 240v-42c40-14 92-10 130 10s70 24 96 32Z"
        className="fill-emerald-900"
      />
      <path
        d="M58 206V148l-14 22h8l-14 20h12M58 148l14 22h-8l14 20H64M104 212v-44l-10 16h6l-10 14h10M104 168l10 16h-6l10 14h-10"
        className="fill-emerald-900 stroke-emerald-900"
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
