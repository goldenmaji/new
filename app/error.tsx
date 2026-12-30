'use client';
export default function Err({ reset }: { reset: () => void }) { return <div className="auth"><div className="box stack"><h1>Something went wrong</h1><p>Please try again. If you need us now, call +1 919 276 2215.</p><button className="btn" onClick={reset}>Try again</button></div></div>; }
