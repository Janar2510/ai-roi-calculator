import React from 'react';

interface Point {
  x: number;
  y: number;
}

interface ROIChartProps {
  data: Point[];
  highlightX: number;
  highlightY: number;
  xAxisLabel: string;
  yAxisLabel: string;
}

export const ROIChart: React.FC<ROIChartProps> = ({ data, highlightX, highlightY, xAxisLabel, yAxisLabel }) => {
  if (!data || data.length === 0) {
    return null;
  }

  const width = 500;
  const height = 250;
  const padding = { top: 20, right: 30, bottom: 40, left: 50 };

  const boundedWidth = width - padding.left - padding.right;
  const boundedHeight = height - padding.top - padding.bottom;

  const yValues = data.map(d => d.y).filter(y => isFinite(y));
  const xValues = data.map(d => d.x);

  if (yValues.length < 2) {
    return (
      <div className="flex items-center justify-center w-full h-[250px] text-slate-500 dark:text-slate-400">
          Not enough data to display chart.
      </div>
    );
  }

  const minY = Math.min(...yValues);
  const maxY = Math.max(...yValues);
  const minX = Math.min(...xValues);
  const maxX = Math.max(...xValues);
  
  let yDomainMin;
  let yDomainMax;

  // Dynamically set Y-axis domain to be well-proportioned
  if (minY === maxY) {
    // If the line is flat, create a reasonable range around the value.
    yDomainMin = minY - 10;
    yDomainMax = maxY + 10;
  } else {
    // Add a 10% buffer to the top and bottom of the range.
    const range = maxY - minY;
    yDomainMin = minY - range * 0.1;
    yDomainMax = maxY + range * 0.1;
  }
  
  const xScale = (x: number) => padding.left + ((x - minX) / (maxX - minX)) * boundedWidth;
  const yScale = (y: number) => padding.top + boundedHeight - (((y - yDomainMin) / (yDomainMax - yDomainMin)) * boundedHeight);
  
  const linePath = data
    .filter(d => isFinite(d.y))
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.x)} ${yScale(d.y)}`)
    .join(' ');

  const highlightPoint = isFinite(highlightY) ? { x: xScale(highlightX), y: yScale(highlightY) } : null;

  const formatYLabel = (value: number) => `${Math.round(value)}%`;

  return (
    <div className="w-full overflow-x-auto group">
      <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="text-slate-600 dark:text-slate-400 transition-all duration-300 ease-in-out group-hover:drop-shadow-[0_0_8px_rgba(99,102,241,0.5)] dark:group-hover:drop-shadow-[0_0_8px_rgba(129,140,248,0.4)]">
        {/* Y-Axis */}
        <line x1={padding.left} y1={padding.top} x2={padding.left} y2={padding.top + boundedHeight} className="stroke-current text-slate-300 dark:text-slate-600" />
        <text x={padding.left - 15} y={padding.top + boundedHeight / 2} textAnchor="middle" transform={`rotate(-90, ${padding.left - 15}, ${padding.top + boundedHeight / 2})`} className="text-xs fill-current">{yAxisLabel}</text>
        <text x={padding.left - 8} y={padding.top} textAnchor="end" alignmentBaseline="middle" className="text-xs fill-current">{formatYLabel(yDomainMax)}</text>
        <text x={padding.left - 8} y={padding.top + boundedHeight} textAnchor="end" alignmentBaseline="middle" className="text-xs fill-current">{formatYLabel(yDomainMin)}</text>

        {/* X-Axis */}
        <line x1={padding.left} y1={padding.top + boundedHeight} x2={padding.left + boundedWidth} y2={padding.top + boundedHeight} className="stroke-current text-slate-300 dark:text-slate-600" />
        <text x={padding.left + boundedWidth / 2} y={height - 5} textAnchor="middle" className="text-xs fill-current">{xAxisLabel}</text>
        <text x={padding.left} y={height - padding.bottom + 15} textAnchor="start" className="text-xs fill-current">0%</text>
        <text x={padding.left + boundedWidth} y={height - padding.bottom + 15} textAnchor="end" className="text-xs fill-current">100%</text>

        {/* Line */}
        <path d={linePath} fill="none" className="stroke-indigo-500" strokeWidth="2" />

        {/* Highlight Point */}
        {highlightPoint && (
          <>
            <circle cx={highlightPoint.x} cy={highlightPoint.y} r="5" className="fill-indigo-600 stroke-2 stroke-white dark:stroke-slate-800" />
            <circle cx={highlightPoint.x} cy={highlightPoint.y} r="8" className="fill-indigo-600/30" />
          </>
        )}
      </svg>
    </div>
  );
};