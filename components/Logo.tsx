// The site's logo: the letter A from the original site's heading
// (Centra No.2 Bold), the same shape as the browser tab icon.
const A_PATH = 'M290 700 8 0H162L221 151H488L547 0H704L423 700ZM354 509 443 280H267Z';

export default function LogoMark({ size = 36, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <path d={A_PATH} transform="translate(3.52 60.00) scale(0.08000 -0.08000)" fill="currentColor" />
    </svg>
  );
}
