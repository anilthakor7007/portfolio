// The site's logo: the letter A from the hero heading's font (Fraunces Bold),
// in a rounded badge that follows the chosen mood colour.
const A_PATH = 'M352 581H938L940 457H347ZM489 56Q489 31 472 15Q455 0 417 0H100Q64 0 46 15Q28 30 28 56Q28 75 38 87Q47 100 70 113L97 126Q128 144 146 171Q163 198 184 265L472 1169Q488 1220 483 1244Q477 1267 441 1281Q413 1293 402 1308Q391 1323 391 1345Q391 1371 409 1385Q427 1400 465 1400H1029Q1066 1400 1084 1385Q1101 1371 1101 1345Q1101 1321 1090 1307Q1078 1292 1054 1283Q1027 1273 1023 1255Q1018 1238 1030 1199L1339 246Q1358 188 1375 161Q1393 133 1423 122Q1455 107 1466 93Q1477 79 1477 56Q1477 31 1459 15Q1441 0 1404 0H919Q881 0 864 15Q846 31 846 56Q846 77 857 90Q869 103 893 113L938 127Q963 137 961 155Q959 174 946 217L621 1252L659 1278L343 285Q329 239 329 210Q329 181 346 162Q364 143 403 125L443 111Q465 101 477 89Q489 78 489 56Z';

export default function LogoMark({ size = 36, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <rect width="64" height="64" rx="16" fill="var(--ac)" />
      <path d={A_PATH} transform="translate(12.65 50) scale(0.02571 -0.02571)" fill="var(--on-ac)" />
    </svg>
  );
}
