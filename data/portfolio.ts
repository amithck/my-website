import { PortfolioData, SiteMetadata } from '@/types';

export const portfolioData: PortfolioData = {
  personalInfo: {
    name: 'Amith C Kowshik',
    title: 'Graduate Student in Artificial Intelligence',
    location: 'Bangalore, Karnataka',
    email: 'amith.kowshik@gmail.com',
    phone: '+91 95915 09497',
    tagline: 'Artificial Intelligence Student',
    bio: 'Graduate student in Artificial Intelligence at the University of Maryland, College Park.',
    socials: {
      github: 'https://github.com/amithck',
      linkedin: 'https://linkedin.com/in/amithkowshik',
      email: 'amith.kowshik@gmail.com',
    },
  },
  education: [
    {
      school: 'University of Maryland, College Park',
      degree: 'Master of Science',
      field: 'Artificial Intelligence',
      startDate: 'Aug 2026',
      endDate: 'Present',
      location: 'College Park, MD, USA',
      gpa: 'Ongoing First Semester',
      highlights: [],
    },
    {
      school: 'Bangalore Institute of Technology',
      degree: 'Bachelor of Engineering',
      field: 'Computer Science',
      startDate: 'Dec 2020',
      endDate: 'Jun 2024',
      location: 'Bangalore, India',
      gpa: '8.25/10',
      highlights: [],
    },
  ],
  experience: [
    {
      company: 'F5 Networks',
      position: 'Software Development Engineer II',
      startDate: 'Jul 2024',
      endDate: 'Aug 2026',
      location: 'Bangalore',
      description: [
        'Engineered network defense and private cloud products using Golang microservices',
        'Delivered a managed DDoS protection platform for enterprise customers',
        'Processes millions of requests per day with >99.99% uptime',
        'Implemented monitoring and observability tools (30% faster incident detection)',
        'Automated monitoring pipelines (20% reduction in false positives)',
      ],
      technologies: ['Golang', 'Microservices', 'System Design', 'Kubernetes', 'Cloud Infrastructure'],
      highlights: ['99.99% uptime', '30% improvement in incident detection'],
    },
    {
      company: 'F5 Networks',
      position: 'Technical Intern',
      startDate: 'Feb 2024',
      endDate: 'May 2024',
      location: 'Bangalore',
      description: [
        'Created ML-driven cost forecasting proof of concept',
        'Reduced RMSE and MAE by 20-25%',
        'Achieved 20-30% improvement in prediction efficiency',
      ],
      technologies: ['Python', 'Machine Learning', 'Time Series', 'Data Analysis'],
      highlights: ['20-25% RMSE improvement', 'Enhanced financial planning accuracy'],
    },
    {
      company: 'Fidelity Investments',
      position: 'Software Development Engineer Intern',
      startDate: 'May 2023',
      endDate: 'Jul 2023',
      location: 'Bangalore',
      description: [
        'Built internal dashboard for 30+ application status monitoring',
        'Integrated quick-access links and data views for critical information',
        'Supported 5+ engineering teams with access to application information',
      ],
      technologies: ['Angular', 'TypeScript', 'Tailwind CSS'],
      highlights: ['30+ applications tracked', '5+ teams supported'],
    },
  ],
  activities: [
    {
      organization: 'Diminished 7th — Music Club, Bangalore Institute of Technology',
      role: 'President & Band Lead',
      startDate: 'Jun 2022',
      endDate: 'Jun 2024',
      location: 'Bangalore, India',
      description: [
        'Served as President and Band Lead of the college music club, overseeing club operations, organizing performances, and leading the band across college events and cultural fests.',
      ],
    },
  ],
  projects: [
    {
      id: 'calibration-robustness-gbdt',
      title: 'Post-hoc Calibration under Label Noise',
      description: 'Develops noise-aware confidence calibration for settings where calibration labels are unreliable, combining anchor-based noise estimation with class-conditional correction.',
      longDescription:
        'Studies how label noise undermines standard post-hoc calibrators, including isotonic regression, temperature scaling, and binning, and derives why their assumptions fail. Proposes a noise-aware framework using anchor-based noise estimation and class-conditional correction. Across 19 OpenML datasets, 3 noise types, and 5 noise rates, it reduces ECE by roughly 2-3x at 20-30% noise, with Holm-corrected significance tests. Real-world evaluation on CIFAR-10N and CIFAR-100N shows class-conditional correction reduces CIFAR-100N ECE from about 0.07 to 0.02-0.03 where uniform-noise corrections fail. The work characterizes theoretical and empirical failure regimes and checks its derivations with 60+ adversarial tests.',
      technologies: ['Machine Learning', 'Post-hoc Calibration', 'Label Noise', 'Statistical Testing', 'OpenML', 'CIFAR-10N'],
      highlights: [
        'Noise-aware calibration with anchor-based noise estimation and class-conditional correction',
        'Roughly 2-3x lower ECE at 20-30% noise across 19 OpenML datasets',
        'Reduced CIFAR-100N ECE from about 0.07 to 0.02-0.03',
        'Characterized failure regimes and validated derivations with 60+ adversarial tests',
      ],
      startDate: 'Sep 2026',
      endDate: 'Present',
      featured: true,
      year: '2026',
    },
    {
      id: 'adaptive-grounding-diagnostics',
      title: 'Geometric Error Prediction in Deep Vision Classifiers',
      description: 'A parameter-free predictor of classifier errors, using the cosine margin between the predicted-class centroid and the nearest competing centroid in frozen encoder features.',
      longDescription:
        'Introduces a parameter-free misclassification predictor computed from frozen encoder features, with no retraining, labeled calibration data, or auxiliary training. It reaches 0.860-0.878 deployable AUC on ResNet-18 with CIFAR-100 and on ViT-B/16 and ConvNeXt-Base with ImageNet, outperforming entropy, kNN, Mahalanobis, and the trained confidence estimator ConfidNet. The analysis characterizes the gap between oracle and deployable predictors and identifies a key failure case: samples where softmax and nearest-centroid predictions agree on the wrong class.',
      technologies: ['Deep Learning', 'Computer Vision', 'Error Prediction', 'Feature Geometry', 'Model Evaluation'],
      highlights: [
        '0.860-0.878 deployable AUC across ResNet-18, ViT-B/16, and ConvNeXt-Base',
        'No retraining, labeled calibration data, or auxiliary training required',
        'Outperforms entropy, kNN, Mahalanobis, and ConfidNet for misclassification detection',
        'Analyzes the oracle-to-deployable gap and a key shared-error failure mode',
      ],
      startDate: 'Sep 2026',
      endDate: 'Present',
      featured: true,
      year: '2026',
    },
    {
      id: 'ethical-dimensions-ai',
      title: 'Ethical Dimensions of AI: A Critical Examination',
      description: 'Examines the ethical risks of AI-generated avatars of deceased people, including consent, posthumous privacy, grief, and the commercialization of identity.',
      longDescription:
        'Analyzes griefbots and digital afterlife avatars that use a person’s messages, recordings, and other personal data to simulate them after death. Examines the need for explicit pre-mortem consent, the privacy of the deceased and surviving correspondents, potential effects on grief, commercial exploitation, and the risk of presenting generated statements as authentic. Uses the Roman Mazurenko chatbot case and Kantian and justice-oriented frameworks to develop recommendations for transparent, consent-based, and accountable design.',
      technologies: ['AI Ethics', 'Policy Research', 'Academic Writing', 'Critical Analysis', 'Responsible AI'],
      highlights: [
        'Analyzes consent, posthumous privacy, emotional risks, and commercial incentives',
        'Evaluates the Roman Mazurenko chatbot case through ethical frameworks',
        'Recommends explicit consent, transparency, and protections against exploitation',
      ],
      startDate: 'Nov 2026',
      endDate: 'Dec 2026',
      featured: true,
      year: '2026',
    },
    {
      id: 'crowd-control-monitoring',
      title: 'Crowd Control and Monitoring using Deep Learning',
      description: 'Deep learning-based crowd monitoring system using YOLOv8-Pose for human pose detection, social distancing analysis, and crowd-density estimation.',
      longDescription:
        'Designed a comprehensive crowd monitoring system using YOLOv8-Pose for real-time human detection. Integrated homography techniques to transform 2D pose to 3D coordinates. Generated color-coded density maps and violation alerts. Achieved 98.7% accuracy and won 1st Prize in National Level Project Competition.',
      technologies: ['YOLOv8-Pose', 'Computer Vision', 'Python', 'OpenCV', 'Deep Learning'],
      highlights: [
        '98.7% accuracy on crowd monitoring',
        '1st Prize National Level Project Competition 2024',
        'Published in IEEE Xplore (DOI: 10.1109/NMITCON62075.2024.10698968)',
      ],
      links: {
        paper: 'https://doi.org/10.1109/NMITCON62075.2024.10698968',
      },
      featured: true,
      year: '2024',
    },
    {
      id: 'rental-system',
      title: 'On-The-Go Rental System',
      description: 'Full-stack bike rental platform with modular Django architecture, payment processing, and automated testing.',
      longDescription:
        'Built a scalable bike rental platform supporting user management, bike administration, rental workflows, and payment processing. Architected with four modular Django applications. Containerized with Docker Compose for reproducible deployments. Implemented comprehensive end-to-end payment management and automated tests.',
      technologies: ['Django', 'Docker', 'MySQL', 'Python', 'REST API'],
      highlights: ['Modular architecture', 'Docker Compose deployment', 'End-to-end payment workflows'],
      featured: true,
      year: '2023',
    },
  ],
  publications: [
    {
      id: 'nmitcon-2024',
      title: 'Crowd Control and Monitoring using Deep Learning',
      authors: ['Amith C Kowshik'],
      venue: 'National Conference on Emerging Trends in Computing (NMITCON)',
      year: 2024,
      doi: '10.1109/NMITCON62075.2024.10698968',
      url: 'https://doi.org/10.1109/NMITCON62075.2024.10698968',
      abstract:
        'This paper presents a deep learning-based approach for crowd monitoring and control using YOLOv8-Pose for real-time human detection and pose estimation. Our system integrates homography techniques for 3D coordinate transformation and generates real-time density maps.',
    },
  ],
  skills: [
    {
      name: 'Programming Languages',
      skills: ['Golang', 'Python', 'TypeScript', 'JavaScript', 'C', 'C++', 'Java'],
    },
    {
      name: 'Backend & Frameworks',
      skills: ['Node.js', 'Django', 'REST APIs', 'Microservices', 'System Design'],
    },
    {
      name: 'Frontend',
      skills: ['React', 'Angular', 'Tailwind CSS', 'Next.js'],
    },
    {
      name: 'Databases',
      skills: ['MySQL', 'PostgreSQL', 'Redis'],
    },
    {
      name: 'Cloud & DevOps',
      skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD'],
    },
    {
      name: 'Monitoring',
      skills: ['Prometheus', 'Grafana', 'Alertmanager'],
    },
    {
      name: 'Version Control',
      skills: ['Git', 'GitHub', 'GitLab'],
    },
    {
      name: 'Machine Learning',
      skills: [
        'PyTorch',
        'TensorFlow',
        'NumPy',
        'Pandas',
        'Scikit-learn',
        'OpenCV',
        'HuggingFace',
        'Deep Learning',
        'Computer Vision',
        'Time Series Analysis',
        'Predictive Analysis',
      ],
    },
  ],
  awards: [
    {
      id: 'competition-2024',
      title: '1st Prize - National Level Project Competition',
      issuer: 'Department of Computer Science, Bangalore Institute of Technology',
      date: 'Apr 2024',
      description: 'Awarded for Crowd Control and Monitoring using Deep Learning project.',
    },
  ],
};

/**
 * Site metadata for SEO and general configuration
 */
export const siteMetadata: SiteMetadata = {
  title: 'Amith C Kowshik - Grad Student in Artificial Intelligence',
  description: 'Graduate student in Artificial Intelligence at the University of Maryland, College Park.',
  author: 'Amith C Kowshik',
  siteUrl: process.env.SITE_URL || 'https://portfolio.example.com',
  locale: 'en-US',
  keywords: [
    'graduate student',
    'artificial intelligence',
    'machine learning',
    'computer vision',
    'golang',
    'microservices',
    'computer vision',
    'machine learning',
    'system design',
    'researcher',
    'College Park',
  ],
};
