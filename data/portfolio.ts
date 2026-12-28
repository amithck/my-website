import { PortfolioData, SiteMetadata } from '@/types';

export const portfolioData: PortfolioData = {
  personalInfo: {
    name: 'Amith C Kowshik',
    title: 'Graduate Student in Artificial Intelligence',
    location: 'College Park, MD',
    email: 'akowshik@umd.edu',
    phone: '(443) 688-3867',
    website: 'https://amithck.vercel.app',
    tagline: 'Artificial Intelligence Student',
    bio: 'Graduate student in Artificial Intelligence at the University of Maryland, College Park.',
    socials: {
      github: 'https://github.com/amithck',
      linkedin: 'https://linkedin.com/in/amithkowshik',
      email: 'akowshik@umd.edu',
    },
  },
  education: [
    {
      school: 'University of Maryland, College Park',
      degree: 'Master of Science',
      field: 'Artificial Intelligence',
      startDate: 'Aug 2026',
      endDate: 'May 2028',
      location: 'College Park, MD, USA',
      gpa: '4.0/4.0',
      highlights: [
        'Principles of Machine Learning',
        'Probability and Statistics',
        'AI and Society',
        'Principles of Data Science',
        'Safe and Trustworthy AI',
        'Human-Centered and Participatory Approaches to AI',
      ],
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
      location: 'Bangalore, India',
      description: [
        'Engineered network defense and private cloud products using Golang microservices with REST APIs, enabling distributed deployments across large-scale clusters.',
        'Delivered a managed DDoS protection platform for enterprise customers, strengthening resilience against large-scale attacks and improving service scalability.',
        'Processed millions of requests per day with greater than 99.99% uptime.',
        'Used Terraform to deploy and manage AWS instances for product environments.',
        'Built and maintained GitLab CI/CD pipelines for automated build, test, and deployment across Kubernetes environments.',
        'Implemented internal monitoring and observability tools with Prometheus and Grafana, accelerating incident detection by approximately 30%.',
        'Automated monitoring pipelines, reducing false positives by approximately 20%.',
        'Conducted structured code reviews covering correctness, data handling, and deployment safety.',
      ],
      technologies: ['Golang', 'REST APIs', 'AWS', 'Terraform', 'Kubernetes', 'GitLab CI/CD', 'Prometheus', 'Grafana'],
      highlights: ['>99.99% uptime', '30% faster incident detection', '20% fewer false positives'],
    },
    {
      company: 'F5 Networks',
      position: 'Technical Intern',
      startDate: 'Feb 2024',
      endDate: 'May 2024',
      location: 'Bangalore, India',
      description: [
        'Created a Python proof of concept using machine learning techniques to forecast company costs, improving accuracy over traditional time-series models.',
        'Reduced RMSE and MAE by approximately 20-25% while achieving higher R² scores compared to baseline regression models.',
        'Achieved a 20-30% improvement in prediction efficiency, supporting more reliable financial planning and budgeting decisions.',
      ],
      technologies: ['Python', 'Machine Learning', 'Time Series', 'Data Analysis'],
      highlights: ['20-25% RMSE improvement', 'Enhanced financial planning accuracy'],
    },
    {
      company: 'Fidelity Investments',
      position: 'Software Development Engineer Intern',
      startDate: 'May 2023',
      endDate: 'Jul 2023',
      location: 'Bangalore, India',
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
      description: 'A critical examination of the structural, political, and economic forces shaping significant ethical issues in AI.',
      longDescription:
        'Authored an analytical research paper examining structural, political, and economic forces shaping ethical issues in AI, including algorithmic bias, surveillance, data privacy, and the governance of automated decision-making. Synthesized scholarly literature and theoretical frameworks to analyze implications for equity, accountability, and public trust, connecting academic theory to real-world cases and evidence-based recommendations.',
      technologies: ['AI Ethics', 'Policy Research', 'Academic Writing', 'Critical Analysis', 'Responsible AI'],
      highlights: [
        'Examined algorithmic bias, surveillance, privacy, and AI governance',
        'Synthesized scholarly literature and theoretical frameworks',
        'Connected academic theory to real-world cases and responsible-AI recommendations',
      ],
      startDate: 'Aug 2026',
      endDate: 'Sep 2026',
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
      authors: ['M S Janardhana Reddy', 'Amith C Kowshik', 'Chakshu Ramaswamy Sharma', 'Aayush', 'K J Bhanushree'],
      venue: 'IEEE',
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
      skills: ['C++', 'Python', 'C', 'Golang', 'Java', 'TypeScript', 'JavaScript'],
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
      skills: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'Git', 'GitHub', 'GitLab', 'CI/CD'],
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
      date: '2024',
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
  siteUrl: process.env.SITE_URL || 'https://amithck.vercel.app',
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
