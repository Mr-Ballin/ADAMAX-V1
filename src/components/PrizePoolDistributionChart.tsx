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

interface PrizePoolDistributionChartProps {
  size?: number;
}

export default function PrizePoolDistributionChart({ size = 400 }: PrizePoolDistributionChartProps) {
  const data = {
    labels: [
      'JP (6 Numbers)',
      '5 Numbers',
      '4 Numbers', 
      '3 Numbers'
    ],
    datasets: [
      {
        data: [70, 15, 10, 5], // 70%, 15%, 10%, 5% of the 75% winners portion
        backgroundColor: [
          '#fbbf24', // Gold for jackpot (highest prize)
          '#60a5fa', // Primary blue for 5 numbers
          '#3b82f6', // Secondary blue for 4 numbers
          '#1d4ed8'  // Darker blue for 3 numbers
        ],
        borderColor: [
          '#fbbf24',
          '#60a5fa',
          '#3b82f6',
          '#1d4ed8'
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
            // Show the percentage of the total 75% winners portion
            const totalPercentage = (value * 0.75).toFixed(1);
            return `${label}: ${value}% (${totalPercentage}% of Total Pool)`;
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
