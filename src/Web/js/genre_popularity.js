function drawGenrePopularity(data, totalMovies) {

  // 1. Chart configuration
const width = 800;
const height = 840;

const margin = {
    top: 20,
    bottom: 70,
    left: 145,
    right: 80
};

const innerW = width - margin.left - margin.right;
const innerH = height - margin.top - margin.bottom;

  const PALETTE = [
    "#1F1B18",
    "#5A493D",
    "#8D6D46",
    "#435055",
    "#786D5E"
  ];


  // 2. Prepare dataset
  const newDataset = data.map(d => ({
    genre: d.genre,
    count: d.count,
    popularity: totalMovies > 0
      ? (d.count / totalMovies) * 100
      : 0
  }));

  // Alphabetical order
  newDataset.sort((a, b) =>
    d3.ascending(a.genre, b.genre)
  );


  // 3. Color scale
  const color = d3.scaleOrdinal()
    .domain(newDataset.map(d => d.genre))
    .range(PALETTE);


  // 4. Create SVG
  d3.select("#chart").selectAll("*").remove();

  const svg = d3.select("#chart")
    .append("svg")
    .attr("width", width)
    .attr("height", height)
    .attr("viewBox", `0 0 ${width} ${height}`)
    .append("g")
    .attr("transform",
      `translate(${margin.left}, ${margin.top})`
    );


  // 5. X scale
  const maxPopularity =
    d3.max(newDataset, d => d.popularity) || 0;

  const xScale = d3.scaleLinear()
    .domain([0, maxPopularity * 1.1 || 1])
    .nice()
    .range([0, innerW]);


  // 6. Y scale
  const yScale = d3.scaleBand()
    .domain(newDataset.map(d => d.genre))
    .range([0, innerH])
    .padding(0.25);


  // 7. Gridlines
  const gridlines = d3.axisBottom(xScale)
    .ticks(7)
    .tickSize(-innerH)
    .tickFormat("");

  svg.append("g")
    .attr("class", "grid")
    .attr("transform", `translate(0, ${innerH})`)
    .call(gridlines);


  // 8. Draw bars with rounded right corners
  const bars = svg.selectAll(".bar")
    .data(newDataset)
    .join("path")
    .attr("class", "bar")
    .attr("d", d => {

      const x = 0;
      const y = yScale(d.genre);
      const w = xScale(d.popularity);
      const h = yScale.bandwidth();
      const r = Math.min(9, h / 2, w);

      return `
        M ${x},${y}
        H ${x + w - r}
        Q ${x + w},${y} ${x + w},${y + r}
        V ${y + h - r}
        Q ${x + w},${y + h} ${x + w - r},${y + h}
        H ${x}
        Z
      `;
    })
    .attr("fill", d => color(d.genre));


  // 9. Bar labels
  svg.selectAll(".bar-label")
    .data(newDataset)
    .join("text")
    .attr("class", "bar-label")
    .attr("x", d => xScale(d.popularity) + 10)
    .attr("y", d =>
      yScale(d.genre) + yScale.bandwidth() / 2
    )
    .attr("dominant-baseline", "middle")
    .text(d => d.popularity.toFixed(1) + "%");


  // 10. X axis
  const xAxis = d3.axisBottom(xScale)
    .ticks(7)
    .tickFormat(d => d + "%")
    .tickSizeOuter(0);

  svg.append("g")
    .attr("class", "x-axis")
    .attr("transform", `translate(0, ${innerH})`)
    .call(xAxis);


  // 11. Y axis
  const yAxis = d3.axisLeft(yScale)
    .tickSize(0)
    .tickPadding(12);

  svg.append("g")
    .attr("class", "y-axis")
    .call(yAxis);


  // 12. X-axis label
  svg.append("text")
    .attr("class", "axis-label")
    .attr("x", innerW / 2)
    .attr("y", innerH + 50)
    .attr("text-anchor", "middle")
    .text("Popularity (Percentage)");


  // 13. Y-axis label
  svg.append("text")
    .attr("class", "axis-label")
    .attr("transform", "rotate(-90)")
    .attr("x", -innerH / 2)
    .attr("y", -120)
    .attr("text-anchor", "middle")
    .text("Movie Genre");


  // 14. Tooltip
  setupGenreInteraction(
    svg,
    bars,
    newDataset,
    xScale,
    yScale,
    innerW
);

  console.log("Genre Popularity Chart rendered successfully!");
}


// Chart interaction
function setupGenreInteraction(
  svg, bars, data, xScale, yScale, innerW
) {

  const state = {
    hovered: null
  };

  const tooltip = d3.select("#genre-tooltip");


  // Highlight the hovered bar
  function applyFocus() {

    const active = state.hovered;

    bars
      .classed("active",
        d => d.genre === active
      )
      .classed("dimmed",
        d => active !== null && d.genre !== active
      );
  }


  // Update hovered genre and tooltip content
  function setHover(d) {

    state.hovered = d.genre;

    applyFocus();

    tooltip.select(".tooltip-genre")
      .text(d.genre);

    tooltip.select(".tooltip-count")
      .text(d.count);

    tooltip.select(".tooltip-popularity")
      .text(d.popularity.toFixed(1) + "%");

    tooltip.property("hidden", false);
  }


  // Update tooltip position
  function moveTooltip(event) {

    const gap = 12;
    const node = tooltip.node();

    let x = event.clientX + gap;
    let y = event.clientY + gap;

    // Prevent horizontal overflow
    if (x + node.offsetWidth > window.innerWidth - 8) {
      x = event.clientX - node.offsetWidth - gap;
    }

    // Prevent vertical overflow
    if (y + node.offsetHeight > window.innerHeight - 8) {
      y = event.clientY - node.offsetHeight - gap;
    }

    x = Math.max(8, Math.min(
      x, window.innerWidth - node.offsetWidth - 8
    ));

    y = Math.max(8, Math.min(
      y, window.innerHeight - node.offsetHeight - 8
    ));

    tooltip
      .style("left", x + "px")
      .style("top", y + "px");
  }


  // Reset chart and hide tooltip
  function resetFocus() {

    state.hovered = null;

    applyFocus();

    tooltip.property("hidden", true);
  }


  // Create invisible interaction areas
  const extraY = Math.min(
    4,
    (yScale.step() - yScale.bandwidth()) / 2
  );

  svg.append("g")
    .attr("class", "genre-hit-layer")
    .selectAll("rect")
    .data(data)
    .join("rect")
    .attr("class", "bar-hit")

    .attr("x", 0)

    .attr("y", d =>
      yScale(d.genre) - extraY
    )

    .attr("width", d =>
      Math.min(
        innerW,
        xScale(d.popularity)
      )
    )

    .attr("height",
      yScale.bandwidth() + 2 * extraY
    )

    .on("pointerenter", (event, d) => {

      setHover(d);

      moveTooltip(event);

    })

    .on("pointermove", (event, d) => {

      if (state.hovered !== d.genre) {
        setHover(d);
      }

      moveTooltip(event);

    })

    .on("pointerleave pointercancel", resetFocus);

}