/**
 * Заголовок групи колод (мова). `first:pt-0` працює, коли заголовки й списки груп
 * лежать одним рівнем в одному контейнері: перший заголовок без верхнього відступу.
 */
export function GroupHeading({ children }: { children: string }) {
  return (
    <h2 className="mb-3 border-b border-line pb-2 pt-6 text-sm font-semibold text-text-muted first:pt-0">{children}</h2>
  );
}
