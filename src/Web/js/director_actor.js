// Director and Actor Frequency: count how often each name appears
function drawDirectorActor(data) {
    drawNameFrequencyChart(
        data,
        "#director-chart",
        "director",
        "Top 10 Directors",
        false
    );

    drawNameFrequencyChart(
        data,
        "#actor-chart",
        "actors",
        "Top 10 Actors",
        true
    );
}

function drawNameFrequencyChart(data, selector, field, chartTitle, splitNames) {
    const container = d3.select(selector);
    container.selectAll("*").remove();

    const counts = new Map();

    data.forEach(movie => {
        let names = movie[field] || "";

        if (splitNames) {
            names = names.split(",");
        } else {
            names = [names];
        }

        names.forEach(name => {
            const cleanName = name.trim();

            if (cleanName !== "") {
                counts.set(cleanName, (counts.get(cleanName) || 0) + 1);
            }
        });
    });

    const chartData = Array.from(counts, ([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    container.append("h3").text(chartTitle);

    if (chartData.length === 0) {
        container.append("p").text("No data available.");
        return;
    }

    const width = 760;
    const rowHeight = 34;
    const height = 70 + chartData.length * rowHeight;
    const margin = { top: 15, right: 55, bottom: 35, left: 190 };

    const svg = container.append("svg")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("width", "100%");

    const x = d3.scaleLinear()
        .domain([0, d3.max(chartData, d => d.count)])
        .nice()
        .range([margin.left, width - margin.right]);

    const y = d3.scaleBand()
        .domain(chartData.map(d => d.name))
        .range([margin.top, height - margin.bottom])
        .padding(0.2);

    svg.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(x).ticks(5).tickSize(-(height - margin.top - margin.bottom)).tickFormat(""));

    svg.append("g")
        .attr("class", "x-axis")
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .call(d3.axisBottom(x).ticks(5));

    svg.append("g")
        .attr("class", "y-axis")
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(y).tickSize(0));

    const tooltip = getChartTooltip();

    svg.selectAll(".frequency-bar")
        .data(chartData)
        .join("rect")
        .attr("class", "bar frequency-bar")
        .attr("x", margin.left)
        .attr("y", d => y(d.name))
        .attr("width", d => x(d.count) - margin.left)
        .attr("height", y.bandwidth())
        .attr("fill", "#8D6D46")
        .on("mousemove", function(event, d) {
            showChartTooltip(
                tooltip,
                `<strong>${d.name}</strong><div>Movies: ${d.count}</div>`,
                event
            );
        })
        .on("mouseleave", () => hideChartTooltip(tooltip));

    svg.selectAll(".frequency-value")
        .data(chartData)
        .join("text")
        .attr("class", "bar-label")
        .attr("x", d => x(d.count) + 8)
        .attr("y", d => y(d.name) + y.bandwidth() / 2 + 5)
        .text(d => d.count);
}
