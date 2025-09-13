"use client";

import { useState } from "react";
import { Button } from "@heroui/react";

interface DrawResult {
  drawId: string;
  date: string;
  winningNumbers: number[];
  jackpot: string;
  winners: {
    jackpot: number;
    match5: number;
    match4: number;
    match3: number;
  };
  totalTickets: number;
}

export default function LotteryResultsComponent() {

  // Mock data for demonstration
  const mockResults: DrawResult[] = [
    {
      drawId: "ADX-2024-001",
      date: "2024-01-15",
      winningNumbers: [7, 14, 23, 31, 42, 49],
      jackpot: "25,000",
      winners: { jackpot: 1, match5: 3, match4: 12, match3: 156 },
      totalTickets: 2847
    },
    {
      drawId: "ADX-2024-002",
      date: "2024-01-14",
      winningNumbers: [3, 18, 25, 33, 41, 47],
      jackpot: "22,500",
      winners: { jackpot: 0, match5: 2, match4: 18, match3: 203 },
      totalTickets: 3156
    },
    {
      drawId: "ADX-2024-003",
      date: "2024-01-13",
      winningNumbers: [9, 16, 27, 35, 44, 48],
      jackpot: "20,000",
      winners: { jackpot: 1, match5: 5, match4: 24, match3: 187 },
      totalTickets: 2934
    },
    {
      drawId: "ADX-2024-004",
      date: "2024-01-12",
      winningNumbers: [2, 11, 19, 28, 36, 45],
      jackpot: "18,750",
      winners: { jackpot: 0, match5: 1, match4: 15, match3: 142 },
      totalTickets: 2621
    },
    {
      drawId: "ADX-2024-005",
      date: "2024-01-11",
      winningNumbers: [5, 13, 22, 29, 38, 46],
      jackpot: "17,500",
      winners: { jackpot: 2, match5: 4, match4: 21, match3: 198 },
      totalTickets: 3087
    }
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const filteredResults = mockResults; // In real app, filter by selectedPeriod

  return (
    <div style={{ 
      maxWidth: '1200px', 
      margin: '0 auto', 
      padding: '0 20px'
    }}>
      {/* Section Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h2 style={{ 
          fontSize: 'clamp(1.5rem, 4vw, 2rem)', 
          fontWeight: 'bold', 
          color: 'white',
          marginBottom: '0.5rem'
        }}>
          Recent Lottery Results
        </h2>
        <p style={{ 
          fontSize: '1rem', 
          color: '#d1d5db',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          Check the latest winning numbers and results
        </p>
      </div>

      

      {/* Latest Draw Highlight */}
      {filteredResults.length > 0 && (
        <div style={{ 
          marginBottom: '2rem',
          border: '2px solid #60a5fa',
          borderRadius: '12px',
          padding: '1.5rem',
          background: 'rgba(59, 130, 246, 0.1)',
          backdropFilter: 'blur(8px)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <h3 style={{ 
              fontSize: '1.25rem', 
              fontWeight: 'bold', 
              color: '#60a5fa',
              marginBottom: '0.25rem'
            }}>
              Latest Draw - {filteredResults[0].drawId}
            </h3>
            <p style={{ color: '#d1d5db', fontSize: '0.9rem' }}>
              {formatDate(filteredResults[0].date)}
            </p>
          </div>

          {/* Winning Numbers */}
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <p style={{ 
              color: '#d1d5db', 
              marginBottom: '0.75rem',
              fontSize: '1rem',
              fontWeight: '600'
            }}>
              Winning Numbers:
            </p>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: '0.75rem',
              flexWrap: 'wrap'
            }}>
              {filteredResults[0].winningNumbers.map((number, index) => (
                <div key={index} style={{ 
                  background: 'linear-gradient(to bottom, #60a5fa, #3b82f6)',
                  color: 'white',
                  padding: '0.75rem',
                  borderRadius: '50%',
                  fontWeight: 'bold',
                  fontSize: '1rem',
                  minWidth: '50px',
                  minHeight: '50px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
                }}>
                  {number}
                </div>
              ))}
            </div>
          </div>

          {/* Prize Breakdown */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '0.75rem'
          }}>
            <div style={{ 
              textAlign: 'center',
              padding: '0.75rem',
              background: 'rgba(17, 24, 39, 0.5)',
              borderRadius: '6px'
            }}>
              <p style={{ color: '#fbbf24', fontWeight: 'bold', fontSize: '1.25rem' }}>
                ₳{filteredResults[0].jackpot}
              </p>
              <p style={{ color: '#d1d5db', fontSize: '0.8rem' }}>
                Jackpot ({filteredResults[0].winners.jackpot} winner{filteredResults[0].winners.jackpot !== 1 ? 's' : ''})
              </p>
            </div>
            <div style={{ 
              textAlign: 'center',
              padding: '0.75rem',
              background: 'rgba(17, 24, 39, 0.5)',
              borderRadius: '6px'
            }}>
              <p style={{ color: '#d1d5db', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                Match 5: {filteredResults[0].winners.match5} winners
              </p>
              <p style={{ color: '#d1d5db', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                Match 4: {filteredResults[0].winners.match4} winners
              </p>
              <p style={{ color: '#d1d5db', fontSize: '0.8rem' }}>
                Match 3: {filteredResults[0].winners.match3} winners
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Results Grid */}
      <div style={{ 
        border: '1px solid #374151',
        borderRadius: '12px',
        background: 'rgba(17, 24, 39, 0.5)',
        backdropFilter: 'blur(8px)',
        overflow: 'hidden'
      }}>
        <div style={{ 
          padding: '1rem',
          borderBottom: '1px solid #374151'
        }}>
          <h3 style={{ 
            fontSize: '1.25rem', 
            fontWeight: 'bold', 
            color: 'white'
          }}>
            Previous Draws
          </h3>
        </div>

        <div style={{ padding: '1rem' }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1rem'
          }}>
            {filteredResults.slice(1, 4).map((result) => (
              <div key={result.drawId} style={{ 
                padding: '1rem',
                background: 'rgba(31, 41, 55, 0.5)',
                borderRadius: '8px',
                border: '1px solid #374151'
              }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '0.75rem'
                }}>
                  <div>
                    <h4 style={{ 
                      color: 'white', 
                      fontWeight: 'bold',
                      marginBottom: '0.25rem',
                      fontSize: '0.9rem'
                    }}>
                      {result.drawId}
                    </h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                      {formatDate(result.date)}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ 
                      color: '#fbbf24', 
                      fontWeight: 'bold',
                      fontSize: '1rem'
                    }}>
                      ₳{result.jackpot}
                    </p>
                    <p style={{ color: '#9ca3af', fontSize: '0.75rem' }}>
                      {result.totalTickets} tickets
                    </p>
                  </div>
                </div>

                {/* Winning Numbers */}
                <div style={{ 
                  display: 'flex', 
                  gap: '0.25rem',
                  marginBottom: '0.75rem',
                  flexWrap: 'wrap'
                }}>
                  {result.winningNumbers.map((number, index) => (
                    <div key={index} style={{ 
                      background: '#374151',
                      color: 'white',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '4px',
                      fontWeight: 'bold',
                      minWidth: '25px',
                      textAlign: 'center',
                      fontSize: '0.8rem'
                    }}>
                      {number}
                    </div>
                  ))}
                </div>

                {/* Winners Summary */}
                <div style={{ 
                  display: 'flex', 
                  gap: '1rem',
                  fontSize: '0.75rem',
                  color: '#9ca3af'
                }}>
                  <span>J: {result.winners.jackpot}</span>
                  <span>5: {result.winners.match5}</span>
                  <span>4: {result.winners.match4}</span>
                  <span>3: {result.winners.match3}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* View All Results Button */}
      <div style={{ 
        textAlign: 'center',
        marginTop: '2rem'
      }}>
        <Button
          style={{
            background: 'linear-gradient(to right, #3b82f6, #1d4ed8)',
            color: 'white',
            fontWeight: '600',
            padding: '12px 24px',
            fontSize: '1rem',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.25)'
          }}
          onMouseEnter={(e) => {
            (e.target as HTMLElement).style.background = 'linear-gradient(to right, #1d4ed8, #1e40af)';
            (e.target as HTMLElement).style.boxShadow = '0 6px 20px 0 rgba(59, 130, 246, 0.4)';
          }}
          onMouseLeave={(e) => {
            (e.target as HTMLElement).style.background = 'linear-gradient(to right, #3b82f6, #1d4ed8)';
            (e.target as HTMLElement).style.boxShadow = '0 4px 14px 0 rgba(59, 130, 246, 0.25)';
          }}
        >
          View All Results
        </Button>
      </div>
    </div>
  );
}
