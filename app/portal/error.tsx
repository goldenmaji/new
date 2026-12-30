'use client';
export default function Err({ reset }: { reset: () => void }) { return <section className="p"><div className="empty"><h2>This page did not load</h2><p>Your information is safe. Please try again.</p><button className="btn" onClick={reset}>Try again</button></div></section>; }
