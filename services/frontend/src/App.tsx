import { useEffect, useState } from 'react';
import './App.css';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '';

interface Item {
  id: number;
  name: string;
  description: string;
  category: string;
}

// Real-world service data mapping
const getServiceDetails = (name: string, category: string, _id: number) => {
  const products: Record<string, { image: string; price: string; rating: number; vendor: string }> = {
    'Microservices Architecture': {
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&h=400&fit=crop&q=80',
      price: '$499/mo',
      rating: 4.8,
      vendor: 'Enterprise Solutions'
    },
    'Docker Containers': {
      image: 'https://images.unsplash.com/photo-1605745341112-85968b19335b?w=600&h=400&fit=crop&q=80',
      price: 'Free',
      rating: 4.9,
      vendor: 'Docker Inc'
    },
    'Kubernetes': {
      image: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600&h=400&fit=crop&q=80',
      price: '$0',
      rating: 4.7,
      vendor: 'CNCF'
    },
    'AWS EKS': {
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop&q=80',
      price: '$0.10/hr',
      rating: 4.6,
      vendor: 'Amazon Web Services'
    },
  };

  // Category-based defaults
  const categoryDefaults: Record<string, { image: string; price: string; rating: number; vendor: string }> = {
    'DevOps': {
      image: 'https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?w=600&h=400&fit=crop&q=80',
      price: '$29/mo',
      rating: 4.5,
      vendor: 'DevOps Tools Inc'
    },
    'Cloud': {
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&h=400&fit=crop&q=80',
      price: '$99/mo',
      rating: 4.6,
      vendor: 'Cloud Provider'
    },
    'Security': {
      image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&h=400&fit=crop&q=80',
      price: '$149/mo',
      rating: 4.7,
      vendor: 'Security Labs'
    },
    'Database': {
      image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&h=400&fit=crop&q=80',
      price: '$79/mo',
      rating: 4.4,
      vendor: 'Database Systems'
    },
    'Development': {
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=400&fit=crop&q=80',
      price: '$49/mo',
      rating: 4.5,
      vendor: 'Dev Tools Co'
    },
    'Architecture': {
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&h=400&fit=crop&q=80',
      price: '$199/mo',
      rating: 4.6,
      vendor: 'Architecture Pro'
    },
  };

  return products[name] || categoryDefaults[category] || {
    image: 'https://images.unsplash.com/photo-1518432031352-d6fc5c10da5a?w=600&h=400&fit=crop&q=80',
    price: '$49/mo',
    rating: 4.5,
    vendor: 'Tech Solutions'
  };
};

const getCategoryDetails = (category: string) => {
  const categoryData: Record<string, { icon: string; description: string }> = {
    'DevOps': {
      icon: '🔄',
      description: 'CI/CD pipelines, automation tools, and deployment solutions'
    },
    'Cloud': {
      icon: '☁️',
      description: 'Cloud infrastructure, managed services, and scaling solutions'
    },
    'Development': {
      icon: '💻',
      description: 'Development tools, IDEs, and coding platforms'
    },
    'Security': {
      icon: '🔒',
      description: 'Security tools, compliance, and threat protection'
    },
    'Database': {
      icon: '🗄️',
      description: 'Database services, data warehousing, and analytics'
    },
    'Architecture': {
      icon: '🏗️',
      description: 'Platform architecture, microservices, and system design'
    }
  };

  return categoryData[category] || {
    icon: '📦',
    description: 'General tools and services'
  };
};

const StarRating = ({ rating }: { rating: number }) => {
  const safeRating = Math.max(0, Math.min(5, rating || 0));
  return (
    <div className="star-rating">
      {[...Array(5)].map((_, i) => (
        <span key={i} className={i < Math.floor(safeRating) ? 'star filled' : 'star'}>
          ★
        </span>
      ))}
      <span className="rating-number">{safeRating.toFixed(1)}</span>
    </div>
  );
};

function App() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [newItem, setNewItem] = useState({ name: '', description: '', category: '' });
  const [currentView, setCurrentView] = useState<'catalog' | 'categories' | 'pricing'>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [provisionModal, setProvisionModal] = useState<{ service: string; step: number } | null>(null);
  const [docsModal, setDocsModal] = useState<string | null>(null);
  const [contactModal, setContactModal] = useState<string | null>(null);

  useEffect(() => {
    fetchItems();
  }, []);

  const filteredItems = selectedCategory 
    ? items.filter(item => item.category === selectedCategory)
    : items;

  const categories = [...new Set(items.map(item => item.category))];

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setCurrentView('catalog');
  };

  const clearCategoryFilter = () => {
    setSelectedCategory('');
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleProvisionService = (serviceName: string) => {
    setProvisionModal({ service: serviceName, step: 1 });
  };

  const handleViewDocs = (serviceName: string) => {
    setDocsModal(serviceName);
  };

  const handlePricingAction = (action: string) => {
    setContactModal(action);
  };

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(`${API_BASE_URL}/api/items`);
      setItems(response.data.items || []);
    } catch (err: any) {
      console.error('API Error:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Unable to connect to backend service';
      setError(errorMessage);
      setItems([]); // Ensure items is always an array
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newItem.name.trim() || !newItem.description.trim() || !newItem.category) {
      showToast('Please fill in all required fields', 'error');
      return;
    }
    
    try {
      setSubmitting(true);
      await axios.post(`${API_BASE_URL}/api/items`, {
        name: newItem.name.trim(),
        description: newItem.description.trim(),
        category: newItem.category
      });
      
      setNewItem({ name: '', description: '', category: '' });
      showToast('Service registered successfully', 'success');
      await fetchItems(); // Refresh the list
    } catch (err: any) {
      console.error('Submit Error:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to register service';
      showToast(errorMessage, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Loading catalog...</p>
      </div>
    );
  }

  return (
    <>
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? '✓' : '⚠'} {toast.message}
        </div>
      )}

      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-brand">
            <span className="brand-icon">⚡</span>
            <span className="brand-name">Platform Hub</span>
            <span className="brand-tagline">Enterprise Infrastructure Services</span>
          </div>
          <div className="nav-links">
            <span 
              className={`nav-link ${currentView === 'catalog' ? 'active' : ''}`}
              onClick={() => setCurrentView('catalog')}
            >
              Catalog
            </span>
            <span 
              className={`nav-link ${currentView === 'categories' ? 'active' : ''}`}
              onClick={() => setCurrentView('categories')}
            >
              Categories
            </span>
            <span 
              className={`nav-link ${currentView === 'pricing' ? 'active' : ''}`}
              onClick={() => setCurrentView('pricing')}
            >
              Pricing
            </span>
          </div>
          <div className="nav-status">
            <span className="status-dot"></span>
            <span className="status-text">Online</span>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <div className="container">
          
          {currentView === 'catalog' && (
            <>
              <section className="hero">
                <h1>Self-Service Platform</h1>
                <p>Provision infrastructure, deploy services, and access internal tools</p>
              </section>

              {error && (
                <div className="alert alert-error">
                  <span className="alert-icon">⚠️</span>
                  <span>{error}</span>
                  <button className="alert-close" onClick={() => setError(null)}>×</button>
                </div>
              )}

              {selectedCategory && (
                <div className="alert alert-info">
                  <span className="alert-icon">📂</span>
                  <span>Filtering by category: <strong>{selectedCategory}</strong></span>
                  <button className="alert-close" onClick={clearCategoryFilter}>×</button>
                </div>
              )}

              <div className="metrics">
                <div className="metric">
                  <div className="metric-value">{filteredItems.length}</div>
                  <div className="metric-label">Active Services</div>
                </div>
                <div className="metric">
                  <div className="metric-value">{categories.length}</div>
                  <div className="metric-label">Service Types</div>
                </div>
                <div className="metric">
                  <div className="metric-value">99.9%</div>
                  <div className="metric-label">Uptime SLA</div>
                </div>
              </div>

              <section className="add-section">
                <h2>Register New Service</h2>
                <form onSubmit={handleSubmit} className="service-form">
                  <div className="form-group">
                    <label>Service Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Jenkins CI/CD Pipeline"
                      value={newItem.name}
                      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      required
                      disabled={submitting}
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <input
                      type="text"
                      placeholder="e.g., Automated CI/CD pipeline for microservices deployment"
                      value={newItem.description}
                      onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                      required
                      disabled={submitting}
                    />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <select
                      value={newItem.category}
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                      required
                      disabled={submitting}
                    >
                      <option value="">Select category</option>
                      <option value="DevOps">CI/CD & Automation</option>
                      <option value="Cloud">Infrastructure</option>
                      <option value="Development">Dev Tools</option>
                      <option value="Security">Security</option>
                      <option value="Database">Data Services</option>
                      <option value="Architecture">Platforms</option>
                    </select>
                  </div>
                  <button type="submit" className="btn-primary" disabled={submitting}>
                    {submitting ? 'Registering...' : 'Register Service'}
                  </button>
                </form>
              </section>

              <section className="services-section">
                <div className="section-header">
                  <h2>Available Services</h2>
                  <span className="service-count">{filteredItems.length} services</span>
                </div>
                
                {filteredItems.length === 0 ? (
                  <div className="empty-state">
                    <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                      <line x1="9" y1="9" x2="15" y2="15"/>
                      <line x1="15" y1="9" x2="9" y2="15"/>
                    </svg>
                    <h3>No services found</h3>
                    <p>{selectedCategory ? `No services in ${selectedCategory} category.` : 'Register your first service to get started'}</p>
                    {selectedCategory && (
                      <button className="btn-secondary" onClick={clearCategoryFilter}>
                        Clear Filter
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="service-grid">
                    {filteredItems.map((item) => {
                      const details = getServiceDetails(item.name, item.category, item.id);
                      return (
                        <article key={item.id} className="service-card">
                          <div className="service-image">
                            <img src={details.image} alt={item.name} loading="lazy" />
                            <span className="service-badge">{item.category}</span>
                            {item.id <= 2 && <span className="recommended-badge">Recommended</span>}
                          </div>
                          <div className="service-body">
                            <div className="service-header">
                              <div className="service-meta">
                                <span className="vendor">{details.vendor}</span>
                              </div>
                              <span className="service-price">{details.price}</span>
                            </div>
                            <h3 className="service-title">{item.name}</h3>
                            <p className="service-description">{item.description}</p>
                            <StarRating rating={details.rating} />
                            <div className="service-actions">
                              <button className="btn-secondary" onClick={() => handleProvisionService(item.name)}>Provision</button>
                              <button className="btn-outline" onClick={() => handleViewDocs(item.name)}>View Docs</button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}

          {currentView === 'categories' && (
            <>
              <section className="hero">
                <h1>Service Categories</h1>
                <p>Browse services by category to find the right tools for your needs</p>
              </section>

              <div className="categories-grid">
                {categories.length === 0 ? (
                  <div className="empty-state">
                    <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                      <line x1="9" y1="9" x2="15" y2="15"/>
                      <line x1="15" y1="9" x2="9" y2="15"/>
                    </svg>
                    <h3>No categories found</h3>
                    <p>Register some services to see available categories.</p>
                  </div>
                ) : (
                  categories.map((category) => {
                    const categoryItems = items.filter(item => item.category === category);
                    const categoryDetails = getCategoryDetails(category);
                    
                    return (
                      <div key={category} className="category-card" onClick={() => handleCategorySelect(category)}>
                        <div className="category-icon">
                          {categoryDetails.icon}
                        </div>
                        <div className="category-content">
                          <h3 className="category-title">{category}</h3>
                          <p className="category-description">{categoryDetails.description}</p>
                          <div className="category-stats">
                            <span className="category-count">{categoryItems.length} services</span>
                          </div>
                        </div>
                        <div className="category-arrow">→</div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}

          {currentView === 'pricing' && (
            <>
              <section className="hero">
                <h1>Pricing & Plans</h1>
                <p>Transparent pricing for all platform services</p>
              </section>

              <div className="pricing-overview">
                <div className="pricing-summary">
                  <div className="summary-item">
                    <div className="summary-value">{items.length > 0 ? items.filter(item => getServiceDetails(item.name, item.category, item.id).price === 'Free').length : 0}</div>
                    <div className="summary-label">Free Services</div>
                  </div>
                  <div className="summary-item">
                    <div className="summary-value">{items.length > 0 ? items.filter(item => getServiceDetails(item.name, item.category, item.id).price !== 'Free' && getServiceDetails(item.name, item.category, item.id).price !== '$0').length : 0}</div>
                    <div className="summary-label">Paid Services</div>
                  </div>
                  <div className="summary-item">
                    <div className="summary-value">99.9%</div>
                    <div className="summary-label">Uptime SLA</div>
                  </div>
                </div>

                <div className="pricing-tiers">
                  <div className="pricing-card featured">
                    <div className="pricing-header">
                      <h3>Free Tier</h3>
                      <div className="pricing-price">$0</div>
                      <div className="pricing-period">forever</div>
                    </div>
                    <ul className="pricing-features">
                      <li>Basic service access</li>
                      <li>Community support</li>
                      <li>Standard SLA (99.9%)</li>
                      <li>Limited usage quotas</li>
                    </ul>
                    <button className="btn-primary" onClick={() => handlePricingAction('Free Tier Selected')}>Get Started</button>
                  </div>

                  <div className="pricing-card">
                    <div className="pricing-header">
                      <h3>Professional</h3>
                      <div className="pricing-price">$49</div>
                      <div className="pricing-period">per month</div>
                    </div>
                    <ul className="pricing-features">
                      <li>Advanced features</li>
                      <li>Priority support</li>
                      <li>Higher usage limits</li>
                      <li>Custom integrations</li>
                    </ul>
                    <button className="btn-secondary" onClick={() => handlePricingAction('Professional Plan Selected')}>Contact Sales</button>
                  </div>

                  <div className="pricing-card">
                    <div className="pricing-header">
                      <h3>Enterprise</h3>
                      <div className="pricing-price">Custom</div>
                      <div className="pricing-period">pricing</div>
                    </div>
                    <ul className="pricing-features">
                      <li>All features included</li>
                      <li>Dedicated support</li>
                      <li>Unlimited usage</li>
                      <li>SLA guarantees</li>
                    </ul>
                    <button className="btn-outline" onClick={() => handlePricingAction('Enterprise Plan Selected')}>Contact Us</button>
                  </div>
                </div>

                <div className="pricing-services">
                  <h2>Service Pricing Details</h2>
                  <div className="services-pricing-grid">
                    {items.map((item) => {
                      const details = getServiceDetails(item.name, item.category, item.id);
                      return (
                        <div key={item.id} className="service-pricing-card">
                          <div className="service-pricing-header">
                            <h4>{item.name}</h4>
                            <div className="service-pricing-price">{details.price}</div>
                          </div>
                          <p className="service-pricing-description">{item.description}</p>
                          <div className="service-pricing-meta">
                            <span className="service-category">{item.category}</span>
                            <span className="service-vendor">{details.vendor}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Platform Hub</h4>
            <p>Internal platform engineering portal for self-service infrastructure provisioning and service management.</p>
          </div>
          <div className="footer-section">
            <h4>Resources</h4>
            <a href="https://github.com/GitHer-Muna/Containerized-Microservices" target="_blank" rel="noopener noreferrer">Source Code</a>
            <a href="https://medium.com" target="_blank" rel="noopener noreferrer">Engineering Blog</a>
            <a href="https://github.com/GitHer-Muna/Containerized-Microservices/issues" target="_blank" rel="noopener noreferrer">Help Center</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2025 Platform Hub • Built by <a href="https://linkedin.com/in/gither-muna" target="_blank" rel="noopener noreferrer">GitHer-Muna</a> • Tech Stack: React + TypeScript + Node.js + Docker + Kubernetes + AWS EKS</p>
        </div>
      </footer>

      {/* Provision Modal */}
      {provisionModal && (
        <div className="modal-overlay" onClick={() => setProvisionModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Provision {provisionModal.service}</h3>
              <button className="modal-close" onClick={() => setProvisionModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="provision-steps">
                <div className={`provision-step ${provisionModal.step >= 1 ? 'active' : ''}`}>
                  <div className="step-number">1</div>
                  <div className="step-content">
                    <h4>Configuration</h4>
                    <p>Setting up service parameters...</p>
                  </div>
                </div>
                <div className={`provision-step ${provisionModal.step >= 2 ? 'active' : ''}`}>
                  <div className="step-number">2</div>
                  <div className="step-content">
                    <h4>Deployment</h4>
                    <p>Deploying to infrastructure...</p>
                  </div>
                </div>
                <div className={`provision-step ${provisionModal.step >= 3 ? 'active' : ''}`}>
                  <div className="step-number">3</div>
                  <div className="step-content">
                    <h4>Ready</h4>
                    <p>Service is now available!</p>
                  </div>
                </div>
              </div>
              {provisionModal.step < 3 ? (
                <button 
                  className="btn-primary" 
                  onClick={() => setProvisionModal(prev => prev ? { ...prev, step: prev.step + 1 } : null)}
                >
                  Next Step
                </button>
              ) : (
                <button 
                  className="btn-success" 
                  onClick={() => {
                    showToast(`${provisionModal.service} provisioned successfully!`, 'success');
                    setProvisionModal(null);
                  }}
                >
                  Complete
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Documentation Modal */}
      {docsModal && (
        <div className="modal-overlay" onClick={() => setDocsModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{docsModal} Documentation</h3>
              <button className="modal-close" onClick={() => setDocsModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="docs-content">
                <h4>Quick Start Guide</h4>
                <p>Get started with {docsModal} in minutes:</p>
                <ol>
                  <li>Configure your environment variables</li>
                  <li>Set up authentication</li>
                  <li>Deploy using the provided templates</li>
                  <li>Monitor performance metrics</li>
                </ol>
                
                <h4>API Reference</h4>
                <div className="api-example">
                  <code>GET /api/v1/{docsModal.toLowerCase().replace(' ', '-')}/status</code>
                  <p>Check service health and status</p>
                </div>
                
                <h4>Support</h4>
                <p>For additional help, visit our <a href="https://github.com/GitHer-Muna/Containerized-Microservices/issues" target="_blank" rel="noopener noreferrer">GitHub Issues</a></p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {contactModal && (
        <div className="modal-overlay" onClick={() => setContactModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Contact Sales</h3>
              <button className="modal-close" onClick={() => setContactModal(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="contact-form">
                <p>Interested in {contactModal}? We'd love to help!</p>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  showToast('Thank you! Our sales team will contact you within 24 hours.', 'success');
                  setContactModal(null);
                }}>
                  <div className="form-group">
                    <label>Name</label>
                    <input type="text" placeholder="Your full name" required />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" placeholder="your.email@company.com" required />
                  </div>
                  <div className="form-group">
                    <label>Company</label>
                    <input type="text" placeholder="Company name" required />
                  </div>
                  <div className="form-group">
                    <label>Message</label>
                    <textarea placeholder="Tell us about your needs..." rows={4} required></textarea>
                  </div>
                  <button type="submit" className="btn-primary">Send Message</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
