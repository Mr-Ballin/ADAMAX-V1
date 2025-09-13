"use client";

import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend);

interface FundDistributionChartProps {
  size?: number;
}

export default function FundDistributionChart({ size = 400 }: FundDistributionChartProps) {
  const data = {
    labels: [
      'Prize Winner/s',
      'Guaranteed Prizes',
      'Cardano Treasury',
      'Future Development'
    ],
    datasets: [
      {
        data: [75, 12.5, 10, 2.5],
        backgroundColor: [
          '#60a5fa', // Primary blue for prize winners (largest segment)
          '#3b82f6', // Secondary blue for guaranteed prizes
          '#1d4ed8', // Darker blue for Cardano Treasury
          '#10b981'  // Green for future development
        ],
        borderColor: [
          '#60a5fa',
          '#3b82f6',
          '#1d4ed8',
          '#10b981'
        ],
        borderWidth: 2,
        hoverBorderWidth: 3,
        hoverBorderColor: '#ffffff'
      }
    ]
  };

  const options: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#d1d5db',
          font: {
            size: 14,
            family: 'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
          },
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#ffffff',
        bodyColor: '#d1d5db',
        borderColor: '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed;
            return `${label}: ${value}%`;
          }
        }
      }
    },
    elements: {
      arc: {
        borderWidth: 2
      }
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000
    }
  };

  return (
    <div style={{ 
      width: '100%', 
      height: `${size}px`,
      position: 'relative'
    }}>
      <Pie data={data} options={options} />
    </div>
  );
}
