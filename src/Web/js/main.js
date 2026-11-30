const URL = "./data/IMDB-Movie-Data-Cleaned....csv";

function setupNavigation() {

  const buttons = document.querySelectorAll(".visual-tab");
  const panels = document.querySelectorAll(".visual-panel");

  function showVisualization(button) {

    const target = document.getElementById(
      button.dataset.target
    );

    if (!target || button.disabled) return;

    // Hide other panels
    panels.forEach(panel => {
      panel.hidden = panel !== target;
    });

    // Update active button
    buttons.forEach(tab => {

      const active = tab === button;

      tab.classList.toggle("active", active);

      tab.setAttribute(
        "aria-pressed",
        String(active)
      );
    });

    // Automatically scroll to selected chart
    target.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  buttons.forEach(button => {

    button.addEventListener("click", () => {
      showVisualization(button);
    });

  });
  }

  // d3.select("#visual-select")
  //   .on("change", showVisualization);


let cleanedData = [];
let analysisData = null;

setupNavigation();

loadCsvRows(URL)
  .then(rows => {

    // Data Cleaning
    cleanedData = cleanData(rows);

    // Data Analysis
    analysisData = analyzeData(cleanedData);

    // Genre Popularity Visualization
    drawGenrePopularity(
      analysisData.genrePopularity,
      cleanedData.length
    );

    drawRatingTrend(cleanedData);
    drawDirectorActor(cleanedData);

    // Rating Leaderboard
    setupRanking(
      cleanedData,
      analysisData.filterOptions
    );

  })
  .catch(error => {
    console.error("Error processing data:", error);
  });
