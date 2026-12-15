"use client";

import { GraduationCap, LayoutDashboard, UsersRound, Presentation, BookOpen, ClipboardCheck, ClipboardList, Wallet, ChartNoAxesCombined, CalendarDays, MessageSquare, Settings, Headphones, ArrowUpRight, ChevronDown, X } from "lucide-react";
import { Avatar } from "@/components/ui";
import { type View, type SchoolData } from "@/lib/types";

const mainNav = [
  { label: "Dashboard", icon: LayoutDashboard }, { label: "Students", icon: UsersRound },
  { label: "Teachers", icon: Presentation }, { label: "Classes", icon: BookOpen },
  { label: "Attendance", icon: ClipboardCheck }, { label: "Exams & Results", icon: ClipboardList },
  { label: "Fees & Payments", icon: Wallet }, { label: "Reports", icon: ChartNoAxesCombined },
] as const;
const adminNav = [{ label: "Calendar", icon: CalendarDays }, { label: "Messages", icon: MessageSquare }, { label: "Settings", icon: Settings }] as const;

export function Sidebar({ view, navigate, data, open, onClose, onHelp }: { view: View; navigate: (view: View) => void; data: SchoolData; open: boolean; onClose: () => void; onHelp: () => void }) {
  const unread = data.messages.filter(m => !m.read).length;
  return <><div className={`sidebar-overlay ${open ? "visible" : ""}`} onClick={onClose} /><aside className={`sidebar ${open ? "sidebar-open" : ""}`}><div className="brand"><div className="brand-mark"><GraduationCap size={28} strokeWidth={1.8} /></div><span>schoolly<span className="brand-dot">.</span></span><button className="mobile-close icon-button" onClick={onClose} aria-label="Close navigation"><X size={20} /></button></div><button className="school-switcher" onClick={() => navigate("Settings")}><span className="school-icon"><BookOpen size={18} /></span><span><strong>{data.settings.schoolName}</strong><small>School workspace</small></span><ChevronDown size={15} /></button><div className="nav-label">MAIN MENU</div><nav>{mainNav.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${view === label ? "active" : ""}`} onClick={() => navigate(label)}><Icon size={19} strokeWidth={1.7} /><span>{label}</span>{label === "Students" && <span className="nav-count">{data.students.length.toLocaleString()}</span>}</button>)}</nav><div className="nav-label admin-label">ADMINISTRATION</div><nav>{adminNav.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${view === label ? "active" : ""}`} onClick={() => navigate(label)}><Icon size={19} strokeWidth={1.7} /><span>{label}</span>{label === "Messages" && unread > 0 && <span className="message-count">{unread}</span>}</button>)}</nav><div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><Headphones size={21} /></div><strong>Need a little help?</strong><p>We’re here for you and your school.</p><button onClick={onHelp}>Visit help center <ArrowUpRight size={15} /></button></div><button className="sidebar-profile" onClick={() => navigate("Settings")}><Avatar name={data.settings.adminName} src="https://i.pravatar.cc/100?img=12" size={38} /><span><strong>{data.settings.adminName}</strong><small>Administrator</small></span><ChevronDown size={15} /></button></div></aside></>;
}
