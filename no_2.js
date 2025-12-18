function drawWordCloud(containerId, data) {
    const container = d3.select(containerId);
    container.selectAll("*").remove();

    // header and legend
    container.append("h2")
        .style("font-size", "22px")
        .style("color", "#1a1a1a")
        .style("margin-bottom", "5px")
        .style("font-weight", "800")
        .style("text-align", "center") 
        .text("Artist Platform Metrics Analysis");

    container.append("p")
        .style("color", "#666")
        .style("font-size", "13px")
        .style("margin-bottom", "15px")
        .style("text-align", "center") 
        .text("Underlined names = Imbalanced Distribution (>75% in a single platform)");

    const legend = container.append("div")
        .style("display", "flex")
        .style("justify-content", "center") 
        .style("gap", "20px")
        .style("margin-bottom", "15px")
        .style("font-weight", "700")
        .style("font-size", "11px")
        .style("text-transform", "uppercase");

    const platforms = [
        { name: "Spotify", color: "#1DB954" },
        { name: "YouTube", color: "#FF0000" },
        { name: "TikTok", color: "#000000" }
    ];

    platforms.forEach(p => {
        const item = legend.append("div").style("display", "flex").style("align-items", "center").style("gap", "6px");
        item.append("div").style("width", "12px").style("height", "12px").style("border-radius", "3px").style("background", p.color);
        item.append("span").style("color", "#333").text(p.name);
    });

    const cloudDiv = container.append("div");

    // --- UPDATED DIMENSIONS CALCULATION ---
    const containerRect = container.node().getBoundingClientRect();
    const style = getComputedStyle(container.node());
    
    // Subtract padding to find true content width
    const width = containerRect.width 
                  - parseFloat(style.paddingLeft) 
                  - parseFloat(style.paddingRight);
    
    // Dynamically calculate height based on the container, or use a responsive ratio
    // This prevents the cloud from being taller than its frosted glass box
    const headerHeight = container.select("h2").node().offsetHeight;
    const pHeight = container.select("p").node().offsetHeight;
    const legendHeight = legend.node().offsetHeight;
    
    // available height = Total container height - occupied space - margins
    const height = (containerRect.height || 600) 
                   - headerHeight 
                   - pHeight 
                   - legendHeight 
                   - 60; // Extra buffer for margins/padding

    const colors = { "Spotify": "#1DB954", "YouTube": "#FF0000", "TikTok": "#000000" };

    // tooltip
    let tooltip = d3.select("body").select(".tooltip");
    if (tooltip.empty()) {
        tooltip = d3.select("body").append("div").attr("class", "tooltip");
    }

    const excludedArtists = ["The King Khan & BBQ Show", "Kevin MacLeod"];
    const filteredData = data.filter(d => d.Artist && !excludedArtists.includes(d.Artist));

    const fontScale = d3.scaleSqrt()
        .domain([0, d3.max(filteredData, d => +d.Total)])
        .range([10, Math.min(width, height) / 10]); // Scale max font size based on container size

    const words = filteredData.map(d => ({
        text: d.Artist,
        size: fontScale(+d.Total),
        spotify: +d['Spotify Streams'],
        youtube: +d['YouTube Views'],
        tiktok: +d['TikTok Views'],
        total: +d.Total,
        primary: d.Primary_Platform,
        isBalanced: d.Balance_Status,
        h_s: d.H_Spotify == "1", 
        h_y: d.H_YouTube == "1", 
        h_t: d.H_TikTok == "1"
    }));

    const layout = d3.layout.cloud()
        .size([width, height])
        .words(words)
        .padding(3) // Slightly reduced padding for tighter fit
        .rotate((d, i) => (i % 2) * 90) 
        .font("Impact")
        .fontSize(d => d.size)
        .on("end", draw);

    layout.start();

    function draw(words) {
        const svg = cloudDiv.append("svg")
            .attr("width", width)
            .attr("height", height)
            .append("g")
            .attr("transform", `translate(${width / 2},${height / 2})`);

        const fmt = d3.format(",");

        svg.selectAll("text")
            .data(words)
            .enter().append("text")
            .style("font-size", d => d.size + "px")
            .style("font-family", "Impact")
            .style("fill", d => colors[d.primary] || "#333")
            .style("text-decoration", d => d.isBalanced === "Not Balanced" ? "underline" : "none")
            .attr("text-anchor", "middle")
            .attr("transform", d => `translate(${d.x},${d.y})rotate(${d.rotate})`)
            .text(d => d.text)
            .style("cursor", "pointer")
            .on("mouseover", (event, d) => {
                d3.select(event.currentTarget).style("opacity", 0.7);
                const youtubeRevenue = d.youtube * 0.0008;

                tooltip.transition().duration(200).style("opacity", 1);
                tooltip.html(`
                    <strong>${d.text}</strong> ${d.isBalanced === 'Not Balanced' ? '<small style="color:#ffcc00;">(IMBALANCED)</small>' : ''}
                    <hr style="margin: 5px 0; border: 0; border-top: 1px solid rgba(255,255,255,0.2);">
                    <div style="color:${d.h_s ? '#1DB954' : '#ccc'}">Spotify: <span style="color:white">${fmt(d.spotify)}</span></div>
                    <div style="color:${d.h_y ? '#FF0000' : '#ccc'}">YouTube: <span style="color:white">${fmt(d.youtube)}</span></div>
                    <div style="color:${d.h_t ? '#ffffff' : '#ccc'}">TikTok: <span style="color:white">${fmt(d.tiktok)}</span></div>
                    <hr style="margin: 5px 0; border: 0; border-top: 1px solid rgba(255,255,255,0.2);">
                    <span style="color:#ccc">Est. YT Revenue:</span> <strong><span style="color:lightgreen">$${fmt(youtubeRevenue.toFixed(2))}</span></strong><br>
                    <span style="color:#ccc">TOTAL REACH:</span> <strong><span style="color:lightgreen">${fmt(d.total)}</span></strong>
                `)
                .style("left", (event.pageX + 20) + "px")
                .style("top", (event.pageY - 20) + "px");
            })
            .on("mousemove", (event) => {
                tooltip.style("left", (event.pageX + 20) + "px").style("top", (event.pageY - 20) + "px");
            })
            .on("mouseleave", (event) => {
                d3.select(event.currentTarget).style("opacity", 1);
                tooltip.transition().duration(200).style("opacity", 0);
            });
    }
}