fetch("https://reservoir-levels-521765618583-eu-west-2-an.s3.eu-west-2.amazonaws.com/history.json")
  .then(response => response.json())
  .then(data => {
    renderTable(data);
    renderChart(data);
  });


function renderTable(data) {
  const latest = data.weeks[data.weeks.length - 1];
  const tbody = document.getElementById("reservoir-rows");

  for (const reservoir of latest.reservoirs) {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = reservoir.name;
    row.appendChild(nameCell);

    const stockCell = document.createElement("td");
    stockCell.textContent = `${reservoir.actualStock}%`;
    row.appendChild(stockCell);

    tbody.appendChild(row);
  }

  document.getElementById("week-date").textContent = `Week ending ${latest.date}`;
}

function renderChart(data) {
  const canvas = document.getElementById("reservoir-chart");

  // Chart.js doesn't use the page's CSS font, so copy it from the page
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;

  // x-axis: one label per week
  const labels = data.weeks.map(week => week.date);

  // reservoir names, taken from the latest week. Regional Total is left out
  // because it's an overall figure, not a reservoir
  const latest = data.weeks[data.weeks.length - 1];
  const names = latest.reservoirs
    .map(reservoir => reservoir.name)
    .filter(name => name !== "Regional Total");

  // one line (dataset) per reservoir
  const datasets = names.map(name => ({
    label: name,
    data: data.weeks.map(week =>
      week.reservoirs.find(reservoir => reservoir.name === name)?.actualStock ?? null
    ),
  }));

  // on a phone the legend wraps onto several rows, so make the chart taller
  const isPhone = window.matchMedia("(max-width: 767px)").matches;

  new Chart(canvas, {
    type: "line",
    data: { labels, datasets },
    options: {
      aspectRatio: isPhone ? 1 : 2,
      plugins: {
        legend: {
          // smaller colour boxes fit more names per row; padding adds space
          // between the rows and between the legend and the chart
          labels: { boxWidth: 12, padding: 16 },
        },
      },
      scales: {
        y: { min: 0, max: 100, title: { display: true, text: "% full" } },
      },
    },
  });
}