// grouped-bar chart
function drawGroupedBarChart(containerId, data) {

    const container = d3.select(containerId);
    
    const containerRect = container.node().getBoundingClientRect();
    const style = getComputedStyle(container.node());
    const totalWidth = containerRect.width 
                        - parseFloat(style.paddingLeft) 
                        - parseFloat(style.paddingRight);

    const height = 700; 
    
    const margin = {top: 40, right: 30, bottom: 150, left: 80};
    
    const width = totalWidth - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    container.selectAll("*").remove();

    // tooltip
    let tooltip = d3.select("body").select(".tooltip");
    if (tooltip.empty()) {
        tooltip = d3.select("body").append("div").attr("class", "tooltip").style("opacity", 0);
    }

    // data
    const topData = data
        .filter(d => (d.StreamScore > 0 && d.PopularityScore > 0))
        .sort((a, b) => b.StreamScore - a.StreamScore)
        .slice(0, 20); 

    const svg = container.append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height) // Uses the new taller height
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // scale
    const x0 = d3.scaleBand()
        .domain(topData.map(d => d.Artist))
        .rangeRound([0, width])
        .paddingInner(0.1);

    const x1 = d3.scaleBand()
        .domain(["StreamScore", "PopularityScore"])
        .rangeRound([0, x0.bandwidth()])
        .padding(0.05);

    const y = d3.scaleLinear()
        .domain([0, 100]) 
        .range([innerHeight, 0]); // Uses innerHeight

    // color
    const color = d3.scaleOrdinal()
        .domain(["StreamScore", "PopularityScore"])
        .range(["#D3D3D3", "#FFFFFF"]); 

    // the bars
    const layer = svg.append("g")
        .selectAll("g")
        .data(topData)
        .join("g")
        .attr("transform", d => `translate(${x0(d.Artist)},0)`);

    layer.selectAll("rect")
        .data(d => [
            { key: "StreamScore", value: d.StreamScore, realData: d },
            { key: "PopularityScore", value: d.PopularityScore, realData: d }
        ])
        .join("rect")
            .attr("class", "bar") 
            .attr("x", d => x1(d.key))
            .attr("y", d => y(d.value))
            .attr("width", x1.bandwidth())
            .attr("height", d => innerHeight - y(d.value))
            .attr("fill", d => color(d.key))
            .attr("stroke", "black")
            .attr("stroke-width", 2)
            .on("mouseover", function(event, d) {
                svg.selectAll(".bar").attr("opacity", 0.2);
                d3.select(this).attr("opacity", 1).style("fill", "orange");
                let label = "";
                let value = "";
                
                if (d.key === "StreamScore") {
                    label = "Total Stream";
                    value = d.realData.RealStreams;
                } else {
                    label = "Avg Popularity";
                    value = d.value;
                }
                tooltip.style("opacity", 1);
                tooltip.html(`
                    <strong>${d.realData.Artist}</strong>
                    <hr style="margin: 5px 0; border: 0; border-top: 1px solid rgba(255,255,255,0.2);">
                    
                    <span style="color:#ccc">${label}:</span> 
                    <strong style="color:white">${value}</strong>
                `)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function(event, d) {
                svg.selectAll(".bar").attr("opacity", 1);
                d3.select(this).style("fill", color(d.key));
                tooltip.style("opacity", 0);
            });

    // axes
    const xAxis = svg.append("g")
        .attr("transform", `translate(0,${innerHeight})`)
        .call(d3.axisBottom(x0));

    // rotate
    xAxis.selectAll("text")
        .attr("transform", "translate(-10,0)rotate(-45)")
        .style("text-anchor", "end")
        .style("font-size", "12px")
        .style("font-weight", "bold");

    svg.append("g").call(d3.axisLeft(y));

    // labels
    svg.append("text").attr("text-anchor", "end").attr("x", width).attr("y", innerHeight + 100).text("Artist").style("font-weight", "bold");
    svg.append("text").attr("text-anchor", "end").attr("x", 10).attr("y", -10).text("Score").style("font-weight", "bold");
    
    // scale
    const topArtistRealStream = topData[0] ? topData[0].RealStreams : "N/A"; 
    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", -60)
        .attr("x", -innerHeight / 2)
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#555")
        .text(`Scale: 100 pts ≈ ${topArtistRealStream} Streams`);

    // legend
    const legend = svg.append("g").attr("transform", `translate(${width - 150}, 0)`);
    const legendData = [{label: "Total Stream", color: "#D3D3D3"}, {label: "Avg Popularity", color: "#FFFFFF"}];
    legendData.forEach((d, i) => {
        const row = legend.append("g").attr("transform", `translate(0, ${i * 25})`);
        row.append("rect").attr("width", 15).attr("height", 15).attr("fill", d.color).attr("stroke", "black").attr("stroke-width", 2);
        row.append("text").attr("x", 25).attr("y", 12).text(d.label).style("font-weight", "bold").style("font-size", "14px");
    });
    
    // title
    svg.append("text").attr("x", width / 2).attr("y", -10).attr("text-anchor", "middle").style("font-size", "20px").style("font-weight", "bold").text("Artist Streaming vs. Popularity Score");
}