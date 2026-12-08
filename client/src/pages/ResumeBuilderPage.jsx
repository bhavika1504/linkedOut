import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function ResumeBuilderPage({ notify }) {
  const [twin, setTwin] = useState(null);
  useEffect(() => {
    api.getMyCareerTwin().then((res) => setTwin(res.data)).catch((err) => notify(err.message, 'error'));
  }, []);
  if (!twin) return <div className='section container'>Loading Resume Builder...</div>;
  return <div className='section container'><h1>ATS Resume Preview — {twin.personal?.fullName}</h1></div>;
}
