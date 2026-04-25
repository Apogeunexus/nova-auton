export function AuthDivider({ label = 'ou' }: { label?: string }) {
  return <div className="lg2-divider" aria-hidden>{label}</div>;
}

export default AuthDivider;
