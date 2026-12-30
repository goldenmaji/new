'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Activity, BadgeCheck, BedDouble, CalendarClock, CalendarDays, Car, ChartColumn, ClipboardList, Clock, FileText, Flame, FolderOpen, GalleryHorizontal, HeartPulse, CircleQuestionMark, BriefcaseBusiness, Plane, PartyPopper, Megaphone, DoorOpen, Route, Star, HandCoins, Handshake, House, IdCard, Inbox, LayoutGrid, ListTodo, Lock, MessageSquare, Package, Pill, Quote, Receipt, Settings, ShieldCheck, Stethoscope, ThumbsDown, Trash2, TriangleAlert, UserPlus, UserRound, Users, Wallet, Wrench, NotebookPen } from 'lucide-react';
const icons = { grid: LayoutGrid, inbox: Inbox, users: Users, cal: CalendarDays, msg: MessageSquare, file: FileText, quote: Quote, shield: ShieldCheck, gear: Settings, user: UserRound, chart: ChartColumn, clock: Clock, week: CalendarClock, lock: Lock, log: Activity,
  residents: UserRound, 'care-plans': ClipboardList, 'daily-notes': NotebookPen, medications: Pill, 'med-record': BadgeCheck, 'med-disposals': Trash2, incidents: TriangleAlert, appointments: Stethoscope, 'resident-files': FolderOpen, homes: House, beds: BedDouble, staff: Users, credentials: IdCard, shifts: CalendarDays, applicants: UserPlus, tasks: ListTodo, drills: Flame, maintenance: Wrench, supplies: Package, vehicles: Car, complaints: ThumbsDown, partners: Handshake, documents: FileText, invoices: Receipt, payments: HandCoins, authorizations: BadgeCheck, expenses: Wallet, requests: Inbox, visits: CalendarDays, customers: Users, vitals: HeartPulse, jobs: BriefcaseBusiness, 'time-off': Plane, activities: PartyPopper, announcements: Megaphone, visitors: DoorOpen, mileage: Route, slides: GalleryHorizontal, faqs: CircleQuestionMark, 'team-profiles': UserRound, star: Star };
export const Icon = ({ k, size = 19 }: { k: string; size?: number }) => { const I = (icons as Record<string, typeof FileText>)[k] || FileText; return <I size={size} aria-hidden="true" />; };
/* Loads a page as soon as the pointer or a finger reaches its link, instead of all forty at once */
export function FastLink({ href, ...rest }: React.ComponentProps<typeof Link>) {
  const [on, set] = useState(false);
  return <Link href={href} prefetch={on ? true : false} onPointerEnter={() => set(true)} onTouchStart={() => set(true)} onFocus={() => set(true)} {...rest} />;
}
export const PrintButton = () => <button type="button" className="btn soft small" onClick={() => window.print()}>Print</button>;

