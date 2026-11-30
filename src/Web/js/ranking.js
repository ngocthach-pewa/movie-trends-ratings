function filterMovies(data, filters = {}) {

  const {
    title = "",
    genre = "All",
    year = "All",
    actor = ""
  } = filters;

  return data.filter(movie => {

    // Search by movie title
    const matchTitle =
      movie.title.toLowerCase()
        .includes(title.trim().toLowerCase());

    // Filter by genre
    const matchGenre =
      genre === "All" ||
      movie.genres.includes(genre);

    // Filter by release year
    const matchYear =
      year === "All" ||
      movie.year === Number(year);

    // Search by actor
    const matchActor =
      (movie.actors || "").toLowerCase()
        .includes(actor.trim().toLowerCase());

    // Combine all conditions
    return matchTitle &&
           matchGenre &&
           matchYear &&
           matchActor;
  });
}



// Draw ranking table
function renderRanking(movies) {

  const tbody = d3.select("#ranking-body");

  tbody.selectAll("*").remove();

  if (movies.length === 0) {

    tbody.append("tr")
      .append("td")
      .attr("colspan", 5)
      .style("text-align", "center")
      .text("No matching movies found.");

    return;
  }

  const rows = tbody.selectAll("tr")
    .data(movies)
    .join("tr");

  rows.append("td")
    .text((d, i) => i + 1);

  rows.append("td")
    .text(d => d.title);

  rows.append("td")
    .text(d => d.year);

  rows.append("td")
    .text(d => d.genres.join(", "));

  rows.append("td")
    .text(d => d.rating.toFixed(1));

}


function setupRanking(data, filterOptions) {

  // Genre dropdown
  d3.select("#filter-genre")
    .selectAll("option")
    .data(["All", ...filterOptions.genres])
    .join("option")
    .attr("value", d => d)
    .text(d => d === "All" ? "All Genres" : d);


  // Year dropdown
  d3.select("#filter-year")
    .selectAll("option")
    .data(["All", ...filterOptions.years])
    .join("option")
    .attr("value", d => d)
    .text(d => d === "All" ? "All Years" : d);


  // Actor suggestions
  d3.select("#actor-list")
    .selectAll("option")
    .data(filterOptions.actors)
    .join("option")
    .attr("value", d => d);


  // Update ranking based on filters
  function updateRanking() {

    const filters = {

      title: d3.select("#search-title")
        .property("value"),

      genre: d3.select("#filter-genre")
        .property("value"),

      year: d3.select("#filter-year")
        .property("value"),

      actor: d3.select("#filter-actor")
        .property("value")

    };

    const ranking = getMovieRanking(data, filters);

    renderRanking(ranking);
  }


  // Search events
  d3.select("#search-title")
    .on("input", updateRanking);

  d3.select("#filter-actor")
    .on("input", updateRanking);


  // Dropdown events
  d3.select("#filter-genre")
    .on("change", updateRanking);

  d3.select("#filter-year")
    .on("change", updateRanking);


  // Display default Top 10 movies
  updateRanking();

}