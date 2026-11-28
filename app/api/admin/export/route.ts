import { query } from '@/lib/db';
import { admin } from '@/lib/auth';

const cell = (v: unknown) => {
  let s = String(v ?? '').replace(/\r?\n/g, ' ');
  if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return '"' + s.replace(/"/g, '""') + '"';
};
export const GET = admin(async () => {
  const rows = await query("select id,name,need,details,status,to_char(created_at at time zone 'Asia/Kolkata','YYYY-MM-DD HH24:MI') as at from enquiries order by created_at desc");
  const csv = ['id,name,need,details,status,received (IST)', ...rows.map(r => [r.id, r.name, r.need, r.details, r.status, r.at].map(cell).join(','))].join('\n');
  return new Response('﻿' + csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="enquiries.csv"', 'cache-control': 'no-store' } });
});
