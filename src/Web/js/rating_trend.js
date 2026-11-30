// Rating Trend: average IMDb rating for each release year
function drawRatingTrend(data) {
    const chart = d3.select("#rating-chart");
    chart.selectAll("*").remove();

    const yearlyRatings = Array.from(
        d3.rollup(
            data.filter(d => Number.isFinite(+d.year) && Number.isFinite(+d.rating)),
            movies => d3.mean(movies, d => +d.rating),
            d => +d.year
        ),
        ([year, average]) => ({ year, average })
    ).sort((a, b) => a.year - b.year);

    if (yearlyRatings.length === 0) {
        chart.append("p").text("No rating data available.");
        return;
    }

    const width = 760;
    const height = 420;
    const margin = { top: 35, right: 35, bottom: 65, left: 65 };

    const svg = chart.append("svg")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("width", "100%");

    const x = d3.scaleLinear()
        .domain(d3.extent(yearlyRatings, d => d.year))
        .range([margin.left, width - margin.right]);

    const y = d3.scaleLinear()
        .domain([0, 10])
        .range([height - margin.bottom, margin.top]);

    svg.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(y).ticks(5).tickSize(-(width - margin.left - margin.right)).tickFormat(""));

    svg.append("g")
        .attr("class", "x-axis")
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(x).tickFormat(d3.format("d")).ticks(yearlyRatings.length));

    svg.append("g")
        .attr("class", "y-axis")
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(y).ticks(5));

    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", width / 2)
        .attr("y", height - 15)
        .attr("text-anchor", "middle")
        .text("Release Year");

    svg.append("text")
        .attr("class", "axis-label")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", 20)
        .attr("text-anchor", "middle")
        .text("Average IMDb Rating");

    const line = d3.line()
        .x(d => x(d.year))
        .y(d => y(d.average));

    svg.append("path")
        .datum(yearlyRatings)
        .attr("fill", "none")
        .attr("stroke", "#8D6D46")
        .attr("stroke-width", 3)
        .attr("d", line);

    const tooltip = getChartTooltip();

    svg.selectAll(".rating-point")
        .data(yearlyRatings)
        .join("circle")
        .attr("class", "rating-point")
        .attr("cx", d => x(d.year))
        .attr("cy", d => y(d.average))
        .attr("r", 5)
        .attr("fill", "#5A493D")
        .attr("stroke", "#FFFFFF")
        .attr("stroke-width", 1.5)
        .on("mousemove", function(event, d) {
            showChartTooltip(
                tooltip,
                `<strong>${d.year}</strong><div>Average rating: ${d.average.toFixed(2)} / 10</div>`,
                event
            );
        })
        .on("mouseleave", () => hideChartTooltip(tooltip));
}

// Create one reusable tooltip for the charts
function getChartTooltip() {
    let tooltip = d3.select("body").select("#my-chart-tooltip");

    if (tooltip.empty()) {
        tooltip = d3.select("body")
            .append("div")
            .attr("id", "my-chart-tooltip")
            .attr("class", "tooltip")
            .attr("hidden", true);
    }

    return tooltip;
}

function showChartTooltip(tooltip, html, event) {
    tooltip
        .html(html)
        .attr("hidden", null)
        .style("left", (event.clientX + 14) + "px")
        .style("top", (event.clientY + 14) + "px");
}

function hideChartTooltip(tooltip) {
    tooltip.attr("hidden", true);
}
