import Link from 'next/link';
export const Locked = ({ boss }: { boss: boolean }) => <div className="lock" role="status"><p><b>Resident records are locked.</b> You can look around, but nothing can be saved until the HIPAA agreements are in place.</p>{boss && <Link className="btn small" href="/admin/privacy">Set up</Link>}</div>;
