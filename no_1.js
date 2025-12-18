// stacked bar chart
function drawPlot1(containerId, data) {
    
    const container = d3.select(containerId);
    const style = getComputedStyle(container.node());
    const containerWidth = container.node().clientWidth 
                        - parseFloat(style.paddingLeft) 
                        - parseFloat(style.paddingRight);
    
    const margin = { top: 60, right: 150, bottom: 110, left: 80 }; 
    const width = containerWidth; 
    const height = 700;

    const outliers = ["Kevin MacLeod", "The King Khan & BBQ Show", "Kreepa", "Tollan Kim"];
    
    // Filter & Sort
    const processedData = data
        .filter(d => !outliers.includes(d.artist))
        .sort((a, b) => b.total_count - a.total_count)
        .slice(0, 20); 

    container.selectAll("*").remove();

    const svg = container.append("svg")
        .attr("width", width)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    let tooltip = d3.select("body").select(".tooltip");
    if (tooltip.empty()) {
        tooltip = d3.select("body").append("div")
            .attr("class", "tooltip")
            .style("opacity", 0);
    }

    const rates = {
        "spotify_count": 0.004, 
        "tiktok_count": 0.000008, 
        "youtube_count": 0.0008 
    };

    const subgroups = ["spotify_count", "tiktok_count", "youtube_count"];
    const color = d3.scaleOrdinal()
        .domain(subgroups)
        .range(["#1ED760", "#010101", "#FF3333"]);

    const x = d3.scaleBand()
        .domain(processedData.map(d => d.artist))
        .range([0, width - margin.left - margin.right]) 
        .padding(0.2);

    const y = d3.scaleLinear()
        .domain([0, d3.max(processedData, d => d.total_count)])
        .nice()
        .range([height, 0]);

    const stackedData = d3.stack().keys(subgroups)(processedData);

    svg.append("g")
        .selectAll("g")
        .data(stackedData)
        .join("g")
        .attr("fill", d => color(d.key))
        .selectAll("rect")
        .data(d => d)
        .join("rect")
            .attr("x", d => x(d.data.artist))
            .attr("y", d => y(d[1]))
            .attr("height", d => y(d[0]) - y(d[1]))
            .attr("width", x.bandwidth())
            .attr("stroke", "white")
            .attr("stroke-width", "0.5px")
            
            .on("mouseover", function(event, d) {
                svg.selectAll("rect").attr("opacity", 0.4);
                d3.select(this).attr("opacity", 1);
                
                const key = d3.select(this.parentNode).datum().key;
                const value = d.data[key];
                const revenue = value * rates[key];
                
                const formattedValue = d3.format(".2s")(value).replace("G", "B");
                const formattedRevenue = d3.format("$,.0f")(revenue);

                tooltip.transition().duration(200).style("opacity", 1);
                tooltip.html(`
                    <strong>${d.data.artist}</strong><br>
                    <hr style="margin: 5px 0; border: 0; border-top: 1px solid rgba(255,255,255,0.2);">
                    <span style="color:#ccc">${key.replace("_count", "").toUpperCase()}</span><br>
                    <span style="color:#ccc">Count: </span><strong style="color:white">${formattedValue}</strong><br>
                    <span style="color:#ccc">Est. Revenue: <strong style="color:#A4FBA6">${formattedRevenue}</strong></span>
                `)
                .style("left", (event.pageX + 15) + "px")
                .style("top", (event.pageY - 28) + "px");
            })
            .on("mousemove", function(event) {
                tooltip.style("left", (event.pageX + 15) + "px").style("top", (event.pageY - 28) + "px");
            })
            .on("mouseleave", function() {
                svg.selectAll("rect").attr("opacity", 1);
                tooltip.transition().duration(200).style("opacity", 0);
            });

    // axes
    svg.append("g")
        .attr("transform", `translate(0, ${height})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "translate(-10,0)rotate(-45)")
        .style("text-anchor", "end")
        .style("font-size", "12px")
        .style("font-weight", "bold");

    svg.append("g")
        .call(d3.axisLeft(y).ticks(10, "s").tickFormat(d => d3.format(".2s")(d).replace("G", "B")))
        .style("font-size", "12px");

    // legend
    const legend = svg.append("g").attr("transform", `translate(${width - margin.right - margin.left + 20}, 0)`);

    subgroups.forEach((key, i) => {
        const legendRow = legend.append("g").attr("transform", `translate(0, ${i * 30})`);
        
        legendRow.append("rect")
            .attr("width", 18)
            .attr("height", 18)
            .attr("fill", color(key));
            
        legendRow.append("text")
            .attr("x", 25)
            .attr("y", 13)
            .text(key.replace("_count", "").toUpperCase())
            .style("font-family", "sans-serif")
            .style("font-size", "12px")
            .style("font-weight", "bold")
            .style("fill", "#333");
    });
    
    // title & label
    svg.append("text").attr("x", (width - margin.left - margin.right) / 2).attr("y", -20).attr("text-anchor", "middle").style("font-size", "24px").style("font-weight", "bold").text("Total Reach by Platform (Top 20 Artists)");
    svg.append("text").attr("text-anchor", "middle").attr("x", (width - margin.left - margin.right) / 2).attr("y", height + margin.bottom - 10).text("Artist Name").style("font-family", "sans-serif").style("font-size", "16px").style("font-weight", "bold");
    svg.append("text").attr("text-anchor", "middle").attr("transform", "rotate(-90)").attr("y", -margin.left + 20).attr("x", -height / 2).text("Total Reach (Streams + Views)").style("font-family", "sans-serif").style("font-size", "16px").style("font-weight", "bold");
}