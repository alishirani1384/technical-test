// src/components/Chart.tsx
import React, { useRef, useEffect } from 'react';
import * as d3 from 'd3';
import { type DataPoint } from '../types';

interface ChartProps {
  title: string;
  data: DataPoint[];
}


const isMultiSeriesDataPoint = (d: DataPoint): d is [number, (number | null)[]] => {
  return Array.isArray(d[1]);
};

const Chart: React.FC<ChartProps> = ({ title, data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    
    if (!data || data.length === 0 || !svgRef.current) {
      return;
    }

    
    const cleanData = data.filter(d => d && d[0] != null && d[1] != null);
    if (cleanData.length === 0) {
      return;
    }

    const isMultiSeries = cleanData.some(isMultiSeriesDataPoint);

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 30, bottom: 40, left: 50 };
    const width = 800 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const chart = svg
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    
    const xScale = d3.scaleLinear()
      .domain(d3.extent(cleanData, d => d[0]) as [number, number])
      .range([0, width]);

    
    const allYValues = cleanData.flatMap(d => {
      if (isMultiSeriesDataPoint(d)) {
        return d[1].filter((val): val is number => val !== null);
      }
      return d[1] !== null ? [d[1] as number] : [];
    });

    if (allYValues.length === 0) {
      return; 
    }

    const yDomain = d3.extent(allYValues) as [number, number];

    const yScale = d3.scaleLinear()
      .domain(yDomain).nice()
      .range([height, 0]);

    
    chart.append('g')
      .attr('transform', `translate(0, ${height})`)
      .call(d3.axisBottom(xScale));
      
    chart.append('g')
      .call(d3.axisLeft(yScale));

    
    if (isMultiSeries) {
      const colors = ['blue', 'green', 'red'];
      const seriesCount = cleanData.reduce((max, d) => 
        isMultiSeriesDataPoint(d) ? Math.max(max, d[1].length) : max, 0);

      for (let i = 0; i < seriesCount; i++) {
        const line = d3.line<DataPoint>()
          .x(d => xScale(d[0]))
          .y(d => yScale((d[1] as (number | null)[])[i]!))
          .defined(d => isMultiSeriesDataPoint(d) && d[1][i] !== null);

        chart.append('path')
          .datum(cleanData)
          .attr('fill', 'none')
          .attr('stroke', colors[i % colors.length])
          .attr('stroke-width', 2)
          .attr('d', line);
      }
    } else {
      
      const line = d3.line<DataPoint>()
        .x(d => xScale(d[0]))
        .y(d => yScale(d[1] as number))
        .defined(d => d[1] !== null);

      chart.append('path')
        .datum(cleanData)
        .attr('class', 'line') 
        .attr('d', line);
    }
  }, [data, title]); 

  return (
    <div className="chart-container">
      <h2>{title}</h2>
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default Chart;