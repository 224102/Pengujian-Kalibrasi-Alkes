// MK 121-2019 (Rev. 0). Parameter MK di PAR: ubah hanya bila MK direvisi.
const PAR = { tol: 0.1, R: 10, suhu: [25, 3], rh: [50, 10] };
ALAT.push({
  id: 'ph', nama: 'pH Meter', judul: 'pH METER', kode: 'LK.01-121-19',
  mk: 'MK 121-2019 (Rev. 0) tentang Metode Kerja Pengujian pH Meter',
  alat: [['rentang', 'Rentang ukur (pH)', '0 – 14', 'text'], ['res', 'Resolusi (pH)', 0.01]],
  fisik: ['Probe / Elektroda', 'Pembacaan pada Meter pH'],
  tabel: [
    { k: 'std', t: 'Standar bersertifikat', rows: ['pH Buffer 7,00', 'pH Buffer 4,00', 'pH Buffer 10,00', 'pH Check Buffer'], c: [['v', 'pH std sertifikat'], ['U', 'U sert. (± pH)'], ['k', 'k sert.', 2]] },
    { k: 'adj', t: '1. Kalibrasi/adjustment (7 → 4 → 10)', rows: ['pH 7,00', 'pH 4,00', 'pH 10,00'], c: [['t', 'Suhu (°C)'], ['v', 'Penunjukan UUT (pH)'], ['s', 'Stabil ≤ 0,01/2 menit', 'Ya', ['Ya', 'Tidak']]] },
    { k: 'ulang', t: '2. Verifikasi pH check buffer (5 pengulangan)', n: 5, c: [['t', 'Suhu (°C)'], ['v', 'pH uut,i']] }],
  hitung(d) {
    const S = rows(d.tab.std), A = rows(d.tab.adj), x = rows(d.tab.ulang).map(r => r.v).filter(Number.isFinite), n = x.length;
    const ck = S[3], m = mean(x), s = sd(x), u1 = s / Math.sqrt(n), u2 = ck.U / ck.k;
    const { uc, v } = VE([u1, u2], [n - 1, .5 * (100 / PAR.R) ** 2]), k = tk(v), U = k * uc, C = ck.v - m, aC = Math.abs(C);
    const [b, tot] = nBaik(d), kondisi = tot ? (b === tot ? 'BAIK' : 'TIDAK BAIK') : null;
    const lengkap = n >= 5 && [ck.v, ck.U, ck.k, U].every(Number.isFinite) && kondisi;
    const kin = aC <= PAR.tol + 1e-6 && aC + U <= PAR.tol + 1e-6;
    const ruang = [d.u.rs, d.u.rt].every(t => Math.abs(t - PAR.suhu[0]) <= PAR.suhu[1]) && [d.u.hs, d.u.ht].every(t => Math.abs(t - PAR.rh[0]) <= PAR.rh[1]);
    return {
      blok: [
        { t: 'A. Kalibrasi (sebelum adjustment)', h: ['Titik', 'pH std', 'Penunjukan UUT', 'Koreksi C = std − UUT', 'U std (± pH)', 'Kestabilan'], r: A.map((r, i) => [['7,00', '4,00', '10,00'][i], f(S[i].v, 2), f(r.v, 2), f(S[i].v - r.v, 3), f(S[i].U), r.s]) },
        { t: 'B. Verifikasi pH check buffer', h: ['pH std', 'Rata-rata UUT', 's', 'u₁ = s/√n', 'u₂ = U/k', 'u_c', 'v_eff', 'k', 'U (± pH)', 'C', '|C|+U'], r: [[f(ck.v, 2), f(m, 3), f(s, 4), f(u1, 4), f(u2, 4), f(uc, 4), f(v, 1), f(k, 2), f(U, 4), f(C, 3), f(aC + U, 4)]] }],
      hasil: lengkap ? (kondisi === 'BAIK' && kin ? 'LAIK PAKAI' : 'TIDAK LAIK PAKAI') : 'Data belum lengkap',
      ket: `Kondisi alat ${kondisi}; kinerja ${kin ? 'BAIK' : 'TIDAK BAIK'}: |C| = ${f(aC)} dan |C|+U = ${f(aC + U, 4)} pH, toleransi ± ${PAR.tol} pH. Kondisi ruang ${ruang ? 'dalam' : 'di luar'} 25,0 ± 3,0 °C dan 50 ± 10 %RH (informasi).`
    };
  }
});
