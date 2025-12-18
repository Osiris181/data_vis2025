// scatter plot
function drawScatterPlot(containerId, data) {
    
    const container = d3.select(containerId);
    
    const style = getComputedStyle(container.node());
    const containerWidth = container.node().clientWidth 
                        - parseFloat(style.paddingLeft) 
                        - parseFloat(style.paddingRight);

    const height = 700; 

    const margin = { top: 60, right: 40, bottom: 60, left: 80 };
    const width = containerWidth; 

    container.selectAll("*").remove();

    // tooltip
    let tooltip = d3.select("body").select(".tooltip");
    if (tooltip.empty()) {
        tooltip = d3.select("body").append("div")
            .attr("class", "tooltip")
            .style("opacity", 0);
    }

    // data
    const plotData = data.map(d => {
        return {
            Track: d["Track Name"] || d.Track, 
            Artist: d.Artist,
            playlists: +d["Spotify Playlist Count"],
            streams: +d["Spotify Streams"]
        };
    }).filter(d => d.playlists > 0 && d.streams > 0); 

    const svg = container.append("svg")
        .attr("width", width)
        .attr("height", height);

    const clipId = "clip-" + containerId.replace("#", "");
    svg.append("defs").append("clipPath")
        .attr("id", clipId)
        .append("rect")
        .attr("x", margin.left)
        .attr("y", margin.top)
        .attr("width", width - margin.left - margin.right)
        .attr("height", height - margin.top - margin.bottom);

    // scale
    const xMin = Math.min(0, d3.min(plotData, d => d.playlists) * 0.9);
    const xMax = d3.max(plotData, d => d.playlists) * 1.05;
    const yMin = Math.min(0, d3.min(plotData, d => d.streams) * 0.9);
    const yMax = d3.max(plotData, d => d.streams) * 1.05;

    const x = d3.scaleLinear().domain([xMin, xMax]).range([margin.left, width - margin.right]);
    const y = d3.scaleLinear().domain([yMin, yMax]).range([height - margin.bottom, margin.top]);

    // axes
    const xAxisGroup = svg.append("g")
        .attr("transform", `translate(0, ${height - margin.bottom})`)
        .call(d3.axisBottom(x));

    const yAxisGroup = svg.append("g")
        .attr("transform", `translate(${margin.left}, 0)`)
        .call(d3.axisLeft(y)
            .ticks(10)
            .tickFormat(d => d3.format(".2s")(d).replace("G", "B")) 
        );
        
    // points
    const pointsGroup = svg.append("g")
        .attr("clip-path", `url(#${clipId})`);

    const points = pointsGroup.selectAll("circle")
        .data(plotData)
        .enter()
        .append("circle")
        .attr("cx", d => x(d.playlists))
        .attr("cy", d => y(d.streams))
        .attr("r", 5)
        .attr("fill", "#1f77b4")
        .attr("opacity", 0.6) 
        .attr("stroke", "white")
        .attr("stroke-width", 1)
        .on("mouseover", function(event, d) {
            tooltip.transition().duration(200).style("opacity", 0.9);
            tooltip.html(`
                    <strong>${d.Track}</strong><br>
                    <span style="color:#ccc">Artist: </span>${d.Artist}<br>
                    <span style="color:#ccc">Playlists: </span>${d.playlists.toLocaleString()}<br>
                    <span style="color:#ccc">Streams: </span>${d.streams.toLocaleString()}
                `)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 25) + "px");

            d3.select(this.parentNode).selectAll("circle").attr("opacity", 0.2); 

            d3.select(this)
                .attr("opacity", 1)
                .transition("highlight").duration(200)
                .attr("r", 10)
                .attr("stroke", "black")
                .attr("stroke-width", 2);
        })
        .on("mouseout", function() {
            tooltip.transition().duration(200).style("opacity", 0);
            d3.select(this.parentNode).selectAll("circle")
                .attr("opacity", 0.6)
                .attr("r", 5)
                .attr("stroke", "white")
                .attr("stroke-width", 1);
        });

    // labels
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 15)
        .attr("text-anchor", "middle")
        .style("font-size", "14px")
        .style("font-weight", "bold")
        .style("font-family", "sans-serif")
        .text("Spotify Playlist Count");

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", 20)
        .attr("text-anchor", "middle")
        .style("font-size", "14px")
        .style("font-weight", "bold")
        .style("font-family", "sans-serif")
        .text("Spotify Streams");

    // title
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", margin.top / 2) 
        .attr("text-anchor", "middle")
        .style("font-size", "20px")    
        .style("font-weight", "bold")
        .style("font-family", "sans-serif")
        .text("Correlation: Spotify Streams vs. Playlist Adds");

    // zoom
    const zoom = d3.zoom()
        .scaleExtent([1, 10])
        .translateExtent([[0, 0], [width, height]])
        .on("zoom", zoomed);

    svg.call(zoom);

    function zoomed(event) {
        const newX = event.transform.rescaleX(x);
        const newY = event.transform.rescaleY(y);

        xAxisGroup.call(d3.axisBottom(newX)
            .ticks(10) 
            .tickFormat(d => {
                return d < 0 ? "" : d3.format(".2s")(d);
            })
        );

        yAxisGroup.call(d3.axisLeft(newY)
            .ticks(10)
            .tickFormat(d => {
                if (d < 0) return ""; 
                return d3.format(".2s")(d).replace("G", "B"); 
            })
        );

        points
            .attr("cx", d => newX(d.playlists))
            .attr("cy", d => newY(d.streams));
    }
}