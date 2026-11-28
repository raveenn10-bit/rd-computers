/** Twinkling string of Christmas bulbs that hangs under the header. Pure CSS. */
const COLORS = ['#D71920', '#FFB800', '#22C55E', '#3B82F6', '#F472B6'];

export function ChristmasLights() {
  return (
    <div className="xmas-lights pointer-events-none absolute left-0 right-0 -bottom-[18px] h-[22px] overflow-hidden" aria-hidden>
      <svg className="absolute inset-x-0 top-0 w-full h-3" preserveAspectRatio="none" viewBox="0 0 100 10">
        <path d="M0 1 Q 2.5 7 5 1 T 10 1 T 15 1 T 20 1 T 25 1 T 30 1 T 35 1 T 40 1 T 45 1 T 50 1 T 55 1 T 60 1 T 65 1 T 70 1 T 75 1 T 80 1 T 85 1 T 90 1 T 95 1 T 100 1" stroke="#2b2d33" strokeWidth="0.35" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      <ul className="absolute inset-x-0 top-0 flex justify-between px-[1.25%]">
        {Array.from({ length: 40 }).map((_, i) => (
          <li
            key={i}
            className={`xmas-bulb ${i % 2 ? 'mt-[7px]' : 'mt-[5px]'} ${i >= 20 ? 'hidden md:block' : ''}`}
            style={{
              ['--bulb' as string]: COLORS[i % COLORS.length],
              animationDelay: `${(i % 5) * 0.35}s`,
            }}
          />
        ))}
      </ul>
    </div>
  );
}
