"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ArrowUpRight } from "lucide-react";
import { type AttendanceDay, type Payment, money } from "@/lib/types";

export function AttendanceChart({ history, compact = false }: { history: AttendanceDay[]; compact?: boolean }) {
  const [period, setPeriod] = useState("This week");
  const [hover, setHover] = useState<number | null>(null);
  const [width, setWidth] = useState(640);
  const chartRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = chartRef.current;
    if (!element) return;
    const observer = new ResizeObserver(entries => setWidth(Math.max(280, entries[0].contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const days = period === "This week" ? history.slice(-5) : history.slice(0, 5);
  const height = 184, left = 36, bottom = 24, plotHeight = 145, plotWidth = width - left - 20;
  const barWidth = width < 450 ? 29 : 50;
  return <section className={`card attendance-card ${compact ? "compact" : ""}`}>
    <div className="card-heading"><div><h2>Attendance overview</h2><p>Keep track of your students’ daily attendance</p></div><div className="select-wrap"><select value={period} onChange={e => setPeriod(e.target.value)} aria-label="Attendance period"><option>This week</option><option>Last week</option></select><ChevronDown size={14} /></div></div>
    <div className="chart-legend"><span><i className="dot green" />Present</span><span><i className="dot amber" />Absent</span><span><i className="dot blue" />Late</span></div>
    <div className="bar-chart" ref={chartRef}><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily student attendance chart">
      <defs><linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#36b783" /><stop offset="100%" stopColor="#269e6d" /></linearGradient></defs>
      {[0, 25, 50, 75, 100].map(n => <g key={n}><line x1={left} y1={height - bottom - n / 100 * plotHeight} x2={width - 10} y2={height - bottom - n / 100 * plotHeight} stroke="#e9edef" strokeDasharray={n === 0 ? "0" : "4 4"} /><text x={left - 12} y={height - bottom - n / 100 * plotHeight + 4} textAnchor="end" className="chart-axis">{n}%</text></g>)}
      {days.map((day, i) => {
        const total = day.present + day.absent + day.late || 1;
        const present = day.present / total * 100, absent = day.absent / total * 100, late = day.late / total * 100;
        const x = left + plotWidth / days.length * (i + .5) - barWidth / 2;
        const y = height - bottom - present / 100 * plotHeight;
        return <g key={day.date} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} tabIndex={0} onFocus={() => setHover(i)} onBlur={() => setHover(null)} aria-label={`${day.date}: ${present.toFixed(1)}% present`}>
          <rect x={x - 10} y={8} width={barWidth + 20} height={160} rx={8} fill={hover === i ? "#f3f8f5" : "transparent"} />
          <rect x={x} y={y} width={barWidth} height={present / 100 * plotHeight} rx={5} fill="url(#barGradient)" />
          <rect x={x} y={y - absent / 100 * plotHeight - 2} width={barWidth} height={absent / 100 * plotHeight} rx={2} fill="#f2c86d" />
          <rect x={x} y={y - (absent + late) / 100 * plotHeight - 4} width={barWidth} height={late / 100 * plotHeight} rx={2} fill="#a6c6f5" />
          <text x={x + barWidth / 2} y={height - 3} textAnchor="middle" className="chart-axis">{new Date(`${day.date}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" })}</text>
          {hover === i && <g><rect x={Math.min(width - 78, Math.max(0, x + barWidth / 2 - 34))} y={y - 29} width={68} height={23} rx={5} fill="#183c2b" /><text x={Math.min(width - 44, Math.max(34, x + barWidth / 2))} y={y - 13} textAnchor="middle" fill="white" fontSize={10}>{present.toFixed(1)}% present</text></g>}
        </g>;
      })}
    </svg></div>
  </section>;
}

export function FeeChart({ payments, onView }: { payments: Payment[]; onView: () => void }) {
  const collected = payments.filter(p => p.status === "Paid").reduce((sum, p) => sum + p.amount, 0);
  const pending = payments.filter(p => p.status !== "Paid").reduce((sum, p) => sum + p.amount, 0);
  const percent = Math.round(collected / (collected + pending || 1) * 100);
  const circumference = 2 * Math.PI * 61;
  return <section className="card fee-card"><div className="card-heading"><div><h2>Fee collection</h2><p>This academic term</p></div><span className="trend-pill"><ArrowUpRight size={13} />8.2%</span></div><div className="donut-wrap"><svg viewBox="0 0 160 160" role="img" aria-label={`${percent}% of fees collected`}><circle cx="80" cy="80" r="61" fill="none" stroke="#edf3ef" strokeWidth="15" /><circle cx="80" cy="80" r="61" fill="none" stroke="#2ca775" strokeWidth="15" strokeLinecap="round" strokeDasharray={`${circumference * percent / 100} ${circumference}`} transform="rotate(-90 80 80)" /><circle cx="80" cy="80" r="61" fill="none" stroke="#f4ca78" strokeWidth="15" strokeDasharray={`${circumference * (100 - percent) / 100 - 6} ${circumference}`} strokeDashoffset={-circumference * percent / 100 - 3} transform="rotate(-90 80 80)" /></svg><div className="donut-label"><strong>{percent}<span>%</span></strong><small>Collected</small></div></div><div className="fee-legend"><div><span><i className="dot green" />Collected</span><strong>{money(collected)}</strong></div><div><span><i className="dot amber" />Pending</span><strong>{money(pending)}</strong></div></div><button className="card-footer-link" onClick={onView}>View fee report <ArrowUpRight size={15} /></button></section>;
}
