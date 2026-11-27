// MK 138-2019 (Rev. 0). Digital & mekanik memakai logika yang sama, beda kapasitas/resolusi.
[['tbd', 'Timbangan Bayi Digital', 25000, 5], ['tbm', 'Timbangan Bayi Mekanik', 20000, 50]].forEach(([id, nama, kap, res]) => ALAT.push({
  id, nama, judul: nama.toUpperCase(), kode: 'Dinkes/K.LK-23',
  mk: `MK 138-2019 (Rev. 0) tentang Metode Kerja Pengujian ${nama}`,
  alat: [['kap', 'Kapasitas (g)', kap], ['res', 'Resolusi d (g)', res]],
  fisik: ['Badan dan Permukaan', 'Jarum/Display Timbangan', 'Pegas/Load Cell', 'Selector/Tombol zero'],
  tabel: [
    { k: 'ulang', t: 'Daya ulang pembacaan (½ kapasitas, 10 kali tanpa pe-nol-an ulang)', n: 10, c: [['z', 'zi (g)', 0], ['m', 'mi (g)']] },
    { k: 'titik', t: 'Penyimpangan penunjukan: titik ke-i = i × kapasitas / 10', n: 10, c: [['z1', 'z1 (g)', 0], ['m', 'm (g)'], ['z2', 'z2 (g)', 0], ['M', 'Massa std M (g)'], ['U', 'U sert. (± g)'], ['k', 'k sert.', 2], ['mpe', 'Σ MPE std (g)']] }],
  hitung(d) {
    const a = d.alat, rr = rows(d.tab.ulang).map(x => x.m - x.z).filter(Number.isFinite), n = rr.length, s = sd(rr);
    const sg = s < 1e-9 ? Math.sqrt(2 / 3) * a.res / 2 : s, u1 = sg / Math.sqrt(n), u3 = a.res / 2 / Math.sqrt(3);
    const P = rows(d.tab.titik).map((p, i) => {
      const N = (i + 1) * a.kap / 10, r = p.m - (p.z1 + p.z2) / 2, C = p.M - r;
      const u2 = p.U / p.k, u4 = N * 1e-6 / Math.sqrt(3), u5 = .5 * .08 * p.mpe / Math.sqrt(3); // buoyancy 1 ppm, drift 8 % MPE
      const { uc, v } = VE([u1, u2, u3, u4, u5], [n - 1, 200, 200, 200, 200]), k = tk(v), U = k * uc;
      return { N, M: p.M, r, C, U, k, t: Math.abs(C) + U, ok: [r, C, U].every(Number.isFinite) };
    });
    const [b, tot] = nBaik(d), lengkap = n >= 2 && P.length === 10 && P.every(p => p.ok) && tot > 0;
    const skor = b / tot * .1 + (s <= 3 * a.res ? 1 : 0) * .9;
    const Cm = Math.max(...P.map(p => Math.abs(p.C))), Um = Math.max(...P.map(p => p.U));
    return {
      blok: [
        { t: 'A. Daya ulang pembacaan', h: ['Beban uji (g)', 'n', 'Rata-rata (g)', 'σ (g)', 'U_rpt = σ/√n (g)', 'Ambang 3×d (g)'], r: [[f(a.kap / 2), n, f(mean(rr)), f(s), f(u1), f(3 * a.res)]] },
        { t: 'B. Penyimpangan penunjukan', h: ['Nominal (g)', 'Massa std M (g)', 'Penunjukan r (g)', 'Koreksi C = M − r (g)', 'U (± g)', 'k', '|C|+U (g)'], r: P.map(p => [f(p.N), f(p.M), f(p.r), f(p.C), f(p.U), f(p.k, 2), f(p.t)]) },
        { t: 'C. Limit of Performance', h: ['C(max) (g)', 'U(max) (g)', 'LOP F = C(max)+U(max) (g)'], r: [[f(Cm), f(Um), f(Cm + Um)]] }],
      hasil: lengkap ? (skor >= .7 - 1e-9 ? 'LAIK PAKAI' : 'TIDAK LAIK PAKAI') : 'Data belum lengkap',
      ket: `Skor ${f(skor * 100, 1)} % (batas laik ≥ 70 %): fisik & fungsi ${b}/${tot} Baik (bobot 10 %); daya ulang σ = ${f(s)} g ${s <= 3 * a.res ? '≤' : '>'} 3 × resolusi = ${f(3 * a.res)} g (bobot 90 %). LOP bersifat informasi.`
    };
  }
}));
