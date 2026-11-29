// Analysis 
// const GENRE = [
//   "Drama",
//   "Action",
//   "Comedy",
//   "Adventure",
//   "Thriller",
//   "Crime",
//   "Romance"
// ];


function countMoviesByGenre(data) {
  const genreCount = new Map();

  data.forEach(movie => {
    movie.genres.forEach(genre => {
      const count = genreCount.get(genre) || 0;
      genreCount.set(genre, count + 1);
    });
  });

  return Array.from(genreCount, ([genre, count]) => ({
    genre: genre,
    count: count
  }));
}


function sortGenres(data) {
  return [...data]
    .sort((a, b) => d3.ascending(a.genre, b.genre));
}


function getTop10Movies(data) {
  return [...data]
    .sort((a, b) =>
      d3.descending(a.rating, b.rating) ||
      d3.descending(a.votes ?? 0, b.votes ?? 0)
    )
    .slice(0, 10);
}

function analyzeData(data) {
  // Count movies by all genres
  const allGenreCounts = countMoviesByGenre(data);

  // Select 7 genres and sort alphabetically
  const genrePopularity = sortGenres(allGenreCounts);

  // Get top 10 highest-rated movies
  const top10Movies = getMovieRanking(data);

  // Prepare options for search and filters
  const filterOptions = getFilterOptions(data);

  // Display analysis results
  console.log("DATA ANALYSIS");

  console.log("All genre counts:");
  console.table(allGenreCounts);

  console.log("Genre popularity:");
  console.table(genrePopularity);

  console.log("Top 10 highest-rated movies:");
  console.table(top10Movies, [
    "title",
    "genres",
    "year",
    "rating",
    "actors",
    "votes",
  ]);

  console.log("Filter options:");
  console.log(filterOptions);

  return {
    allGenreCounts,
    genrePopularity,
    top10Movies,
    filterOptions,
  };
}