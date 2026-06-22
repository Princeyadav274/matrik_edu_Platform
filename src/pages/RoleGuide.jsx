import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  GraduationCap, 
  Briefcase, 
  CheckCircle, 
  BookOpen, 
  Video, 
  ShieldCheck, 
  DollarSign, 
  Calendar, 
  Code,
  ArrowRight,
  Sparkles,
  FileText
} from 'lucide-react';
import './RoleGuide.css';

export default function RoleGuide() {
  const { activeRole } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState(activeRole === 'expert' ? 'mentor' : (activeRole === 'student' ? 'tutor' : (activeRole || 'tutor')));

  useEffect(() => {
    if (activeRole) {
      setTab(activeRole === 'expert' ? 'mentor' : (activeRole === 'student' ? 'tutor' : activeRole));
    }
  }, [activeRole]);

  const handleTabChange = (newTab) => {
    setTab(newTab);
    navigate(`/guide/${newTab}`);
  };

  return (
    <div className="role-guide-page animate-fade-in">
      {/* Back to Home Link */}
      <Link to="/" className="guide-back-btn">
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div className="guide-header">
        <h1 className="guide-title gradient-text">Matrik Platform Guidelines & Procedures</h1>
        <p className="guide-subtitle">
          Find out exactly how to onboard, build courses, guide student projects, or review repositories on Matrik.
        </p>
      </div>

      {/* Role Tabs */}
      <div className="guide-tabs-container glass">
        {['tutor', 'mentor'].map((r) => (
          <button
            key={r}
            className={`guide-tab-btn ${tab === r ? 'active' : ''}`}
            onClick={() => handleTabChange(r)}
          >
            {r === 'tutor' && <BookOpen size={16} />}
            {r === 'mentor' && <Briefcase size={16} />}
            <span>
              {r === 'tutor' && 'Tutor'}
              {r === 'mentor' && 'Project Mentor / Expert'}
            </span>
          </button>
        ))}
      </div>

      {/* Guide Content */}
      <div className="guide-content-wrapper glass">
        {tab === 'tutor' && (
          <div className="guide-pane animate-fade-in">
            <h2>📚 Tutor Teaching Guidelines & Procedures</h2>
            <p className="pane-intro">
              Tutors host pre-recorded modular courses, conduct interactive live webinars, and guide students via 1-on-1 tutoring sessions.
            </p>

            <div className="guide-requirements-box">
              <h3>⚠️ Mandatory Qualifications & Verification</h3>
              <ul>
                <li><strong>Academic Proofs:</strong> You must upload verified marksheets/certificates from 10th standard up to your highest qualification (Graduation, PG, PhD).</li>
                <li><strong>Experience Proof:</strong> Submit a verified experience letter or official contract validating your years of professional teaching.</li>
                <li><strong>Interview Check:</strong> All applications undergo manual admin verification and interview scheduling.</li>
              </ul>
            </div>

            <div className="procedure-timeline">
              <div className="step-item">
                <div className="step-number">1</div>
                <div className="step-details">
                  <h3>Submit Tutor Application</h3>
                  <p>
                    Navigate to the <Link to="/tutor-portal">Tutor Portal</Link>, fill in your teaching profile details, upload academic qualification documents (from 10th to highest) and experience proof letters.
                  </p>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">2</div>
                <div className="step-details">
                  <h3>Create Recorded or Live Courses</h3>
                  <p>
                    Once approved, upload structured video lectures for "Recorded Courses". Alternatively, schedule "Live Courses" on specific dates.
                  </p>
                  <div className="guide-tip-banner">
                    <Video size={14} /> <strong>Auto-Saving:</strong> Live webinar streams conducted on Matrik are automatically recorded and saved directly into the course folder for student playback.
                  </div>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">3</div>
                <div className="step-details">
                  <h3>Set Up Personal Tuition Rates</h3>
                  <p>
                    Define your custom hourly rates for 1-on-1 tutoring. Students can book sessions directly from your public profile.
                  </p>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">4</div>
                <div className="step-details">
                  <h3>Earn Credits</h3>
                  <p>
                    Collect course subscriptions, doubt-solving rewards, and hourly tuition credits directly in your Matrik Wallet, transferable at any time.
                  </p>
                </div>
              </div>
            </div>

            <div className="pane-cta-row">
              <Link to="/tutor-portal" className="btn btn-primary">Apply as Tutor <ArrowRight size={16} /></Link>
            </div>
          </div>
        )}

        {tab === 'mentor' && (
          <div className="guide-pane animate-fade-in">
            <h2>🤝 Project Mentor & Code Auditor Guidelines</h2>
            <p className="pane-intro">
              Mentors on Matrik act as both dedicated Project Mentors guiding student roadmaps, and Codebase Auditors performing security & architectural reviews.
            </p>

            <div className="guide-requirements-box">
              <h3>⚠️ Mandatory Qualifications & Verification</h3>
              <ul>
                <li><strong>Academic Proofs:</strong> Upload official certificates from 10th standard up to your highest qualification (Graduation/Post-Graduation/Certifications).</li>
                <li><strong>Industry Experience:</strong> Provide verifiable employment proof showing years of engineering/coaching experience (letter or contract).</li>
                <li><strong>Technical Interview:</strong> Admin approval requires an onboarding call verifying your technical background and industry expertise.</li>
              </ul>
            </div>

            <h3 style={{ marginTop: '2rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>🔨 Guided Project Mentorship Procedure</h3>
            <div className="procedure-timeline">
              <div className="step-item">
                <div className="step-number">1</div>
                <div className="step-details">
                  <h3>Submit Mentor & Expert Application</h3>
                  <p>
                    Complete the application form on the <Link to="/mentor-portal">Mentor Portal</Link>, providing your professional details, academic degrees, and experience proof.
                  </p>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">2</div>
                <div className="step-details">
                  <h3>Establish Project Workspace</h3>
                  <p>
                    When a student subscribes to your guided mentorship, set up their project roadmap. Define clear milestone tasks on the shared Kanban board.
                  </p>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">3</div>
                <div className="step-details">
                  <h3>Track and Guide Git Commits</h3>
                  <p>
                    Review the student's repository branches. Provide async feedback directly via the integrated project chat, review code blocks, and check off completed tasks.
                  </p>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">4</div>
                <div className="step-details">
                  <h3>Conduct Progress Sync Calls</h3>
                  <p>
                    Schedule regular 1-on-1 status meetings to discuss architecture roadblocks, database designs, or review code issues.
                  </p>
                </div>
              </div>
            </div>

            <h3 style={{ marginTop: '2.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>💻 Codebase Review & Audit Procedure</h3>
            <div className="procedure-timeline">
              <div className="step-item">
                <div className="step-number">1</div>
                <div className="step-details">
                  <h3>Configure Audit Specializations</h3>
                  <p>
                    In your <Link to="/mentor-portal">Mentor Dashboard</Link>, configure your review specialties (e.g., Security, Performance, DB Schema Design) and your custom audit fee per repository.
                  </p>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">2</div>
                <div className="step-details">
                  <h3>Analyze Repository & Write Reports</h3>
                  <p>
                    Under the <strong>Codebase Audits</strong> tab, view repository links and queries submitted by students. Analyze their code for security loopholes and design flaws.
                  </p>
                </div>
              </div>

              <div className="step-item">
                <div className="step-number">3</div>
                <div className="step-details">
                  <h3>Submit Audit Report & Earn Fees</h3>
                  <p>
                    Submit the written feedback report. Your audit fees are deposited directly to your Matrik wallet.
                  </p>
                </div>
              </div>
            </div>

            <div className="pane-cta-row">
              <Link to="/mentor-portal" className="btn btn-primary">Apply as Project Mentor / Expert <ArrowRight size={16} /></Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
