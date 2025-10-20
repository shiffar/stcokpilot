import React, { ReactNode, useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';

interface ChartCardProps<T> {
  title:string;
  data:T[];
  type:'line' | 'bar';
  config:{
    dataKeyX:string;
    lines?:{ dataKey:string; stroke:string; }[];
    bars?:{ dataKey:string; fill?:string; fillByData?: (entry: T) => string; }[];
    isDark?:boolean;
  };
}

const ChartCard = <T extends object,>({ title, data, type, config }: ChartCardProps<T>) => {
  const ChartComponent = type === 'line' ? LineChart : BarChart;
  const { isDark } = config;
  const [visibility, setVisibility] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    const initialVisibility: { [key: string]: boolean } = {};
    config.lines?.forEach(line => {
      initialVisibility[line.dataKey] = true;
    });
    config.bars?.forEach(bar => {
      initialVisibility[bar.dataKey] = true;
    });
    setVisibility(initialVisibility);
  }, [config.lines, config.bars]);

  const handleLegendClick = (data: any) => {
    const { dataKey } = data;
    setVisibility(prev => ({
      ...prev,
      [dataKey]: !prev[dataKey]
    }));
  };

  const tickColor = isDark ? '#94a3b8' : '#475569'; // slate-400 or slate-600
  const gridColor = isDark ? '#334155' : '#e2e8f0'; // slate-700 or slate-200
  const tooltipBg = isDark ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.6)';
  const tooltipBorder = isDark ? '#334155' : '#e2e8f0'; // slate-700 or slate-200

  const renderLegendText = (value: string, entry: any) => {
    const { dataKey } = entry;
    const color = isDark ? '#e2e8f0' : '#334155';
    const inactiveColor = isDark ? '#64748b' : '#94a3b8';
    const isActive = visibility[dataKey as string];

    return (
      <span style={{ color: isActive ? color : inactiveColor, cursor: 'pointer' }}>
        {value}
      </span>
    );
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-800/70 p-4 rounded-xl shadow-glass mt-4 border border-white/20 dark:border-slate-300/10">
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">{title}</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <ChartComponent data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey={config.dataKeyX} tick={{ fontSize: 12, fill: tickColor }} axisLine={{ stroke: gridColor }} tickLine={{ stroke: gridColor }}/>
            <YAxis tick={{ fontSize: 12, fill: tickColor }} axisLine={{ stroke: gridColor }} tickLine={{ stroke: gridColor }}/>
            <Tooltip 
              cursor={{ fill: isDark ? 'rgba(148, 163, 184, 0.1)' : 'rgba(203, 213, 225, 0.3)' }}
              contentStyle={{ 
                backgroundColor: tooltipBg, 
                border: `1px solid ${tooltipBorder}`, 
                borderRadius: '8px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                backdropFilter: 'blur(10px)',
              }}
              labelStyle={{ color: tickColor, marginBottom: '4px' }}
            />
            <Legend 
              wrapperStyle={{fontSize: "12px", color: tickColor, paddingTop: '10px'}}
              onClick={handleLegendClick}
              formatter={renderLegendText}
            />
            {type === 'line' && config.lines?.map(line => (
              <Line key={line.dataKey} hide={!visibility[line.dataKey]} type="monotone" dataKey={line.dataKey} stroke={line.stroke} strokeWidth={2} dot={{r: 4, fill: line.stroke}} activeDot={{ r: 6, strokeWidth: 2 }}/>
            ))}
            {type === 'bar' && config.bars?.map(bar => (
              <Bar key={bar.dataKey} hide={!visibility[bar.dataKey]} dataKey={bar.dataKey} fill={bar.fill} radius={[4, 4, 0, 0]}>
                {bar.fillByData && data.map((entry: T, index) => (
                  <Cell key={`cell-${index}`} fill={bar.fillByData!(entry)} />
                ))}
              </Bar>
            ))}
          </ChartComponent>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ChartCard;