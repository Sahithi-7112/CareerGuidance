export default function TwelfthPaths() {
  const sections = [
    {
      title: 'Step 2: Courses After Entrance Exams',
      items: [
        { head: 'Engineering & Technology', bullets: ['B.Tech / B.E. in CSE, ECE, Mechanical, Civil, AI/ML, Robotics, Data Science'] },
        { head: 'Architecture & Design', bullets: ['B.Arch', 'B.Des', 'BFA'] },
        { head: 'Research & Sciences', bullets: ['B.Sc. (Maths, Physics, Chemistry, Data Science, Statistics)', 'Integrated BS-MS', 'B.Stat', 'B.Math'] },
        { head: 'Defence', bullets: ['B.Sc. Military Science', 'Naval Engineering', 'NDA Training', 'Merchant Navy Programs'] },
        { head: 'Law / Management', bullets: ['BA LLB', 'BBA', 'Integrated MBA'] },
        { head: 'Study Abroad', bullets: ['BS (Engineering, Sciences, Finance, Business)'] }
      ]
    },
    {
      title: 'Step 3: Postgraduate Options',
      items: [
        { head: 'Engineering', bullets: ['M.Tech (GATE)', 'MBA (CAT, GMAT)', 'MS (Abroad)'] },
        { head: 'Architecture & Design', bullets: ['M.Arch', 'M.Des', 'MFA'] },
        { head: 'Research & Sciences', bullets: ['M.Sc.', 'Integrated PhD (IISc, IIT, abroad)'] },
        { head: 'Defence', bullets: ['Higher Ranks (CDS, AFCAT exams)'] },
        { head: 'Law / Management', bullets: ['LLM', 'MBA', 'UPSC'] },
        { head: 'Study Abroad', bullets: ['Masters (MS, MBA, PhD)'] }
      ]
    },
    {
      title: 'Step 4: Final Career Outcomes',
      items: [
        { head: 'Engineering', bullets: ['Software Engineer', 'Data Scientist', 'Civil Engineer', 'AI/ML Expert'] },
        { head: 'Architecture & Design', bullets: ['Architect', 'Designer', 'Animator', 'UX/UI Specialist'] },
        { head: 'Research & Sciences', bullets: ['Scientist', 'Researcher', 'Professor'] },
        { head: 'Defence', bullets: ['Army/Navy/Airforce Officer', 'Merchant Navy Officer'] },
        { head: 'Law / Management', bullets: ['Lawyer', 'Judge', 'Corporate Manager', 'Entrepreneur'] },
        { head: 'Study Abroad', bullets: ['Global career in Tech, Research, Business'] }
      ]
    }
  ]

  return (
    <div>
      <h1>12th → Courses, Postgrad, Careers</h1>
      <p style={{ color: '#666' }}>High-level visual maps of choices after 12th.</p>

      {sections.map((sec) => (
        <div key={sec.title} style={{ marginTop: 24 }}>
          <h2>{sec.title}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
            {sec.items.map((node) => (
              <div key={node.head} style={{ background: '#0f172a', borderRadius: 8, padding: 16 }}>
                <div style={{ color: '#93c5fd', fontWeight: 'bold', marginBottom: 8 }}>{node.head}</div>
                <svg width="100%" height={Math.max(80, node.bullets.length * 24)}>
                  {node.bullets.map((b, i) => (
                    <g key={b}>
                      <circle cx={16} cy={20 + i * 24} r={5} fill="#38bdf8" />
                      <line x1={22} y1={20 + i * 24} x2={60} y2={20 + i * 24} stroke="#38bdf8" strokeWidth={2} />
                      <text x={66} y={24 + i * 24} fill="#e2e8f0" fontSize="14">{b}</text>
                    </g>
                  ))}
                </svg>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
