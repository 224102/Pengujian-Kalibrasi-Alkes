// Fungsi umum + daftar modul alat. Modul baru: buat file di /alat lalu ALAT.push({...}).
const ALAT = [];
const TT = [[1,12.71],[2,4.3],[3,3.18],[4,2.78],[5,2.57],[6,2.45],[7,2.36],[8,2.31],[9,2.26],[10,2.23],[15,2.13],[20,2.09],[25,2.06],[30,2.04],[35,2.03],[40,2.02],[45,2.01],[50,2.01],[100,1.984],[1e6,1.96]];
// k (t-student 95 %) = nilai t pada derajat kebebasan terbesar yang <= v_eff (sama dengan LOOKUP di Excel)
const tk = v => { let r = 12.71; for (const [a, b] of TT) if (Math.max(v, 1) >= a) r = b; return r; };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const sd = a => { if (a.length < 2) return NaN; const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
const f = (x, n = 3) => Number.isFinite(x) ? String(+x.toFixed(n)).replace('.', ',') : '–';
const rows = o => Object.values(o || {});
// Welch–Satterthwaite: us = ketidakpastian baku, vs = derajat kebebasan tiap sumber
const VE = (us, vs) => { const c = Math.hypot(...us), v = c ** 4 / us.reduce((s, u, i) => s + u ** 4 / vs[i], 0); return { uc: c, v: Number.isFinite(v) ? v : 1e6 }; };
const nBaik = d => { const F = rows(d.f).flatMap(x => [x.a, x.b]); return [F.filter(x => x === 'Baik').length, F.length]; };
if (typeof module !== 'undefined') module.exports = { ALAT, tk, mean, sd, f, rows, VE, nBaik };
