export default function ReadingIllustration() {
  return (
    <svg className="hero-art" viewBox="0 0 480 330" role="img" aria-label="由打开的书本、词汇卡片和几何图形组成的阅读插画">
      <circle cx="374" cy="69" r="48" fill="var(--art-orange)" />
      <path d="M49 238 274 121 440 207 215 324Z" fill="var(--art-paper)" stroke="var(--art-navy)" strokeWidth="3" />
      <g fill="none" stroke="var(--art-grid)" strokeWidth="1.5">
        <path d="m82 220 166 86M116 202l166 86M150 184l166 86M184 166l166 86M218 148l166 86M252 130l166 86" />
        <path d="m87 258 225-117M124 278l225-117M161 297l225-117M50 238l225-117" />
      </g>
      <g stroke="var(--art-navy)" strokeWidth="4" strokeLinejoin="round">
        <path d="m107 158 130-48 20 125-130 48Z" fill="var(--art-paper)" />
        <path d="m237 110 137 48-20 125-97-48Z" fill="var(--art-paper)" />
        <path d="m237 110 20 125" fill="none" />
      </g>
      <g fill="none" stroke="var(--art-coral)" strokeWidth="5" strokeLinecap="round">
        <path d="m137 169 71-26M141 191l71-26M145 213l51-19M271 157l68 24M267 180l68 24M263 203l45 16" />
      </g>
      <g stroke="var(--art-navy)" strokeWidth="3" strokeLinejoin="round">
        <path d="m69 86 35-20 34 20-35 20Z" fill="var(--art-paper)" />
        <path d="m69 86v40l34 20v-40Z" fill="var(--art-peach)" />
        <path d="m103 106 35-20v40l-35 20Z" fill="var(--art-orange)" />
        <path d="m350 54 27-15 27 15-27 16Z" fill="var(--art-paper)" />
        <path d="m350 54v31l27 16V70Z" fill="var(--art-coral)" />
        <path d="m377 70 27-16v31l-27 16Z" fill="var(--art-peach)" />
      </g>
      <g transform="translate(292 38)">
        <rect width="82" height="48" fill="var(--art-navy)" />
        <text x="41" y="33" textAnchor="middle" fill="var(--art-paper)" fontSize="25" fontWeight="700">읽기</text>
      </g>
      <g transform="translate(44 175)">
        <rect width="67" height="40" fill="var(--art-coral)" stroke="var(--art-navy)" strokeWidth="3" />
        <text x="33.5" y="28" textAnchor="middle" fill="var(--art-navy)" fontSize="22" fontWeight="700">가</text>
      </g>
      <circle cx="409" cy="260" r="24" fill="var(--art-orange)" stroke="var(--art-navy)" strokeWidth="3" />
      <path d="m402 248 18 12-18 12Z" fill="var(--art-navy)" />
    </svg>
  )
}
