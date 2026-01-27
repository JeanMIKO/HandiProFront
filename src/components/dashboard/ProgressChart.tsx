import React from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts'
import { cn } from '@/utils/helpers'

interface ProgressData {
  date: string
  value: number
}

interface ProgressChartProps {
  data: ProgressData[]
  type?: 'line' | 'bar'
  title?: string
  description?: string
  color?: string
  className?: string
  height?: number
  showGrid?: boolean
  showTooltip?: boolean
  showLegend?: boolean
}

const ProgressChart: React.FC<ProgressChartProps> = ({
  data,
  type = 'line',
  title,
  description,
  color = '#3b82f6',
  className,
  height = 300,
  showGrid = true,
  showTooltip = true,
  showLegend = false,
}) => {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      month: 'short',
      day: 'numeric',
    })
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {formatDate(label)}
          </p>
          <p className="text-sm" style={{ color }}>
            {payload[0].value}%
          </p>
        </div>
      )
    }
    return null
  }

  const ChartComponent = type === 'line' ? LineChart : BarChart

  return (
    <div className={cn('bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6', className)}>
      {(title || description) && (
        <div className="mb-6">
          {title && (
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {description}
            </p>
          )}
        </div>
      )}
      
      <ResponsiveContainer width="100%" height={height}>
        <ChartComponent data={data}>
          {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#374151" />}
          <XAxis
            dataKey="date"
            tickFormatter={formatDate}
            stroke="#9CA3AF"
            fontSize={12}
          />
          <YAxis
            stroke="#9CA3AF"
            fontSize={12}
            tickFormatter={(value) => `${value}%`}
          />
          {showTooltip && <Tooltip content={<CustomTooltip />} />}
          {showLegend && <Legend />}
          
          {type === 'line' ? (
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              dot={{ stroke: color, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
          ) : (
            <Bar dataKey="value">
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={color}
                  opacity={entry.value / 100}
                />
              ))}
            </Bar>
          )}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  )
}

export default ProgressChart