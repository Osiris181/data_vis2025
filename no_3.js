// bubble chart
function drawBubbleChart(containerId, data) {
    const container = d3.select(containerId);
    container.selectAll("*").remove(); 

    // Helper for Glass Dropdown Styling
    const styleSelect = (selection) => {
        selection
            .style("width", "100%")
            .style("padding", "8px")
            .style("border-radius", "8px")
            .style("border", "1px solid rgba(0,0,0,0.1)")
            .style("background", "rgba(255,255,255,0.5)")
            .style("backdrop-filter", "blur(5px)")
            .style("cursor", "pointer")
            .style("outline", "none")
            .style("font-family", "sans-serif");
    };

    const wrapper = container.append("div")
        .style("display", "flex")
        .style("width", "100%")
        .style("height", "550px") 
        .style("gap", "20px");

    // controls
    const controlsDiv = wrapper.append("div")
        .style("width", "220px")
        .style("flex-shrink", "0") 
        .style("display", "flex")
        .style("flex-direction", "column")
        .style("gap", "10px")
        .style("padding", "15px")
        
        // Liquid Glass Styling for Panel
        .style("background", "rgba(255, 255, 255, 0.45)")
        .style("backdrop-filter", "blur(40px) saturate(200%)")
        .style("-webkit-backdrop-filter", "blur(40px) saturate(200%)")
        .style("border", "1px solid rgba(255, 255, 255, 0.8)")
        .style("border-radius", "16px")
        .style("box-shadow", "0 12px 40px rgba(31, 38, 135, 0.15)")
        
        .style("color", "#333")
        .style("overflow-y", "auto");

    // chart
    const chartDiv = wrapper.append("div")
        .style("flex-grow", "1")
        .style("position", "relative");

    const chartWidth = container.node().clientWidth - 260; 
    const height = 550;
    const margin = { top: 50, right: 120, bottom: 60, left: 60 };
    const innerW = chartWidth - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    // data
    const FIELDS = [
        // Consumption (Streams/Views)
        {key: "Spotify", col: "Spotify Streams", group: "consumption" },
        {key: "YouTube", col: "YouTube Views", group: "consumption" },
        {key: "TikTok", col: "TikTok Views", group: "consumption" },
        {key: "Pandora", col: "Pandora Streams", group: "consumption" },
        {key: "Soundcloud", col: "Soundcloud Streams", group: "consumption" },
        {key: "Shazam", col: "Shazam Counts", group: "consumption" },

        // Exposure (Spins/Reach)
        {key: "AirPlay", col: "AirPlay Spins", group: "exposure" },
        {key: "SiriusXM", col: "SiriusXM Spins", group: "exposure" },
        {key: "Youtube Reach", col: "YouTube Playlist Reach", group: "exposure" },
        {key: "Spotify Reach", col: "Spotify Playlist Reach", group: "exposure" },
        {key: "Deezer Reach", col: "Deezer Playlist Reach", group: "exposure" },

        // Playlist (Counts/Stations)
        {key: "Spotify Playlist", col: "Spotify Playlist Count", group: "playlist" },
        {key: "Apple Music Playlist", col: "Apple Music Playlist Count", group: "playlist" },
        {key: "Deezer Playlist", col: "Deezer Playlist Count", group: "playlist" },
        {key: "Amazon Playlist", col: "Amazon Playlist Count", group: "playlist" },
        {key: "Pandora Stations", col: "Pandora Track Stations", group: "playlist" },

        // Popularity (Scores)
        {key: "Spotify Popularity", col: "Spotify Popularity", group: "popularity" },
        {key: "Tidal Popularity", col: "TIDAL Popularity", group: "popularity" }
    ];

    const toNumber = v => {
        if (!v) return 0;
        const n = +String(v).replace(/,/g, "");
        return isFinite(n) ? n : 0;
    };

    const artistsMap = new Map();
    data.forEach(r => {
        const artist = r.Artist || r.artist || "Unknown";
        if (!artistsMap.has(artist)) {
            const init = { artist: artist, trackCount: 0, metrics: {} };
            FIELDS.forEach(f => init.metrics[f.key] = 0);
            artistsMap.set(artist, init);
        }
        const obj = artistsMap.get(artist);
        obj.trackCount++;
        FIELDS.forEach(f => {
            const val = toNumber(r[f.col]); 
            obj.metrics[f.key] += val;
        });
    });

    const artists = Array.from(artistsMap.values());
    const keys = FIELDS.map(f => f.key);

    controlsDiv.append("label").text("X-Axis Platform:").style("font-weight", "bold").style("font-size", "12px");
    const xSel = controlsDiv.append("select").style("margin-bottom", "10px").call(styleSelect);
    
    controlsDiv.append("label").text("Y-Axis Platform:").style("font-weight", "bold").style("font-size", "12px");
    const ySel = controlsDiv.append("select").style("margin-bottom", "10px").call(styleSelect);

    keys.forEach(k => {
        xSel.append("option").text(k).attr("value", k);
        ySel.append("option").text(k).attr("value", k);
    });
    xSel.property("value", "Spotify");
    ySel.property("value", "YouTube");

    controlsDiv.append("label").text("Metric Group:").style("font-weight", "bold").style("margin-top", "10px").style("font-size", "12px");
    const presetSel = controlsDiv.append("select").call(styleSelect);
    ["consumption", "exposure", "playlist", "popularity"].forEach(g => {
        presetSel.append("option").text(g.charAt(0).toUpperCase() + g.slice(1)).attr("value", g);
    });

    controlsDiv.append("label").text("Include in Analysis:").style("font-weight", "bold").style("margin-top", "15px").style("font-size", "12px");
    const checksDiv = controlsDiv.append("div").style("display", "flex").style("flex-direction", "column").style("gap", "5px");

    function updateCheckboxes(group) {
        checksDiv.selectAll("*").remove();
        FIELDS.filter(f => f.group === group).forEach(f => {
            const label = checksDiv.append("label").style("font-size", "12px").style("display", "flex").style("align-items", "center");
            label.append("input")
                .attr("type", "checkbox")
                .attr("value", f.key)
                .property("checked", true)
                .on("change", () => rerender());
            label.append("span").text(" " + f.key).style("margin-left", "5px");
        });
    }
    
    updateCheckboxes("consumption");

    presetSel.on("change", function() { updateCheckboxes(this.value); rerender(); });
    xSel.on("change", rerender);
    ySel.on("change", rerender);

    const svg = chartDiv.append("svg")
        .attr("width", chartWidth)
        .attr("height", height);

    const clipId = "bubble-clip-" + containerId.replace("#", "");
    svg.append("defs").append("clipPath").attr("id", clipId)
        .append("rect").attr("width", innerW).attr("height", innerH);

    const rootG = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

    const zoomRect = rootG.append("rect")
        .attr("width", innerW)
        .attr("height", innerH)
        .style("fill", "none") 
        .style("pointer-events", "all");

    // axes
    const xAxisG = rootG.append("g").attr("transform", `translate(0,${innerH})`);
    const yAxisG = rootG.append("g");
    
    // bubble
    const plotG = rootG.append("g").attr("clip-path", `url(#${clipId})`);

    // legend & labels
    const xLabel = svg.append("text").attr("text-anchor", "middle").attr("x", margin.left + innerW/2).attr("y", height - 10).style("font-size", "12px");
    const yLabel = svg.append("text").attr("text-anchor", "middle").attr("transform", "rotate(-90)").attr("x", -height/2).attr("y", 20).style("font-size", "12px");
    svg.append("text").attr("x", chartWidth/2).attr("y", 25).attr("text-anchor", "middle").style("font-weight", "bold").style("font-size", "18px").text("Cross-Platform Artist Analysis");

    const defs = svg.select("defs");
    const grad = defs.append("linearGradient").attr("id", "grad-stability").attr("x1", "0%").attr("y1", "100%").attr("x2", "0%").attr("y2", "0%");
    d3.range(0, 1.1, 0.1).forEach(t => grad.append("stop").attr("offset", `${t*100}%`).attr("stop-color", d3.interpolateViridis(t)));
    
    const legendG = svg.append("g").attr("transform", `translate(${chartWidth - 80}, ${margin.top})`);
    legendG.append("rect").attr("width", 15).attr("height", innerH/2).attr("fill", "url(#grad-stability)").attr("stroke", "#ccc");
    legendG.append("text").attr("x", -5).attr("y", -10).text("Stability").style("font-weight", "bold").style("font-size", "12px");
    legendG.append("text").attr("x", 20).attr("y", 10).text("High").style("font-size", "10px");
    legendG.append("text").attr("x", 20).attr("y", innerH/2).text("Low").style("font-size", "10px");

    // scales
    const xScale = d3.scaleLog().range([0, innerW]);
    const yScale = d3.scaleLog().range([innerH, 0]);
    const colorScale = d3.scaleSequential(d3.interpolateViridis).domain([0, 1]);

    let tooltip = d3.select("body").select(".tooltip");
    if (tooltip.empty()) tooltip = d3.select("body").append("div").attr("class", "tooltip").style("opacity", 0);

    // zpom
    const zoom = d3.zoom()
        .scaleExtent([0.5, 20])
        .translateExtent([[0, 0], [innerW, innerH]])
        .on("zoom", zoomed);

    rootG.call(zoom);

    function zoomed(event) {
        const newX = event.transform.rescaleX(xScale);
        const newY = event.transform.rescaleY(yScale);
        xAxisG.call(d3.axisBottom(newX).ticks(5, "~s"));
        yAxisG.call(d3.axisLeft(newY).ticks(5, "~s"));
        
        plotG.selectAll("circle")
            .attr("cx", d => newX(d.metrics[xSel.property("value")]))
            .attr("cy", d => newY(d.metrics[ySel.property("value")]));
    }

    // render
    function rerender() {
        rootG.call(zoom.transform, d3.zoomIdentity); 

        const xKey = xSel.property("value");
        const yKey = ySel.property("value");
        
        const selectedMetrics = checksDiv.selectAll("input:checked").nodes().map(n => n.value);
        if (selectedMetrics.length === 0) return;

        const validData = artists.filter(d => d.metrics[xKey] > 0 && d.metrics[yKey] > 0);

        xScale.domain(d3.extent(validData, d => d.metrics[xKey])).nice();
        yScale.domain(d3.extent(validData, d => d.metrics[yKey])).nice();

        xAxisG.transition().duration(500).call(d3.axisBottom(xScale).ticks(5, "~s"));
        yAxisG.transition().duration(500).call(d3.axisLeft(yScale).ticks(5, "~s"));
        
        xLabel.text(xKey);
        yLabel.text(yKey);

        validData.forEach(d => {
            const vals = selectedMetrics.map(k => Math.log1p(d.metrics[k] || 0));
            d.influence = d3.mean(vals);
            const dev = d3.deviation(vals) || 0;
            d.rawDev = dev; 
        });

        const maxDev = d3.max(validData, d => d.rawDev) || 1;
        validData.forEach(d => d.stability = 1 - (d.rawDev / maxDev));

        const rScale = d3.scaleLinear().domain(d3.extent(validData, d => d.influence)).range([4, 15]);

        const circles = plotG.selectAll("circle")
            .data(validData, d => d.artist);

        circles.join(
            enter => enter.append("circle")
                .attr("cx", d => xScale(d.metrics[xKey]))
                .attr("cy", d => yScale(d.metrics[yKey]))
                .attr("r", 0)
                .attr("opacity", 0.7)
                .attr("stroke", "#333")
                .attr("stroke-width", 0.5)
                .call(enter => enter.transition().duration(500)
                    .attr("r", d => rScale(d.influence))
                    .attr("fill", d => colorScale(d.stability))),
            
            update => update.transition().duration(500)
                .attr("cx", d => xScale(d.metrics[xKey]))
                .attr("cy", d => yScale(d.metrics[yKey]))
                .attr("r", d => rScale(d.influence))
                .attr("fill", d => colorScale(d.stability)),
            
            exit => exit.transition().duration(200).attr("r", 0).remove()
        )
        // tooltip
        .on("mouseover", function(event, d) {
            plotG.selectAll("circle").transition().duration(200).attr("opacity", 0.2);

            d3.select(this)
                .transition().duration(200)
                .attr("opacity", 1)
                .attr("r", 20) 
                .attr("stroke", "black")
                .attr("stroke-width", 3);

            tooltip.transition().duration(200).style("opacity", 0.9);
            const fmt = d3.format(",");

            tooltip.html(`
                <strong>${d.artist}</strong><br>
                <hr style="margin: 5px 0; border: 0; border-top: 1px solid rgba(255,255,255,0.3);">
                <span style="color:#ccc">X (${xKey}):</span> <strong>${fmt(d.metrics[xKey])}</strong><br>
                <span style="color:#ccc">Y (${yKey}):</span> <strong>${fmt(d.metrics[yKey])}</strong><br>
                <span style="color:#ccc">Influence:</span> <strong>${d.influence.toFixed(1)}</strong><br>
                <span style="color:#ccc">Stability:</span> <strong>${(d.stability * 100).toFixed(0)}%</strong>
                <hr style="margin: 5px 0; border: 0; border-top: 1px solid rgba(255,255,255,0.3);">
                <span style="color:#ccc">Spotify:</span> <strong>${fmt(d.metrics["Spotify"] || 0)}</strong><br>
                <span style="color:#ccc">TikTok:</span> <strong>${fmt(d.metrics["TikTok"] || 0)}</strong><br>
                <span style="color:#ccc">Soundcloud:</span> <strong>${fmt(d.metrics["Soundcloud"] || 0)}</strong>
            `)
            .style("left", (event.pageX + 15) + "px")
            .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function(event, d) {
            plotG.selectAll("circle")
                .transition().duration(200)
                .attr("opacity", 0.7)
                .attr("r", d => rScale(d.influence))
                .attr("stroke", "#333")
                .attr("stroke-width", 0.5);
            tooltip.transition().duration(200).style("opacity", 0);
        });
    }

    rerender();
}