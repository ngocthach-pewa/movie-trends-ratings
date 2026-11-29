const URL = "./data/IMDB-Movie-Data.csv";

// Visualization
// chart configuration
const margin = {
  top: 20,
  bottom: 70,
  left: 145,
  right: 80,
};

const width = 800;
const height = 900;

const innerW = width - margin.left - margin.right;
const innerH = height - margin.top - margin.bottom;

const PALETTE = ["#1F1B18", "#5A493D", "#8D6D46", "#435055", "#786D5E"];

// Color scale
const color = d3
  .scaleOrdinal()
  .domain(newDataset.map(d => d.genre))
  .range(PALETTE);

const bars = svg.selectAll(".bar")
  .data(newDataset)
  .join("rect")
  .attr("class", "bar")
  .attr("x", 0)
  .attr("y", d => yScale(d.genre))
  .attr("width", d => xScale(d.popularity))
  .attr("height", yScale.bandwidth())
  .attr("rx", 9)
  .attr("fill", d => color(d.genre));

// Draw bar chart
function drawGenrePopularity(data, totalMovies) {

  const newDataset = data.map(d => ({
    genre: d.genre,
    count: d.count,
    popularity: totalMovies > 0
      ? (d.count / totalMovies) * 100
      : 0
  }));

  // Sort genres alphabetically
  newDataset.sort((a, b) =>
    d3.ascending(a.genre, b.genre)
  );


  const svg = d3.select("#chart")
    .append("svg")
    .attr("width", width)
    .attr("height", height)
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", "Movie popularity by genre")
    .append("g")
    .attr(
      "transform",
      `translate(${margin.left}, ${margin.top})`
    );


  const maxPopularity =
    d3.max(newDataset, d => d.popularity) || 0;

  const xScale = d3.scaleLinear()
    .domain([0, maxPopularity * 1.1 || 1])
    .nice()
    .range([0, innerW]);


  const yScale = d3.scaleBand()
    .domain(newDataset.map(d => d.genre))
    .range([innerH, 0])
    .padding(0.25);


  const gridlines = d3.axisBottom(xScale)
    .ticks(7)
    .tickSize(-innerH)
    .tickFormat("");

  svg.append("g")
    .attr("class", "grid")
    .attr("transform", `translate(0, ${innerH})`)
    .call(gridlines);


  const bars = svg.selectAll(".bar")
    .data(newDataset)
    .join("path")
    .attr("class", "bar")

    .attr("d", d => roundedBar(
      0,
      yScale(d.genre),
      xScale(d.popularity),
      yScale.bandwidth(),
      9
    ))

    .attr("fill", d => color(d.genre));


  svg.selectAll(".bar-label")
    .data(newDataset)
    .join("text")
    .attr("class", "bar-label")

    .attr("x", d =>
      xScale(d.popularity) + 10
    )

    .attr("y", d =>
      yScale(d.genre) + yScale.bandwidth() / 2
    )

    .attr("dominant-baseline", "middle")

    .text(d =>
      d.popularity.toFixed(1) + "%"
    );


  const xAxis = d3.axisBottom(xScale)
    .ticks(7)
    .tickFormat(d => d + "%")
    .tickSizeOuter(0);

  svg.append("g")
    .attr("class", "x-axis")
    .attr("transform", `translate(0, ${innerH})`)
    .call(xAxis);


  const yAxis = d3.axisLeft(yScale)
    .tickSize(0)
    .tickPadding(12);

  svg.append("g")
    .attr("class", "y-axis")
    .call(yAxis);


  svg.append("text")
    .attr("class", "axis-label")
    .attr("x", innerW / 2)
    .attr("y", innerH + 50)
    .attr("text-anchor", "middle")
    .text("Popularity (Percentage)");


  svg.append("text")
    .attr("class", "axis-label")
    .attr("transform", "rotate(-90)")
    .attr("x", -innerH / 2)
    .attr("y", -120)
    .attr("text-anchor", "middle")
    .text("Movie Genre");
}