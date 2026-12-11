export function updateExpenseChart({
  canvas,
  emptyChartElement,
  transactions,
  categoryConfig,
  ChartCtor,
  getChartInstance,
  setChartInstance,
  formatRupiah,
}) {
  const ctx = canvas.getContext("2d");

  const categoryTotals = {};
  transactions.forEach((tx) => {
    if (tx.type === "expense") {
      const cat = tx.category || "Lainnya";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + tx.amount;
    }
  });

  const labels = Object.keys(categoryTotals);
  const data = Object.values(categoryTotals);

  if (labels.length === 0 || data.every((val) => val === 0)) {
    emptyChartElement.classList.remove("hide");
    const chartInstance = getChartInstance();
    if (chartInstance) {
      chartInstance.destroy();
      setChartInstance(null);
    }
    return;
  }

  emptyChartElement.classList.add("hide");

  const backgroundColors = labels.map(
    (cat) => categoryConfig[cat]?.color || "#64748b",
  );

  const chartInstance = getChartInstance();
  if (chartInstance) {
    chartInstance.data.labels = labels;
    chartInstance.data.datasets[0].data = data;
    chartInstance.data.datasets[0].backgroundColor = backgroundColors;
    chartInstance.update();
  } else {
    setChartInstance(
      new ChartCtor(ctx, {
        type: "doughnut",
        data: {
          labels: labels,
          datasets: [
            {
              data: data,
              backgroundColor: backgroundColors,
              borderWidth: 2,
              borderColor: "#111a14",
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: "bottom",
              labels: {
                boxWidth: 10,
                padding: 12,
                font: { family: "Inter", size: 11 },
              },
            },
            tooltip: {
              callbacks: {
                label: function (context) {
                  const val = context.raw || 0;
                  return ` ${context.label}: ${formatRupiah(val)}`;
                },
              },
            },
          },
          cutout: "65%",
        },
      }),
    );
  }
}

export function updateHistoryBarChart({
  canvas,
  transactions,
  emptyChartElement,
  ChartCtor,
  getChartInstance,
  setChartInstance,
  formatRupiah,
  axisRupiah,
}) {
  const ctx = canvas;
  if (!ctx) return;

  // Pemasukan dan pengeluaran dijumlah terpisah; kategori "Lainnya" ada di keduanya.
  const totals = { income: {}, expense: {} };
  transactions.forEach((tx) => {
    const bucket = totals[tx.type];
    if (!bucket) return;
    const cat = tx.category || "Lainnya";
    bucket[cat] = (bucket[cat] || 0) + (Number(tx.amount) || 0);
  });
  const labels = [
    ...new Set([
      ...Object.keys(totals.income),
      ...Object.keys(totals.expense),
    ]),
  ];

  // Tinggi mengikuti jumlah kategori agar label panjang tidak bertabrakan
  const box = ctx.parentElement;
  const narrow = (box?.clientWidth || 600) < 520;
  if (box) box.style.height = Math.max(280, labels.length * 52 + 70) + "px";

  if (labels.length === 0) {
    emptyChartElement?.classList.remove("hide");

    const emptyInstance = getChartInstance();
    if (emptyInstance) {
      emptyInstance.destroy();
      setChartInstance(null);
    }

    return;
  }

  emptyChartElement?.classList.add("hide");

  const chartInstance = getChartInstance();
  if (chartInstance) {
    chartInstance.destroy();
  }

  setChartInstance(
    new ChartCtor(ctx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Pemasukan",
            data: labels.map((c) => totals.income[c] || 0),
            backgroundColor: "#70B98A",
            borderRadius: 6,
          },
          {
            label: "Pengeluaran",
            data: labels.map((c) => totals.expense[c] || 0),
            backgroundColor: "#E17D82",
            borderRadius: 6,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { boxWidth: 10, padding: 12, font: { size: 11 } },
          },
          tooltip: {
            callbacks: {
              label: (context) =>
                ` ${context.dataset.label}: ${formatRupiah(context.raw)}`,
            },
          },
        },
        scales: {
          x: {
            beginAtZero: true,
            ticks: { callback: axisRupiah },
            grid: { color: "rgba(190,220,198,.10)" },
          },
          y: {
            grid: { display: false },
            ticks: {
              callback(v) {
                const l = String(this.getLabelForValue(v));
                if (!narrow || l.length <= 12) return l;
                const i = l.indexOf(" & ");
                if (i > 0) return [l.slice(0, i) + " &", l.slice(i + 3)];
                const sp = l.lastIndexOf(" ", Math.ceil(l.length / 2) + 3);
                return sp > 0 ? [l.slice(0, sp), l.slice(sp + 1)] : l;
              },
            },
          },
        },
      },
    }),
  );
}

export function renderPulse({
  transactions,
  selectedMonth,
  elements,
  DateCtor,
  localDateString,
  ChartCtor,
  getChartInstance,
  setChartInstance,
  formatRupiah,
  axisRupiah,
}) {
  const renderTodayISO = localDateString();
  const box = elements.box;
  if (!box) return;
  box.classList.toggle("hide", transactions.length === 0);
  const setDelta = (element, html) => {
    if (element) element.innerHTML = html;
  };
  if (!transactions.length) {
    [elements.deltaNet, elements.deltaIncome, elements.deltaExpense].forEach(
      (element) => setDelta(element, ""),
    );
    return;
  }
  const [y, m] = (selectedMonth || renderTodayISO.slice(0, 7))
    .split("-")
    .map(Number);
  const keyOf = (off) => {
    const d = new DateCtor(y, m - 1 + off, 1);
    return (
      d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0")
    );
  };
  const sum = (k, t) =>
    transactions
      .filter((x) => x.type === t && (x.date || "").slice(0, 7) === k)
      .reduce((a, x) => a + (Number(x.amount) || 0), 0);
  const cur = { i: sum(keyOf(0), "income"), e: sum(keyOf(0), "expense") };
  const prev = {
    i: sum(keyOf(-1), "income"),
    e: sum(keyOf(-1), "expense"),
  };
  cur.n = cur.i - cur.e;
  prev.n = prev.i - prev.e;
  const chip = (c, p, upIsGood) => {
    if (p === 0)
      return `<span class="chip">${c === 0 ? "Belum ada data" : "Tidak ada data bulan lalu"}</span>`;
    const pct = ((c - p) / Math.abs(p)) * 100,
      up = pct >= 0;
    if (Math.abs(pct) < 0.5)
      return `<span class="chip">Sama seperti bulan lalu</span>`;
    return `<span class="chip ${up === upIsGood ? "good" : "bad"}"><i class="fa-solid fa-arrow-${up ? "up" : "down"}"></i> ${Math.abs(pct).toFixed(0)}% dari bulan lalu</span>`;
  };
  setDelta(elements.deltaNet, chip(cur.n, prev.n, true));
  setDelta(elements.deltaIncome, chip(cur.i, prev.i, true));
  setDelta(elements.deltaExpense, chip(cur.e, prev.e, false));

  const dim = new DateCtor(y, m, 0).getDate();
  const isNow = renderTodayISO.slice(0, 7) === keyOf(0);
  const days = isNow ? new DateCtor().getDate() : dim;
  const avg = cur.e / days;
  elements.forecast.innerHTML =
    cur.e === 0
      ? "Belum ada pengeluaran di bulan ini."
      : `Rata-rata pengeluaran <b class="mx-sensitive-money">${formatRupiah(avg)}</b> per hari` +
        (isNow
          ? `. Jika polanya sama, total bulan ini sekitar <b class="mx-sensitive-money">${formatRupiah(avg * dim)}</b>.`
          : ".");

  const labels = [],
    inc = [],
    exp = [];
  for (let o = -5; o <= 0; o++) {
    const k = keyOf(o),
      [yy, mm] = k.split("-").map(Number);
    labels.push(
      new DateCtor(yy, mm - 1, 1).toLocaleDateString("id-ID", {
        month: "short",
      }),
    );
    inc.push(sum(k, "income"));
    exp.push(sum(k, "expense"));
  }
  const ds = [
    {
      label: "Pemasukan",
      data: inc,
      backgroundColor: "#70B98A",
      borderRadius: 6,
    },
    {
      label: "Pengeluaran",
      data: exp,
      backgroundColor: "#E17D82",
      borderRadius: 6,
    },
  ];
  const chartInstance = getChartInstance();
  if (chartInstance) {
    chartInstance.data.labels = labels;
    chartInstance.data.datasets = ds;
    chartInstance.update();
    return;
  }
  setChartInstance(
    new ChartCtor(elements.canvas, {
      type: "bar",
      data: { labels, datasets: ds },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: "#94a397",
              boxWidth: 10,
              font: { family: "Inter", size: 11 },
            },
          },
          tooltip: {
            callbacks: {
              label: (c) => ` ${c.dataset.label}: ${formatRupiah(c.raw)}`,
            },
          },
        },
        scales: {
          x: { ticks: { color: "#9aaca0" }, grid: { display: false } },
          y: {
            beginAtZero: true,
            ticks: {
              color: "#94a397",
              callback: axisRupiah,
            },
            grid: { color: "rgba(190,220,198,.10)" },
          },
        },
      },
    }),
  );
}
