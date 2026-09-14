/**
 * The matix mark.
 *
 * The source art in `public/logo.svg` carries a Figma filter stack — one drop
 * shadow and five inner shadows tuned for a 136px render. Every on-screen use
 * here is 16-28px, where those filters resolve to sub-pixel blur and cost a
 * filter region per instance, so the component draws the shapes flat. The
 * filtered originals stay in `public/` for large-format use.
 *
 * Ink comes from `currentColor`, so the mark follows whatever context it sits
 * in — `--logo-ink` in the site header, `--accent-fg` on an accent chip — and
 * light/dark falls out of the same token switch the rest of the site uses.
 */

const PATHS = [
  'M63.1578 74.3571C64.6587 72.8566 67.0916 72.8564 68.5924 74.3571L75.1528 80.9176C76.5941 82.3589 77.4045 84.3138 77.4047 86.3521V108.811C77.4043 110.849 76.5939 112.804 75.1528 114.245L60.906 128.492C58.4851 130.912 54.3463 129.198 54.3455 125.775V86.3521C54.3457 84.3138 55.1561 82.3589 56.5974 80.9176L63.1578 74.3571Z',
  'M45.3981 54.3455C47.4361 54.3459 49.3915 55.1563 50.8326 56.5974L57.3931 63.1578C58.8931 64.6587 58.8934 67.0917 57.3931 68.5924L50.8326 75.1528C49.3915 76.5939 47.4361 77.4043 45.3981 77.4047H5.97541C2.55176 77.4045 0.837554 73.2653 3.25815 70.8442L17.505 56.5974C18.9463 55.1561 20.9012 54.3457 22.9395 54.3455H45.3981Z',
  'M125.775 54.3455C129.198 54.3463 130.912 58.4851 128.492 60.906L114.245 75.1528C112.804 76.5939 110.849 77.4043 108.811 77.4047H86.3521C84.3138 77.4045 82.3589 76.5941 80.9176 75.1528L74.3571 68.5924C72.8564 67.0916 72.8566 64.6587 74.3571 63.1578L80.9176 56.5974C82.3589 55.1561 84.3138 54.3457 86.3521 54.3455H125.775Z',
  'M70.8442 3.25815C73.2653 0.837554 77.4045 2.55176 77.4047 5.97541V45.3981C77.4043 47.4361 76.5939 49.3915 75.1528 50.8326L68.5924 57.3931C67.0917 58.8934 64.6587 58.8931 63.1578 57.3931L56.5974 50.8326C55.1563 49.3915 54.3459 47.4361 54.3455 45.3981V22.9395C54.3457 20.9012 55.1561 18.9463 56.5974 17.505L70.8442 3.25815Z',
];

interface LogoProps {
  size?: number;
  /** Set only where the mark stands alone. Beside a wordmark it stays hidden. */
  label?: string;
}

export function Logo({ size = 20, label }: LogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 136 136"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      focusable="false"
    >
      {PATHS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
