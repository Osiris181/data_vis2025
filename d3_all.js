// Load Dataset and Combine them all so that the master.js can read the csv
Promise.all([
    d3.csv("./no_1.csv"),
    d3.csv("./no_2.csv"),
    d3.csv("./Most Streamed Spotify Songs 2024.csv"),
    d3.csv("./no_4.csv"), 
    d3.csv("./no_5.csv")
]).then(function(files) {
    
    const firstData = files[0];
    const secondData = files[1];
    const thirdData = files[2];
    const fourthData = files[3];
    const fifthData = files[4];

    // Helper to handle numbers with commas
    const parseCommaNum = v => v ? +String(v).replace(/,/g, "") : 0;

    // preprocessing & cleaning data
    const cleanFirstData = firstData
        .map(d => {
            d.spotify_count = +d["spotify_count"] || 0;
            d.tiktok_count = +d["tiktok_count"] || 0;
            d.youtube_count = +d["youtube_count"] || 0;
            d.total_count = +d["total_count"] || 0;
            d.artist = d.artist ? d.artist.trim() : null; 
            return d;
        })
        .filter(d => d.artist && d.total_count > 0); 

    const cleanSecondData = secondData
        .map(d => {
            // Clean numeric fields (handling potential commas)
            d['Spotify Streams'] = parseCommaNum(d['Spotify Streams']);
            d['YouTube Views'] = parseCommaNum(d['YouTube Views']);
            d['TikTok Views'] = parseCommaNum(d['TikTok Views']);
            d.Total = parseCommaNum(d.Total);
            
            // Normalize Artist name
            d.Artist = d.Artist ? d.Artist.trim() : "Unknown";
            
            // Ensure status flags exist
            d.Balance_Status = d.Balance_Status || "Balanced";
            d.Primary_Platform = d.Primary_Platform || "Other";
            
            return d;
        })
        .filter(d => d.Artist !== "Unknown" && d.Total > 0);

    const cleanThirdData = thirdData.filter(d => d["Artist"] || d["artist"]);

    const cleanFourthData = fourthData
        .map(d => {
            d.playlists = +d["Spotify Playlist Count"];
            d.streams = +d["Spotify Streams"];
            d.Track = d["Track"] || d["Track Name"] || null;
            d.Artist = d["Artist"] || null;
            return d;
        })
        .filter(d => d.Track && d.Artist && !isNaN(d.playlists) && !isNaN(d.streams)); 

    const cleanFifthData = fifthData
        .map(d => {
            d.StreamScore = +d.StreamScore || 0;
            d.PopularityScore = +d.PopularityScore || 0;
            d.RealStreams = d.RealStreams;
            d.Artist = d.Artist ? d.Artist.trim() : null;
            return d;
        })
        .filter(d => d.Artist && d.StreamScore > 0); 

    // DRAW CHARTS
    drawPlot1("#plot1", cleanFirstData); 
    drawWordCloud("#plot2", cleanSecondData); // Pass the cleaned second data
    drawBubbleChart("#plot3", cleanThirdData);
    drawScatterPlot("#plot4", cleanFourthData); 
    drawGroupedBarChart("#plot5", cleanFifthData);

}).catch(function(err) {
    console.error("Error loading data: ", err);
});