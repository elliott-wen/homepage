// A pixel icon from the shared sprite in assets/icons.svg.
export function Icon({ name, ...props }) {
  return (
    <svg aria-hidden="true" {...props}>
      <use href={`/assets/icons.svg#i-${name}`} />
    </svg>
  );
}
