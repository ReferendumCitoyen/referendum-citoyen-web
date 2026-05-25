export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <span
      className="spinner"
      role="status"
      aria-hidden="true"
      style={{ width: size, height: size }}
    />
  );
}
