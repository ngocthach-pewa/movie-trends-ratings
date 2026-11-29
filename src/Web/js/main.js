let cleanedData = [];
let analysisData = null;

loadCsvRows(URL)

  .then(rows => {

    cleanedData = cleanData(rows);


    analysisData = analyzeData(cleanedData);


    drawGenrePopularity(
      analysisData.genrePopularity,
      cleanedData.length
    );


    setupRanking(
      cleanedData,
      analysisData.filterOptions
    );


    setupNavigation();


    console.log("Website loaded successfully!");

  })

  .catch(error => {

    console.error("Error processing data:", error);

    d3.select("#chart")
      .append("p")
      .style("text-align", "center")
      .text("Unable to load movie data.");

  });