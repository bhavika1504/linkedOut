import React, { useEffect, useState } from 'react';
import { Trophy, Zap, CheckCircle2, Clock, Award } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatConsistentDate } from '../utils/dateTime';

export default function LeaderboardPage({ notify }) {
  const { user } = useAuth();
  const [rankings, setRankings] = useState([]);
  const [myHistory, setMyHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getLeaderboard(),
      user ? api.getMyAssessmentResults().catch(() => ({ data: [] })) : Promise.resolve({ data: [] })
    ])
      .then(([lbRes, histRes]) => {
        setRankings(lbRes.data || []);
        setMyHistory(histRes.data || []);
      })
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [user]);

  const renderMedal = (rank) => {
    if (rank === 1) return '🥇 1';
    if (rank === 2) return '🥈 2';
    if (rank === 3) return '🥉 3';
    return `#${rank}`;
  };

  return (
    <div className="section">
      <div className="container">
        <div style={{ marginBottom: '1.5rem' }}>
          <div className="flex-row" style={{ marginBottom: '0.3rem' }}>
            <Trophy size={24} color="var(--amber)" />
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>Global Skill Ranking</h1>
          </div>
          <p className="muted" style={{ fontSize: '0.9rem' }}>
            Inspired by CareerHub GlobalRanking — candidates ranked by verified skill points, accuracy, and completion speed.
          </p>
        </div>

        {loading ? (
          <p className="muted">Loading leaderboard...</p>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2rem' }}>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Candidate</th>
                    <th>Verified Skills</th>
                    <th>Avg Score</th>
                    <th>Speed</th>
                    <th>Total Points</th>
                  </tr>
                </thead>
                <tbody>
                  {rankings.map((entry) => {
                    const isMe = user && String(entry.userId) === String(user._id);
                    return (
                      <tr key={entry.userId} className={isMe ? 'highlight-row' : ''}>
                        <td style={{ fontWeight: 800, fontSize: '1rem' }}>{renderMedal(entry.rank)}</td>
                        <td>
                          <div style={{ fontWeight: 700 }}>
                            {entry.name} {isMe && <span className="badge badge-indigo">You</span>}
                          </div>
                          <div className="muted" style={{ fontSize: '0.78rem' }}>
                            {entry.headline}
                          </div>
                        </td>
                        <td>
                          <div className="flex-row">
                            {entry.verifiedSkills.map((sk) => (
                              <span key={sk} className="badge badge-emerald">
                                <CheckCircle2 size={11} /> {sk}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td>
                          <strong>{entry.avgPercentage}%</strong>
                        </td>
                        <td>
                          {entry.speedBadge ? (
                            <span className="badge badge-amber">
                              <Zap size={12} /> Lightning Fast
                            </span>
                          ) : entry.fastestDuration ? (
                            <span className="muted">{entry.fastestDuration}s</span>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td>
                          <span className="badge badge-indigo" style={{ fontSize: '0.84rem' }}>
                            {entry.totalPoints} pts
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {user && (
          <div className="card">
            <div className="flex-row" style={{ marginBottom: '1rem' }}>
              <Award size={20} color="var(--primary)" />
              <h2 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Your Assessment History</h2>
            </div>

            {myHistory.length === 0 ? (
              <p className="muted" style={{ fontSize: '0.88rem' }}>
                You haven&apos;t taken any skill assessments yet. Complete a quiz to appear on the leaderboard!
              </p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Skill Tag</th>
                      <th>Score</th>
                      <th>Percentage</th>
                      <th>Status</th>
                      <th>Duration</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myHistory.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <strong>{item.skillTag}</strong>
                        </td>
                        <td>
                          {item.score}/{item.totalQuestions}
                        </td>
                        <td>{item.percentage}%</td>
                        <td>
                          {item.passed ? (
                            <span className="badge badge-emerald">Passed &amp; Verified</span>
                          ) : (
                            <span className="badge badge-rose">Below Threshold</span>
                          )}
                        </td>
                        <td>
                          <span className="flex-row muted">
                            <Clock size={13} /> {item.durationSeconds ? `${item.durationSeconds}s` : 'N/A'}
                          </span>
                        </td>
                        <td className="muted">{formatConsistentDate(item.takenAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
