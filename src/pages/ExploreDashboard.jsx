import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Wallet, SlidersHorizontal, Search, Clock, Star, Calendar, BookOpen
} from 'lucide-react';
import './ExploreDashboard.css';

export default function ExploreDashboard() {
  const { courses, mentors, mentorships, currentUser, startCourseTrial, registerForLiveCourse } = useApp();
  const location = useLocation();
  
  const [searchVal, setSearchVal] = useState('');
  const [courseType, setCourseType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceTier, setPriceTier] = useState('all');
  const [ratingScore, setRatingScore] = useState('all');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [sortBy, setSortBy] = useState('rating');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get('search');
    const typeParam = params.get('type');
    const categoryParam = params.get('category');
    setSearchVal(searchParam || '');
    setCourseType(typeParam || 'all');
    setSelectedCategory(categoryParam || 'all');
  }, [location]);

  const skillsList = ['React', 'Node.js', 'System Design', 'Figma', 'CSS', 'Express', 'TypeScript', 'Next.js'];

  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(prev => prev.filter(s => s !== skill));
    } else {
      setSelectedSkills(prev => [...prev, skill]);
    }
  };

  const getPriceNum = (priceString) => {
    if (!priceString) return 0;
    return parseFloat(priceString.replace('$', '')) || 0;
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchVal.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchVal.toLowerCase()) ||
      course.description.toLowerCase().includes(searchVal.toLowerCase());
      
    const matchesType = courseType === 'all' ||
      (courseType === 'recorded' && course.type === 'preposted') ||
      (courseType === 'live' && course.type === 'live');
      
    const priceNum = getPriceNum(course.price);
    let matchesPrice = true;
    if (priceTier === 'under30') matchesPrice = priceNum < 30;
    else if (priceTier === '30to60') matchesPrice = priceNum >= 30 && priceNum <= 60;
    else if (priceTier === 'over60') matchesPrice = priceNum > 60;
    
    let matchesRating = true;
    if (ratingScore === '4.5') matchesRating = course.rating >= 4.5;
    else if (ratingScore === '4.0') matchesRating = course.rating >= 4.0;
    
    let matchesCategory = true;
    if (selectedCategory !== 'all') {
      const cat = selectedCategory.toLowerCase();
      if (cat === 'development') {
        matchesCategory = course.title.toLowerCase().includes('react') || 
                          course.title.toLowerCase().includes('node') || 
                          course.title.toLowerCase().includes('web') || 
                          course.title.toLowerCase().includes('collaborative') ||
                          course.description.toLowerCase().includes('development') ||
                          course.description.toLowerCase().includes('react') ||
                          course.description.toLowerCase().includes('node');
      } else if (cat === 'design') {
        matchesCategory = course.title.toLowerCase().includes('design') || 
                          course.title.toLowerCase().includes('css') || 
                          course.title.toLowerCase().includes('figma') || 
                          course.description.toLowerCase().includes('design') ||
                          course.description.toLowerCase().includes('css') ||
                          course.description.toLowerCase().includes('figma');
      } else if (cat === 'it') {
        matchesCategory = course.title.toLowerCase().includes('system') || 
                          course.title.toLowerCase().includes('cloud') || 
                          course.description.toLowerCase().includes('database') ||
                          course.description.toLowerCase().includes('microservices') ||
                          course.description.toLowerCase().includes('kafka');
      } else {
        matchesCategory = course.title.toLowerCase().includes(cat) || 
                          course.description.toLowerCase().includes(cat);
      }
    }
    
    let matchesSkills = true;
    if (selectedSkills.length > 0) {
      matchesSkills = selectedSkills.some(skill => 
        course.title.toLowerCase().includes(skill.toLowerCase()) || 
        course.description.toLowerCase().includes(skill.toLowerCase())
      );
    }
    
    return matchesSearch && matchesType && matchesCategory && matchesPrice && matchesRating && matchesSkills;
  }).sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'priceAsc') return getPriceNum(a.price) - getPriceNum(b.price);
    if (sortBy === 'priceDesc') return getPriceNum(b.price) - getPriceNum(a.price);
    return 0;
  });

  const getTrialStatus = (courseId) => {
    if (!currentUser?.trials) return { status: 'none' };
    const trial = currentUser.trials.find(t => t.courseId === courseId || t.courseId === String(courseId));
    if (!trial) return { status: 'none' };
    const startDate = new Date(trial.startDate);
    const hoursElapsed = (new Date() - startDate) / (1000 * 60 * 60);
    if (hoursElapsed < 72) {
      return { status: 'active', hoursLeft: Math.ceil(72 - hoursElapsed) };
    } else {
      return { status: 'expired' };
    }
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          size={12}
          className={i < fullStars ? "star-icon filled" : "star-icon"}
          fill={i < fullStars ? "var(--accent-orange)" : "none"}
        />
      );
    }
    return stars;
  };

  const resetFilters = () => {
    setSearchVal('');
    setCourseType('all');
    setSelectedCategory('all');
    setPriceTier('all');
    setRatingScore('all');
    setSelectedSkills([]);
    setSortBy('rating');
  };

  return (
    <div className="explore-container animate-fade-in">
      <section className="account-credit-bar glass">
        <div className="credit-bar-left">
          <Wallet size={16} className="credit-icon" />
          <span>Matrik Wallet Balance: <strong>${currentUser?.walletBalance?.toFixed(2) || '0.00'}</strong></span>
        </div>
        <div className="credit-bar-right">
          <span className="badge badge-primary">{currentUser?.subscriptionStatus || 'Premium'} Member</span>
        </div>
      </section>
      <div className="catalog-layout">
        <aside className="catalog-filter-sidebar glass">
          <div className="sidebar-filter-header">
            <h3><SlidersHorizontal size={16} /> Filters</h3>
            <button onClick={resetFilters} className="clear-filters-btn">Clear All</button>
          </div>

          <div className="filter-group">
            <h4>Search query</h4>
            <div className="sidebar-search-input">
              <Search size={14} className="search-icon" />
              <input 
                type="text" 
                placeholder="React, Sophia, etc..." 
                value={searchVal} 
                onChange={e => setSearchVal(e.target.value)} 
              />
            </div>
          </div>

          <div className="filter-group">
            <h4>Category</h4>
            <div className="filter-options-list">
              {[
                { name: 'All Categories', value: 'all' },
                { name: 'Development', value: 'Development' },
                { name: 'Design', value: 'Design' },
                { name: 'IT & Software', value: 'IT' },
                { name: 'Business', value: 'Business' },
                { name: 'Marketing', value: 'Marketing' }
              ].map(catOption => (
                <label className="checkbox-label" key={catOption.value}>
                  <input 
                    type="radio" 
                    name="selectedCategory" 
                    checked={selectedCategory === catOption.value} 
                    onChange={() => setSelectedCategory(catOption.value)} 
                  />
                  <span>{catOption.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Course Type</h4>
            <div className="filter-options-list">
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="courseType" 
                  checked={courseType === 'all'} 
                  onChange={() => setCourseType('all')} 
                />
                <span>All Program Modules</span>
              </label>
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="courseType" 
                  checked={courseType === 'recorded'} 
                  onChange={() => setCourseType('recorded')} 
                />
                <span>Recorded lectures</span>
              </label>
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="courseType" 
                  checked={courseType === 'live'} 
                  onChange={() => setCourseType('live')} 
                />
                <span>Live Webinars</span>
              </label>
            </div>
          </div>

          <div className="filter-group">
            <h4>Syllabus Skills</h4>
            <div className="filter-options-list skills-list">
              {skillsList.map(skill => (
                <label className="checkbox-label" key={skill}>
                  <input 
                    type="checkbox" 
                    checked={selectedSkills.includes(skill)} 
                    onChange={() => toggleSkill(skill)} 
                  />
                  <span>{skill}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Price Tier</h4>
            <div className="filter-options-list">
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="priceTier" 
                  checked={priceTier === 'all'} 
                  onChange={() => setPriceTier('all')} 
                />
                <span>All Prices</span>
              </label>
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="priceTier" 
                  checked={priceTier === 'under30'} 
                  onChange={() => setPriceTier('under30')} 
                />
                <span>Under $30</span>
              </label>
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="priceTier" 
                  checked={priceTier === '30to60'} 
                  onChange={() => setPriceTier('30to60')} 
                />
                <span>$30 - $60</span>
              </label>
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="priceTier" 
                  checked={priceTier === 'over60'} 
                  onChange={() => setPriceTier('over60')} 
                />
                <span>$60+</span>
              </label>
            </div>
          </div>

          <div className="filter-group">
            <h4>Rating Score</h4>
            <div className="filter-options-list">
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="ratingScore" 
                  checked={ratingScore === 'all'} 
                  onChange={() => setRatingScore('all')} 
                />
                <span>All Ratings</span>
              </label>
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="ratingScore" 
                  checked={ratingScore === '4.5'} 
                  onChange={() => setRatingScore('4.5')} 
                />
                <span>4.5 & up ★★★★☆</span>
              </label>
              <label className="checkbox-label">
                <input 
                  type="radio" 
                  name="ratingScore" 
                  checked={ratingScore === '4.0'} 
                  onChange={() => setRatingScore('4.0')} 
                />
                <span>4.0 & up ★★★★☆</span>
              </label>
            </div>
          </div>
        </aside>

        <main className="catalog-grid-column">
          <div className="catalog-grid-header">
            <div className="results-count">
              <strong>{filteredCourses.length}</strong> modules found
            </div>
            <div className="catalog-sort-wrapper">
              <span className="sort-label">Sort by:</span>
              <select 
                className="sort-select" 
                value={sortBy} 
                onChange={e => setSortBy(e.target.value)}
              >
                <option value="rating">Highest Rated</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="no-results-panel glass">
              <BookOpen size={48} className="text-muted" />
              <h3>No Lectures Found</h3>
              <p>Try clearing some filters or searching for another topic.</p>
              <button className="btn btn-primary btn-sm" onClick={resetFilters}>Reset All Filters</button>
            </div>
          ) : (
            <div className="catalog-courses-list" style={{ display: 'flex', flexDirection: 'column' }}>
              {filteredCourses.map(course => {
                const trialStatus = getTrialStatus(course._id || course.id);
                const tutor = mentors.find(m => m.name.toLowerCase() === course.instructor.toLowerCase());
                const subtitleText = course.title.includes('System Design') ? '10+ years backend architect' : '6+ years web engineer';
                
                return (
                  <div 
                    key={course._id || course.id} 
                    className="udemy-catalog-card glass glass-hover horizontal-card" 
                    style={{ display: 'flex', gap: '1.5rem', padding: '1.5rem', border: '1px solid var(--border)', borderRadius: '0px', background: 'var(--bg-primary)', marginBottom: '1.25rem', textAlign: 'left' }}
                  >
                    <div className="card-image-wrapper" style={{ width: '260px', height: '145px', flexShrink: 0, position: 'relative' }}>
                      <img 
                        src={course.image} 
                        alt={course.title} 
                        className="card-image" 
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                      />
                      <span className={`card-type-badge ${course.type === 'live' ? 'type-live' : 'type-recorded'}`}>
                        {course.type === 'live' ? 'Live Webinar' : 'Recorded'}
                      </span>
                    </div>

                    <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem', position: 'relative', padding: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <h4 className="card-title" style={{ fontSize: '1.15rem', fontWeight: '800', margin: '0 0 0.25rem 0', color: 'var(--text-primary)' }}>
                            {course.title}
                          </h4>
                          <p className="card-desc" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 0.5rem 0' }}>
                            {course.description}
                          </p>
                        </div>
                        <strong className="price-tag" style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)', marginLeft: '1.5rem', flexShrink: 0 }}>
                          {course.price}
                        </strong>
                      </div>

                      <div className="tutor-badge-container" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8,rem', color: 'var(--text-secondary)', flexWrap: 'wrap' }}>
                        {tutor ? (
                          <Link 
                            to={`/mentor-profile/${tutor.id}`} 
                            className="instructor-profile-link-badge" 
                            style={{ color: 'var(--primary)', fontWeight: '600' }}
                          >
                            {course.instructor}
                          </Link>
                        ) : (
                          <span>{course.instructor}</span>
                        )}
                        <span>• {subtitleText}</span>
                      </div>

                      <div className="card-footer-meta" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: 'auto' }}>
                        <div className="rating-row" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span className="score" style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--accent-orange)' }}>
                            {course.rating}
                          </span>
                          <div className="stars-wrapper" style={{ display: 'flex', gap: '0.1rem' }}>
                            {renderStars(course.rating)}
                          </div>
                          <span className="reviews-count" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            ({course.studentsCount || 100})
                          </span>
                        </div>

                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                          <Clock size={11} /> {course.duration || 'Self-paced'}
                        </div>
                      </div>

                      {course.type === 'live' && (
                        <div className="live-schedule-info" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: 'var(--accent-orange)' }}>
                          <Calendar size={13} />
                          <span>{course.scheduledAt}</span>
                        </div>
                      )}

                      <div className="card-actions-wrapper" style={{ marginTop: '0.75rem', width: '200px' }}>
                        {course.type === 'live' ? (
                          <button 
                            className={`btn btn-sm w-full ${course.registered ? 'btn-outline' : 'btn-accent'}`}
                            onClick={() => registerForLiveCourse(course._id || course.id)}
                            style={{ borderRadius: '0px', padding: '0.4rem', fontSize: '0.8rem', fontWeight: '700' }}
                          >
                            {course.registered ? 'Enrolled (Classroom)' : 'Enroll in Live Stream'}
                          </button>
                        ) : (
                          <div style={{ width: '100%' }}>
                            {trialStatus.status === 'active' && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                <button 
                                  className="btn btn-sm btn-primary w-full"
                                  onClick={() => window.location.hash = `#/classroom?courseId=${course._id || course.id}`}
                                  style={{ borderRadius: '0px', padding: '0.4rem', fontSize: '0.8rem', fontWeight: '700' }}
                                >
                                  Open Classroom
                                </button>
                              </div>
                            )}
                            {trialStatus.status === 'expired' && (
                              <button 
                                className="btn btn-sm btn-secondary w-full"
                                style={{ borderRadius: '0px', padding: '0.4rem', fontSize: '0.8rem', fontWeight: '700' }}
                              >
                                Buy Course to Unlock ({course.price})
                              </button>
                            )}
                            {trialStatus.status === 'none' && (
                              <div style={{ display: 'flex', gap: '0.4rem' }}>
                                <button 
                                  className="btn btn-sm btn-outline"
                                  style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem', fontWeight: '700', borderRadius: '0px' }}
                                  onClick={() => startCourseTrial(course._id || course.id)}
                                >
                                  3-Day Trial
                                </button>
                                <button 
                                  className="btn btn-sm btn-primary"
                                  style={{ flex: 1.2, borderRadius: '0px', padding: '0.4rem', fontSize: '0.8rem', fontWeight: '700' }}
                                  onClick={() => window.location.hash = `#/classroom?courseId=${course._id || course.id}`}
                                >
                                  Buy
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}