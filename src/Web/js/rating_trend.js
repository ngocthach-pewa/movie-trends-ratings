// Rating Trend: average IMDb rating for each release year
function drawRatingTrend(data) {
    const chart = d3.select("#rating-chart");
    chart.selectAll("*").remove();

    const validMovies = data.filter(d =>
    Number.isFinite(+d.year) &&
    Number.isFinite(+d.rating)
);

const groupedMovies = d3.group(
    validMovies,
    d => +d.year
);

const yearlyRatings = Array.from(
    groupedMovies,
    ([year, movies]) => {

        // Find highest-rated movie in this year
        const topMovie = movies.reduce((best, movie) =>
            +movie.rating > +best.rating ? movie : best
        );

        return {
            year,
            average: d3.mean(movies, d => +d.rating),
            topMovie
        };
    }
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

    
// Create gradient for the area
const defs = svg.append("defs");

const gradient = defs.append("linearGradient")
    .attr("id", "rating-gradient")
    .attr("x1", "0")
    .attr("x2", "0")
    .attr("y1", "0")
    .attr("y2", "1");

gradient.append("stop")
    .attr("offset", "0%")
    .attr("stop-color", "#B18A58")
    .attr("stop-opacity", 0.35);

gradient.append("stop")
    .attr("offset", "100%")
    .attr("stop-color", "#B18A58")
    .attr("stop-opacity", 0.02);

// Smooth line
const line = d3.line()
    .x(d => x(d.year))
    .y(d => y(d.average))
    .curve(d3.curveMonotoneX);

// Area under line
const area = d3.area()
    .x(d => x(d.year))
    .y0(y(0))
    .y1(d => y(d.average))
    .curve(d3.curveMonotoneX);

// Draw area
svg.append("path")
    .datum(yearlyRatings)
    .attr("fill", "url(#rating-gradient)")
    .attr("d", area);

// Draw animated line
const ratingLine = svg.append("path")
    .datum(yearlyRatings)
    .attr("fill", "none")
    .attr("stroke", "#9B7548")
    .attr("stroke-width", 3.5)
    .attr("stroke-linecap", "round")
    .attr("stroke-linejoin", "round")
    .attr("d", line);

const totalLength = ratingLine.node().getTotalLength();

ratingLine
    .attr("stroke-dasharray", `${totalLength} ${totalLength}`)
    .attr("stroke-dashoffset", totalLength)
    .transition()
    .duration(1600)
    .ease(d3.easeCubicOut)
    .attr("stroke-dashoffset", 0);

// Find highest and lowest average years
const highest = yearlyRatings.reduce((a, b) =>
    a.average > b.average ? a : b
);

const lowest = yearlyRatings.reduce((a, b) =>
    a.average < b.average ? a : b
);

// Tooltip
const tooltip = getChartTooltip();

// Draw points
svg.selectAll(".rating-point")
    .data(yearlyRatings)
    .join("circle")
    .attr("class", "rating-point")
    .attr("cx", d => x(d.year))
    .attr("cy", d => y(d.average))
    .attr("r", d =>
        d.year === highest.year || d.year === lowest.year
            ? 7 : 5
    )
    .attr("fill", d =>
        d.year === highest.year ? "#A67C45" :
        d.year === lowest.year ? "#8B5145" :
        "#5A493D"
    )
    .attr("stroke", "#F7F4EE")
    .attr("stroke-width", 2)
    .style("cursor", "pointer")
    .on("mousemove", function(event, d) {

        showChartTooltip(
            tooltip,
            `
            <strong>${d.year}</strong>

            <div>
                Average rating:
                ${d.average.toFixed(2)} / 10
            </div>

            <div style="margin-top:8px;color:#E5C99F;font-weight:bold;">
                HIGHEST-RATED MOVIE
            </div>

            <div style="font-weight:bold;">
                ${d.topMovie.title}
            </div>

            <div>
                IMDb Rating:
                ${Number(d.topMovie.rating).toFixed(1)} / 10
            </div>
            `,
            event
        );
    })
    .on("mouseleave", () =>
        hideChartTooltip(tooltip)
    );

// Highlight highest and lowest average years
[highest, lowest].forEach((d, i) => {

    svg.append("text")
        .attr("x", x(d.year))
        .attr("y", y(d.average) - 17)
        .attr("text-anchor", "middle")
        .attr("font-family", "Georgia, serif")
        .attr("font-size", 11)
        .attr("font-weight", "bold")
        .attr("fill", i === 0 ? "#A67C45" : "#8B5145")
        .text(i === 0 ? "HIGHEST" : "LOWEST");
});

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
