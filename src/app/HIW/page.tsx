"use client";

import { Button } from "@heroui/react";
import Header from "../../components/Header";
import FundDistributionChart from "../../components/FundDistributionChart";
import PrizePoolDistributionChart from "../../components/PrizePoolDistributionChart";

export default function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Connect Your Wallet",
      description: "Connect your Cardano wallet (Nami, Eternl, or any compatible wallet) to get started with ADAMAX lottery.",
      icon: "🔗"
    },
    {
      number: "02", 
      title: "Choose Your Numbers",
      description: "Select 6 numbers from 1 to 49, or use Quick Pick for random selection. Each ticket costs 10 ADA.",
      icon: "🎯"
    },
    {
      number: "03",
      title: "Purchase Tickets",
      description: "Confirm your transaction through your wallet. Your ticket numbers are recorded on the Cardano blockchain via Minted RFT's.",
      icon: "🎫"
    },
    {
      number: "04",
      title: "Weekly Draws",
      description: "Draws happen every 7 days using verifiable random functions (VRF) for complete transparency.",
      icon: "🎲"
    },
    {
      number: "05",
      title: "Win & Get Paid",
      description: "Winners are automatically paid through smart contracts. No waiting, instant claimable payouts!",
      icon: "💰"
    },
    {
      number: "06",
      title: "Prize Distribution",
      description: "Winnings are split evenly among all winning ticket/s held by holders for each tier of matching numbers achieved.",
      icon: "🏆"
    }
  ];

  const prizes = [
    {
      match: "6 Numbers",
      prize: "Jackpot",
      odds: "1 in 13,983,816",
      description: "Match all 6 numbers to win the full jackpot"
    },
    {
      match: "5 Numbers",
      prize: "15% of Prize Pool",
      odds: "1 in 54,201",
      description: "Match 5 out of 6 numbers"
    },
    {
      match: "4 Numbers", 
      prize: "10% of Prize Pool",
      odds: "1 in 1,032",
      description: "Match 4 out of 6 numbers"
    },
    {
      match: "3 Numbers",
      prize: "5% of Prize Pool",
      odds: "1 in 57",
      description: "Match 3 out of 6 numbers"
    }
  ];

  const features = [
    {
      title: "Provably Fair",
      description: "All draws use Cardano's verifiable random functions (VRF) ensuring complete transparency and fairness.",
      icon: "⚖️"
    },
    {
      title: "Instant Payouts",
      description: "Smart contracts automatically distribute winnings immediately after each draw - no waiting periods.",
      icon: "⚡"
    },
    {
      title: "Decentralized",
      description: "No central authority controls the lottery. Everything runs on Cardano blockchain smart contracts.",
      icon: "🌐"
    },
    {
      title: "Low Fees",
      description: "Minimal transaction fees thanks to Cardano's efficient blockchain technology.",
      icon: "💎"
    },
    {
      title: "Weekly Draws",
      description: "New opportunities to win every single week with consistent weekly draw intervals.",
      icon: "📅"
    },
    {
      title: "Transparent",
      description: "All transactions, draws, and payouts are publicly verifiable on the Cardano blockchain.",
      icon: "🔍"
    }
  ];

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #000000 0%, #111827 100%)' }}>
      <Header />
      
      <main style={{ paddingTop: '100px', paddingBottom: '50px' }}>
        <div style={{ 
          maxWidth: '1200px', 
          margin: '0 auto', 
          padding: '0 20px'
        }}>
          {/* Page Header */}
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h1 style={{ 
              fontSize: 'clamp(2rem, 5vw, 3rem)', 
              fontWeight: 'bold', 
              color: 'white',
              marginBottom: '1rem'
            }}>
              How ADAMAX Works
            </h1>
            <p style={{ 
              fontSize: '1.2rem', 
              color: '#d1d5db',
              maxWidth: '700px',
              margin: '0 auto',
              lineHeight: '1.6'
            }}>
              The first truly decentralized lottery on Cardano blockchain. 
              Transparent, secure, and with instant payouts powered by smart contracts.
            </p>
          </div>

          {/* How to Play Steps */}
          <section style={{ marginBottom: '5rem' }}>
            <h2 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              color: 'white',
              textAlign: 'center',
              marginBottom: '3rem'
            }}>
              How to Play
            </h2>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem'
            }}>
              {steps.map((step, index) => (
                <div key={index} style={{ 
                  border: '1px solid #374151',
                  borderRadius: '16px',
                  padding: '2rem',
                  background: 'rgba(17, 24, 39, 0.5)',
                  backdropFilter: 'blur(8px)',
                  position: 'relative'
                }}>
                  <div style={{ 
                    fontSize: '3rem',
                    marginBottom: '1rem'
                  }}>
                    {step.icon}
                  </div>
                  <div style={{ 
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    background: '#60a5fa',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '20px',
                    fontWeight: 'bold',
                    fontSize: '0.9rem'
                  }}>
                    {step.number}
                  </div>
                  <h3 style={{ 
                    fontSize: '1.3rem', 
                    fontWeight: 'bold', 
                    color: 'white',
                    marginBottom: '1rem'
                  }}>
                    {step.title}
                  </h3>
                  <p style={{ 
                    color: '#d1d5db',
                    lineHeight: '1.6'
                  }}>
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Prize Structure */}
          <section style={{ marginBottom: '5rem' }}>
            <h2 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              color: 'white',
              textAlign: 'center',
              marginBottom: '3rem'
            }}>
              Prize Structure
            </h2>

            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '16px',
              background: 'rgba(17, 24, 39, 0.5)',
              backdropFilter: 'blur(8px)',
              overflow: 'hidden'
            }}>
              <div style={{ 
                padding: '1.5rem',
                background: 'rgba(59, 130, 246, 0.1)',
                borderBottom: '1px solid #374151'
              }}>
                <h3 style={{ 
                  fontSize: '1.5rem', 
                  fontWeight: 'bold', 
                  color: '#60a5fa',
                  textAlign: 'center'
                }}>
                  Match Numbers & Win Prizes
                </h3>
              </div>

              {prizes.map((prize, index) => (
                <div key={index} style={{ 
                  padding: '2rem',
                  borderBottom: index < prizes.length - 1 ? '1px solid #374151' : 'none',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  gap: '2rem',
                  alignItems: 'center'
                }}>
                  <div>
                    <h4 style={{ 
                      fontSize: '1.2rem', 
                      fontWeight: 'bold', 
                      color: 'white',
                      marginBottom: '0.5rem'
                    }}>
                      {prize.match}
                    </h4>
                    <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>
                      {prize.description}
                    </p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ 
                      fontSize: '1.5rem', 
                      fontWeight: 'bold', 
                      color: index === 0 ? '#fbbf24' : '#60a5fa'
                    }}>
                      {prize.prize}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ 
                      color: '#d1d5db',
                      fontWeight: '500'
                    }}>
                      {prize.odds}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Fund Distribution */}
          <section style={{ marginBottom: '5rem' }}>
            <h2 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              color: 'white',
              textAlign: 'center',
              marginBottom: '3rem'
            }}>
              Fund Distribution
            </h2>

            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '16px',
              background: 'rgba(17, 24, 39, 0.5)',
              backdropFilter: 'blur(8px)',
              padding: '3rem'
            }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                gap: '3rem',
                alignItems: 'center'
              }}>
                {/* Chart */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <FundDistributionChart size={350} />
                </div>

                {/* Distribution Details */}
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  gap: '1.5rem'
                }}>
                  <h3 style={{ 
                    fontSize: '1.5rem', 
                    fontWeight: 'bold', 
                    color: '#60a5fa',
                    marginBottom: '1rem'
                  }}>
                    Where Your ADA Goes
                  </h3>

                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ 
                      width: '20px', 
                      height: '20px', 
                      backgroundColor: '#60a5fa',
                      borderRadius: '50%'
                    }}></div>
                    <div>
                      <p style={{ 
                        color: 'white', 
                        fontWeight: 'bold',
                        marginBottom: '0.25rem'
                      }}>
                        75% - Prize Winner/s
                      </p>
                      <p style={{ 
                        color: '#d1d5db', 
                        fontSize: '0.9rem'
                      }}>
                        Direct payouts to lottery winners
                      </p>
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ 
                      width: '20px', 
                      height: '20px', 
                      backgroundColor: '#3b82f6',
                      borderRadius: '50%'
                    }}></div>
                    <div>
                      <p style={{ 
                        color: 'white', 
                        fontWeight: 'bold',
                        marginBottom: '0.25rem'
                      }}>
                        12.5% - Guaranteed Prizes
                      </p>
                      <p style={{ 
                        color: '#d1d5db', 
                        fontSize: '0.9rem'
                      }}>
                        Guaranteed prize pool for consistent payouts
                      </p>
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ 
                      width: '20px', 
                      height: '20px', 
                      backgroundColor: '#1d4ed8',
                      borderRadius: '50%'
                    }}></div>
                    <div>
                      <p style={{ 
                        color: 'white', 
                        fontWeight: 'bold',
                        marginBottom: '0.25rem'
                      }}>
                        10% - Cardano Treasury
                      </p>
                      <p style={{ 
                        color: '#d1d5db', 
                        fontSize: '0.9rem'
                      }}>
                        Supporting Cardano ecosystem development
                      </p>
                    </div>
                  </div>



                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ 
                      width: '20px', 
                      height: '20px', 
                      backgroundColor: '#10b981',
                      borderRadius: '50%'
                    }}></div>
                    <div>
                      <p style={{ 
                        color: 'white', 
                        fontWeight: 'bold',
                        marginBottom: '0.25rem'
                      }}>
                        2.5% - Future Development
                      </p>
                      <p style={{ 
                        color: '#d1d5db', 
                        fontSize: '0.9rem'
                      }}>
                        Platform improvements and new features
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Prize Pool Distribution Section */}
          <section style={{ marginBottom: '4rem' }}>
            <h2 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              color: 'white',
              textAlign: 'center',
              marginBottom: '3rem'
            }}>
              Prize Pool Breakdown
            </h2>

            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '16px',
              background: 'rgba(17, 24, 39, 0.5)',
              backdropFilter: 'blur(8px)',
              padding: '3rem'
            }}>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
                gap: '3rem',
                alignItems: 'center'
              }}>
                {/* Chart */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                  <PrizePoolDistributionChart size={350} />
                </div>

                {/* Distribution Details */}
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  gap: '1.5rem'
                }}>
                  <h3 style={{ 
                    fontSize: '1.5rem', 
                    fontWeight: 'bold', 
                    color: '#60a5fa',
                    marginBottom: '1rem'
                  }}>
                    Prize Pool Distribution
                  </h3>
                  
                  <div style={{ 
                    background: 'rgba(59, 130, 246, 0.1)',
                    border: '1px solid #3b82f6',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    marginBottom: '1rem'
                  }}>
                    <div style={{ 
                      fontSize: '2rem', 
                      fontWeight: 'bold', 
                      color: '#fbbf24',
                      textAlign: 'center',
                      marginBottom: '0.5rem'
                    }}>
                      75%
                    </div>
                    <p style={{ 
                      color: '#d1d5db', 
                      fontSize: '0.9rem',
                      textAlign: 'center'
                    }}>
                      This is the percentage of the prize pool that accounts for the 75% of funds raised in that period
                    </p>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ 
                      width: '20px', 
                      height: '20px', 
                      backgroundColor: '#fbbf24',
                      borderRadius: '50%'
                    }}></div>
                    <div>
                      <p style={{ 
                        color: 'white', 
                        fontWeight: 'bold',
                        marginBottom: '0.25rem'
                      }}>
                        70% - JP (6 Numbers)
                      </p>
                      <p style={{ 
                        color: '#d1d5db', 
                        fontSize: '0.9rem'
                      }}>
                        Jackpot prize for matching all 6 numbers
                      </p>
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ 
                      width: '20px', 
                      height: '20px', 
                      backgroundColor: '#60a5fa',
                      borderRadius: '50%'
                    }}></div>
                    <div>
                      <p style={{ 
                        color: 'white', 
                        fontWeight: 'bold',
                        marginBottom: '0.25rem'
                      }}>
                        15% - 5 Numbers
                      </p>
                      <p style={{ 
                        color: '#d1d5db', 
                        fontSize: '0.9rem'
                      }}>
                        Prize for matching 5 out of 6 numbers
                      </p>
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ 
                      width: '20px', 
                      height: '20px', 
                      backgroundColor: '#3b82f6',
                      borderRadius: '50%'
                    }}></div>
                    <div>
                      <p style={{ 
                        color: 'white', 
                        fontWeight: 'bold',
                        marginBottom: '0.25rem'
                      }}>
                        10% - 4 Numbers
                      </p>
                      <p style={{ 
                        color: '#d1d5db', 
                        fontSize: '0.9rem'
                      }}>
                        Prize for matching 4 out of 6 numbers
                      </p>
                    </div>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    gap: '1rem'
                  }}>
                    <div style={{ 
                      width: '20px', 
                      height: '20px', 
                      backgroundColor: '#1d4ed8',
                      borderRadius: '50%'
                    }}></div>
                    <div>
                      <p style={{ 
                        color: 'white', 
                        fontWeight: 'bold',
                        marginBottom: '0.25rem'
                      }}>
                        5% - 3 Numbers
                      </p>
                      <p style={{ 
                        color: '#d1d5db', 
                        fontSize: '0.9rem'
                      }}>
                        Prize for matching 3 out of 6 numbers
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Key Features */}
          <section style={{ marginBottom: '4rem' }}>
            <h2 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              color: 'white',
              textAlign: 'center',
              marginBottom: '3rem'
            }}>
              Why Choose ADAMAX?
            </h2>

            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
              gap: '2rem'
            }}>
              {features.map((feature, index) => (
                <div key={index} style={{ 
                  border: '1px solid #374151',
                  borderRadius: '12px',
                  padding: '2rem',
                  background: 'rgba(17, 24, 39, 0.3)',
                  textAlign: 'center'
                }}>
                  <div style={{ 
                    fontSize: '2.5rem',
                    marginBottom: '1rem'
                  }}>
                    {feature.icon}
                  </div>
                  <h3 style={{ 
                    fontSize: '1.3rem', 
                    fontWeight: 'bold', 
                    color: 'white',
                    marginBottom: '1rem'
                  }}>
                    {feature.title}
                  </h3>
                  <p style={{ 
                    color: '#d1d5db',
                    lineHeight: '1.6'
                  }}>
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ Section */}
          <section style={{ marginBottom: '4rem' }}>
            <h2 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              color: 'white',
              textAlign: 'center',
              marginBottom: '3rem'
            }}>
              Frequently Asked Questions
            </h2>

            <div style={{ 
              border: '1px solid #374151',
              borderRadius: '16px',
              background: 'rgba(17, 24, 39, 0.5)',
              backdropFilter: 'blur(8px)',
              padding: '2rem'
            }}>
              <div style={{ 
                display: 'grid', 
                gap: '2rem'
              }}>
                <div>
                  <h3 style={{ 
                    fontSize: '1.2rem', 
                    fontWeight: 'bold', 
                    color: '#60a5fa',
                    marginBottom: '0.5rem'
                  }}>
                    When do draws happen?
                  </h3>
                  <p style={{ color: '#d1d5db' }}>
                    Draws occur every 7 days automatically through smart contracts. The exact time is displayed on the main page.
                  </p>
                </div>

                <div>
                  <h3 style={{ 
                    fontSize: '1.2rem', 
                    fontWeight: 'bold', 
                    color: '#60a5fa',
                    marginBottom: '0.5rem'
                  }}>
                    How are winners determined?
                  </h3>
                  <p style={{ color: '#d1d5db' }}>
                    Winners are determined using Cardano's Verifiable Random Function (VRF), ensuring complete transparency and fairness. No one can manipulate the results.
                  </p>
                </div>

                <div>
                  <h3 style={{ 
                    fontSize: '1.2rem', 
                    fontWeight: 'bold', 
                    color: '#60a5fa',
                    marginBottom: '0.5rem'
                  }}>
                    How do I claim my winnings?
                  </h3>
                  <p style={{ color: '#d1d5db' }}>
                    Connect your wallet to the claim page to check your purchased tickets against winning numbers. If you have winning tickets, you can claim your prizes directly through our secure smart contract system.
                  </p>
                </div>

                                 <div>
                   <h3 style={{ 
                     fontSize: '1.2rem', 
                     fontWeight: 'bold', 
                     color: '#60a5fa',
                     marginBottom: '0.5rem'
                   }}>
                     What wallets are supported?
                   </h3>
                   <p style={{ color: '#d1d5db' }}>
                     ADAMAX supports all major Cardano wallets including Nami, Eternl, Flint, and any CIP-30 compatible wallet.
                   </p>
                 </div>

                 <div>
                   <h3 style={{ 
                     fontSize: '1.2rem', 
                     fontWeight: 'bold', 
                     color: '#60a5fa',
                     marginBottom: '0.5rem'
                   }}>
                     What happens to unwon prize amounts?
                   </h3>
                   <p style={{ color: '#d1d5db' }}>
                     This is a progressive lottery system. Any unwon prize amounts from each draw are automatically rolled over and transferred to the next round's prize pot, creating bigger jackpots and more exciting opportunities to win.
                   </p>
                 </div>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <div style={{ 
            textAlign: 'center',
            padding: '3rem',
            border: '2px solid #60a5fa',
            borderRadius: '16px',
            background: 'rgba(59, 130, 246, 0.1)'
          }}>
            <h3 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              color: 'white',
              marginBottom: '1rem'
            }}>
              Ready to Play?
            </h3>
            <p style={{ 
              color: '#d1d5db', 
              marginBottom: '2rem',
              fontSize: '1.1rem'
            }}>
              Join thousands of players on the Cardano blockchain lottery
            </p>
            <div style={{ 
              display: 'flex', 
              gap: '1rem', 
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}>
              <Button
                style={{
                  background: 'linear-gradient(to right, #3b82f6, #1d4ed8)',
                  color: 'white',
                  fontWeight: 'bold',
                  padding: '16px 32px',
                  fontSize: '1.1rem',
                  borderRadius: '12px'
                }}
              >
                Buy Tickets Now
              </Button>
              <Button
                variant="bordered"
                style={{
                  border: '2px solid #60a5fa',
                  color: '#60a5fa',
                  fontWeight: '600',
                  padding: '16px 32px',
                  fontSize: '1.1rem',
                  borderRadius: '12px',
                  background: 'transparent'
                }}
              >
                View Results
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
