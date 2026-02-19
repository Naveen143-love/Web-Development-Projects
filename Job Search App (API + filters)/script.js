let currentPage = 1;
let currentJobs = [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

const API_BASE = 'https://api.adzuna.com/v1/api/jobs';
const APP_ID = 'YOUR_APP_ID';
const APP_KEY = 'YOUR_APP_KEY';

const MOCK_JOBS = [
    {
        id: '1',
        title: 'Senior Frontend Developer',
        company: { display_name: 'TCS', logo: 'https://logo.clearbit.com/tcs.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'We are looking for an experienced Frontend Developer with React expertise. Build modern web applications.',
        salary_min: 800000,
        salary_max: 1500000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '2',
        title: 'Full Stack Engineer',
        company: { display_name: 'Infosys', logo: 'https://logo.clearbit.com/infosys.com' },
        location: { display_name: 'Hyderabad, India' },
        description: 'Join our team to build scalable applications using Node.js, React, and MongoDB.',
        salary_min: 900000,
        salary_max: 1800000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '3',
        title: 'Backend Developer',
        company: { display_name: 'Wipro', logo: 'https://logo.clearbit.com/wipro.com' },
        location: { display_name: 'Pune, India' },
        description: 'Develop robust APIs and microservices. Experience with Python and AWS required.',
        salary_min: 700000,
        salary_max: 1300000,
        contract_type: 'permanent',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '4',
        title: 'UI/UX Designer',
        company: { display_name: 'Flipkart', logo: 'https://logo.clearbit.com/flipkart.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'Design beautiful and intuitive user interfaces. Figma and Adobe XD experience preferred.',
        salary_min: 600000,
        salary_max: 1100000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '5',
        title: 'DevOps Engineer',
        company: { display_name: 'Amazon', logo: 'https://logo.clearbit.com/amazon.com' },
        location: { display_name: 'Mumbai, India' },
        description: 'Manage cloud infrastructure and CI/CD pipelines. Kubernetes and Docker expertise needed.',
        salary_min: 1200000,
        salary_max: 2200000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '6',
        title: 'Mobile App Developer',
        company: { display_name: 'Paytm', logo: 'https://logo.clearbit.com/paytm.com' },
        location: { display_name: 'Noida, India' },
        description: 'Build native mobile applications for iOS and Android. React Native experience is a plus.',
        salary_min: 700000,
        salary_max: 1400000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '7',
        title: 'Data Scientist',
        company: { display_name: 'Google', logo: 'https://logo.clearbit.com/google.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'Analyze complex data sets and build ML models. Python, TensorFlow, and SQL expertise required.',
        salary_min: 1500000,
        salary_max: 3000000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '8',
        title: 'Product Manager',
        company: { display_name: 'Microsoft', logo: 'https://logo.clearbit.com/microsoft.com' },
        location: { display_name: 'Hyderabad, India' },
        description: 'Lead product strategy and roadmap. Experience in agile methodologies and stakeholder management.',
        salary_min: 1800000,
        salary_max: 3500000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '9',
        title: 'QA Engineer',
        company: { display_name: 'Accenture', logo: 'https://logo.clearbit.com/accenture.com' },
        location: { display_name: 'Chennai, India' },
        description: 'Ensure software quality through automated and manual testing. Selenium and JIRA experience preferred.',
        salary_min: 500000,
        salary_max: 900000,
        contract_type: 'contract',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '10',
        title: 'Business Analyst',
        company: { display_name: 'Cognizant', logo: 'https://logo.clearbit.com/cognizant.com' },
        location: { display_name: 'Pune, India' },
        description: 'Bridge gap between business and IT. Gather requirements and create documentation.',
        salary_min: 600000,
        salary_max: 1200000,
        contract_type: 'permanent',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '11',
        title: 'Cybersecurity Analyst',
        company: { display_name: 'IBM', logo: 'https://logo.clearbit.com/ibm.com' },
        location: { display_name: 'Delhi, India' },
        description: 'Protect systems from cyber threats. Experience with penetration testing and security protocols.',
        salary_min: 900000,
        salary_max: 1800000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '12',
        title: 'Cloud Architect',
        company: { display_name: 'Oracle', logo: 'https://logo.clearbit.com/oracle.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'Design and implement cloud solutions. AWS/Azure certification and 5+ years experience required.',
        salary_min: 2000000,
        salary_max: 3500000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '13',
        title: 'Java Developer',
        company: { display_name: 'HCL Technologies', logo: 'https://logo.clearbit.com/hcltech.com' },
        location: { display_name: 'Kolkata, India' },
        description: 'Develop enterprise applications using Java, Spring Boot, and Hibernate frameworks.',
        salary_min: 600000,
        salary_max: 1200000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '14',
        title: 'Digital Marketing Manager',
        company: { display_name: 'Zomato', logo: 'https://logo.clearbit.com/zomato.com' },
        location: { display_name: 'Gurgaon, India' },
        description: 'Lead digital marketing campaigns. SEO, SEM, and social media expertise required.',
        salary_min: 800000,
        salary_max: 1500000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '15',
        title: 'HR Manager',
        company: { display_name: 'Tech Mahindra', logo: 'https://logo.clearbit.com/techmahindra.com' },
        location: { display_name: 'Mumbai, India' },
        description: 'Manage recruitment, employee relations, and HR operations. 5+ years experience required.',
        salary_min: 700000,
        salary_max: 1300000,
        contract_type: 'permanent',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '16',
        title: 'React Native Developer',
        company: { display_name: 'Swiggy', logo: 'https://logo.clearbit.com/swiggy.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'Build cross-platform mobile apps. Experience with React Native and Redux required.',
        salary_min: 900000,
        salary_max: 1600000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '17',
        title: 'Data Analyst',
        company: { display_name: 'Deloitte', logo: 'https://logo.clearbit.com/deloitte.com' },
        location: { display_name: 'Hyderabad, India' },
        description: 'Analyze business data and create reports. SQL, Excel, and Tableau skills required.',
        salary_min: 500000,
        salary_max: 1000000,
        contract_type: 'contract',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '18',
        title: 'Network Engineer',
        company: { display_name: 'Cisco', logo: 'https://logo.clearbit.com/cisco.com' },
        location: { display_name: 'Chennai, India' },
        description: 'Design and maintain network infrastructure. CCNA/CCNP certification preferred.',
        salary_min: 600000,
        salary_max: 1100000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '19',
        title: 'Content Writer',
        company: { display_name: 'Byju\'s', logo: 'https://logo.clearbit.com/byjus.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'Create engaging educational content. Strong writing and research skills required.',
        salary_min: 400000,
        salary_max: 700000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '20',
        title: 'Machine Learning Engineer',
        company: { display_name: 'Nvidia', logo: 'https://logo.clearbit.com/nvidia.com' },
        location: { display_name: 'Pune, India' },
        description: 'Develop ML models and AI solutions. PyTorch, TensorFlow experience required.',
        salary_min: 1800000,
        salary_max: 3000000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '21',
        title: 'Sales Executive',
        company: { display_name: 'HDFC Bank', logo: 'https://logo.clearbit.com/hdfcbank.com' },
        location: { display_name: 'Delhi, India' },
        description: 'Drive sales and build client relationships. Banking sector experience preferred.',
        salary_min: 400000,
        salary_max: 800000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '22',
        title: 'Graphic Designer',
        company: { display_name: 'Myntra', logo: 'https://logo.clearbit.com/myntra.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'Create visual designs for e-commerce. Adobe Creative Suite expertise required.',
        salary_min: 500000,
        salary_max: 900000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '23',
        title: 'Blockchain Developer',
        company: { display_name: 'Polygon', logo: 'https://logo.clearbit.com/polygon.technology' },
        location: { display_name: 'Mumbai, India' },
        description: 'Build decentralized applications. Solidity and Web3.js experience required.',
        salary_min: 1500000,
        salary_max: 2500000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '24',
        title: 'Angular Developer',
        company: { display_name: 'Capgemini', logo: 'https://logo.clearbit.com/capgemini.com' },
        location: { display_name: 'Noida, India' },
        description: 'Develop web applications using Angular framework. TypeScript knowledge required.',
        salary_min: 700000,
        salary_max: 1300000,
        contract_type: 'contract',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '25',
        title: 'Financial Analyst',
        company: { display_name: 'ICICI Bank', logo: 'https://logo.clearbit.com/icicibank.com' },
        location: { display_name: 'Mumbai, India' },
        description: 'Analyze financial data and prepare reports. CFA or MBA in Finance preferred.',
        salary_min: 800000,
        salary_max: 1500000,
        contract_type: 'permanent',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '26',
        title: 'Python Developer',
        company: { display_name: 'Razorpay', logo: 'https://logo.clearbit.com/razorpay.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'Build backend services using Python and Django. REST API experience required.',
        salary_min: 800000,
        salary_max: 1600000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '27',
        title: 'iOS Developer',
        company: { display_name: 'Ola', logo: 'https://logo.clearbit.com/olacabs.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'Develop iOS applications using Swift. Experience with UIKit and SwiftUI required.',
        salary_min: 900000,
        salary_max: 1700000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '28',
        title: 'Android Developer',
        company: { display_name: 'PhonePe', logo: 'https://logo.clearbit.com/phonepe.com' },
        location: { display_name: 'Bangalore, India' },
        description: 'Build Android apps using Kotlin. Experience with Jetpack Compose is a plus.',
        salary_min: 900000,
        salary_max: 1700000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '29',
        title: 'SAP Consultant',
        company: { display_name: 'L&T Infotech', logo: 'https://logo.clearbit.com/lntinfotech.com' },
        location: { display_name: 'Pune, India' },
        description: 'Implement SAP solutions. SAP certification and 3+ years experience required.',
        salary_min: 1000000,
        salary_max: 1800000,
        contract_type: 'permanent',
        created: new Date().toISOString(),
        redirect_url: '#'
    },
    {
        id: '30',
        title: 'Project Manager',
        company: { display_name: 'Tata Consultancy Services', logo: 'https://logo.clearbit.com/tcs.com' },
        location: { display_name: 'Hyderabad, India' },
        description: 'Manage IT projects and teams. PMP certification and agile experience required.',
        salary_min: 1500000,
        salary_max: 2500000,
        contract_type: 'full_time',
        created: new Date().toISOString(),
        redirect_url: '#'
    }
];

function toggleFilters() {
    document.getElementById('filters').classList.toggle('active');
}

function toggleFavorites() {
    document.getElementById('favoritesPanel').classList.toggle('active');
    displayFavorites();
}

function showLoading(show) {
    document.getElementById('loadingSpinner').classList.toggle('active', show);
}

async function searchJobs(page = 1) {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const location = document.getElementById('locationInput').value.toLowerCase();
    
    showLoading(true);
    currentPage = page;
    
    try {
        let jobs = MOCK_JOBS;
        
        if (query) {
            jobs = jobs.filter(job => 
                job.title.toLowerCase().includes(query) ||
                job.description.toLowerCase().includes(query) ||
                job.company.display_name.toLowerCase().includes(query)
            );
        }
        
        if (location) {
            jobs = jobs.filter(job => 
                job.location.display_name.toLowerCase().includes(location)
            );
        }
        
        currentJobs = jobs;
        displayJobs(jobs);
        displayPagination(jobs.length);
        
        document.getElementById('resultsInfo').textContent = 
            `Found ${jobs.length} jobs`;
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('jobsList').innerHTML = 
            '<div class="empty-state">Error loading jobs. Please try again.</div>';
    } finally {
        showLoading(false);
    }
}

function applyFilters() {
    const locationFilter = document.getElementById('locationFilter').value.toLowerCase();
    const jobType = document.getElementById('jobType').value;
    const minSalary = parseInt(document.getElementById('minSalary').value) || 0;
    const sortBy = document.getElementById('sortBy').value;
    
    let filtered = [...MOCK_JOBS];
    
    if (locationFilter) {
        filtered = filtered.filter(job => 
            job.location.display_name.toLowerCase().includes(locationFilter)
        );
    }
    
    if (jobType) {
        filtered = filtered.filter(job => job.contract_type === jobType);
    }
    
    if (minSalary > 0) {
        filtered = filtered.filter(job => 
            (job.salary_min || 0) >= minSalary
        );
    }
    
    if (sortBy === 'salary') {
        filtered.sort((a, b) => (b.salary_max || 0) - (a.salary_max || 0));
    } else if (sortBy === 'date') {
        filtered.sort((a, b) => new Date(b.created) - new Date(a.created));
    }
    
    currentJobs = filtered;
    displayJobs(filtered);
    document.getElementById('resultsInfo').textContent = 
        `Showing ${filtered.length} filtered jobs`;
}

function displayJobs(jobs) {
    const container = document.getElementById('jobsList');
    
    if (jobs.length === 0) {
        container.innerHTML = '<div class="empty-state">No jobs found. Try different search terms.</div>';
        return;
    }
    
    container.innerHTML = jobs.map(job => createJobCard(job)).join('');
}

function createJobCard(job) {
    const isFavorite = favorites.some(fav => fav.id === job.id);
    const salary = job.salary_min && job.salary_max 
        ? `₹${(job.salary_min / 100000).toFixed(1)}L - ₹${(job.salary_max / 100000).toFixed(1)}L`
        : 'Salary not specified';
    
    const logoUrl = job.company.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(job.company.display_name)}&background=667eea&color=fff&size=50`;
    
    return `
        <div class="job-card">
            <div class="job-header">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <img src="${logoUrl}" alt="${job.company.display_name}" class="company-logo" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(job.company.display_name)}&background=667eea&color=fff&size=50'">
                    <div>
                        <h3 class="job-title">${job.title}</h3>
                        <div class="company">${job.company.display_name}</div>
                    </div>
                </div>
                <button class="favorite-icon ${isFavorite ? 'active' : ''}" 
                        onclick="toggleFavorite('${job.id}')">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
            
            <div class="job-details">
                <div class="job-detail">
                    <i class="fas fa-map-marker-alt"></i>
                    ${job.location.display_name}
                </div>
                <div class="job-detail">
                    <i class="fas fa-briefcase"></i>
                    ${job.contract_type.replace('_', ' ')}
                </div>
                <div class="job-detail">
                    <i class="fas fa-clock"></i>
                    ${getTimeAgo(job.created)}
                </div>
            </div>
            
            <div class="job-description">
                ${truncateText(job.description, 150)}
            </div>
            
            <div class="job-footer">
                <div class="salary">${salary}</div>
                <button class="view-btn" onclick="viewJobDetails('${job.id}')">
                    View Details
                </button>
            </div>
        </div>
    `;
}

function toggleFavorite(jobId) {
    const job = currentJobs.find(j => j.id === jobId);
    if (!job) return;
    
    const index = favorites.findIndex(fav => fav.id === jobId);
    
    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push(job);
    }
    
    localStorage.setItem('favorites', JSON.stringify(favorites));
    document.getElementById('favCount').textContent = favorites.length;
    
    displayJobs(currentJobs);
    if (document.getElementById('favoritesPanel').classList.contains('active')) {
        displayFavorites();
    }
}

function displayFavorites() {
    const container = document.getElementById('favoritesList');
    
    if (favorites.length === 0) {
        container.innerHTML = '<div class="empty-state">No favorite jobs yet</div>';
        return;
    }
    
    container.innerHTML = favorites.map(job => {
        const logoUrl = job.company.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(job.company.display_name)}&background=667eea&color=fff&size=40`;
        return `
        <div class="fav-item" onclick="viewJobDetails('${job.id}')">
            <div style="display: flex; align-items: center; gap: 10px;">
                <img src="${logoUrl}" alt="${job.company.display_name}" style="width: 40px; height: 40px; border-radius: 6px;" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(job.company.display_name)}&background=667eea&color=fff&size=40'">
                <div>
                    <h4 style="margin: 0;">${job.title}</h4>
                    <div style="font-size: 14px; color: #667eea;">${job.company.display_name}</div>
                    <small style="color: #999;">${job.location.display_name}</small>
                </div>
            </div>
        </div>
    `;
    }).join('');
}

function viewJobDetails(jobId) {
    const job = [...currentJobs, ...favorites].find(j => j.id === jobId);
    if (!job) return;
    
    const salary = job.salary_min && job.salary_max 
        ? `₹${job.salary_min.toLocaleString('en-IN')} - ₹${job.salary_max.toLocaleString('en-IN')} per annum`
        : 'Not specified';
    
    const logoUrl = job.company.logo || `https://ui-avatars.com/api/?name=${encodeURIComponent(job.company.display_name)}&background=667eea&color=fff&size=60`;
    
    document.getElementById('modalBody').innerHTML = `
        <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px;">
            <img src="${logoUrl}" alt="${job.company.display_name}" style="width: 60px; height: 60px; border-radius: 8px;" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(job.company.display_name)}&background=667eea&color=fff&size=60'">
            <div>
                <h2 style="margin: 0;">${job.title}</h2>
                <h3 style="color: #667eea; margin: 5px 0 0 0;">${job.company.display_name}</h3>
            </div>
        </div>
        
        <div style="display: flex; gap: 20px; margin: 20px 0; flex-wrap: wrap;">
            <div><i class="fas fa-map-marker-alt"></i> ${job.location.display_name}</div>
            <div><i class="fas fa-briefcase"></i> ${job.contract_type.replace('_', ' ')}</div>
            <div><i class="fas fa-clock"></i> ${getTimeAgo(job.created)}</div>
        </div>
        
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <strong>Salary:</strong> ${salary}
        </div>
        
        <h4 style="margin: 20px 0 10px;">Job Description</h4>
        <p style="line-height: 1.8;">${job.description}</p>
        
        <a href="#" onclick="event.preventDefault(); openApplyModal('${job.id}')" 
           style="display: inline-block; background: #667eea; color: white; 
                  padding: 12px 30px; border-radius: 8px; text-decoration: none; 
                  margin-top: 20px;">
            Apply Now
        </a>
    `;
    
    document.getElementById('jobModal').classList.add('active');
}

function closeModal() {
    document.getElementById('jobModal').classList.remove('active');
}

function displayPagination(totalJobs) {
    const totalPages = Math.ceil(totalJobs / 10);
    const container = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = `
        <button class="page-btn" onclick="searchJobs(${currentPage - 1})" 
                ${currentPage === 1 ? 'disabled' : ''}>
            <i class="fas fa-chevron-left"></i>
        </button>
    `;
    
    for (let i = 1; i <= Math.min(totalPages, 5); i++) {
        html += `
            <button class="page-btn ${i === currentPage ? 'active' : ''}" 
                    onclick="searchJobs(${i})">
                ${i}
            </button>
        `;
    }
    
    html += `
        <button class="page-btn" onclick="searchJobs(${currentPage + 1})" 
                ${currentPage === totalPages ? 'disabled' : ''}>
            <i class="fas fa-chevron-right"></i>
        </button>
    `;
    
    container.innerHTML = html;
}

function truncateText(text, maxLength) {
    return text.length > maxLength 
        ? text.substring(0, maxLength) + '...' 
        : text;
}

function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
}

document.getElementById('searchInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchJobs();
});

document.getElementById('locationInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchJobs();
});

document.getElementById('searchInput').addEventListener('input', (e) => {
    showSearchSuggestions(e.target.value);
});

document.getElementById('locationInput').addEventListener('input', (e) => {
    showLocationSuggestions(e.target.value);
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('#searchInput') && !e.target.closest('#searchSuggestions')) {
        document.getElementById('searchSuggestions').classList.remove('active');
    }
    if (!e.target.closest('#locationInput') && !e.target.closest('#locationSuggestions')) {
        document.getElementById('locationSuggestions').classList.remove('active');
    }
});

document.getElementById('favCount').textContent = favorites.length;
searchJobs();

let currentJobId = null;

function openApplyModal(jobId) {
    currentJobId = jobId;
    document.getElementById('applyModal').classList.add('active');
    document.getElementById('jobModal').classList.remove('active');
    document.getElementById('applyForm').reset();
}

function closeApplyModal() {
    document.getElementById('applyModal').classList.remove('active');
    currentJobId = null;
}

function submitApplication(event) {
    event.preventDefault();
    
    const job = [...currentJobs, ...favorites].find(j => j.id === currentJobId);
    
    const statuses = ['Pending', 'Reviewed', 'Shortlisted'];
    const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
    
    const rounds = generateInterviewRounds(randomStatus);
    
    const applicationData = {
        jobId: currentJobId,
        jobTitle: job ? job.title : '',
        company: job ? job.company.display_name : '',
        companyLogo: job ? job.company.logo : '',
        location: job ? job.location.display_name : '',
        applicantName: document.getElementById('applicantName').value,
        applicantEmail: document.getElementById('applicantEmail').value,
        applicantPhone: document.getElementById('applicantPhone').value,
        applicantLocation: document.getElementById('applicantLocation').value,
        applicantExperience: document.getElementById('applicantExperience').value,
        applicantCTC: document.getElementById('applicantCTC').value,
        applicantResume: document.getElementById('applicantResume').value,
        applicantCover: document.getElementById('applicantCover').value,
        appliedDate: new Date().toISOString(),
        status: randomStatus,
        rounds: rounds
    };
    
    let applications = JSON.parse(localStorage.getItem('applications')) || [];
    applications.push(applicationData);
    localStorage.setItem('applications', JSON.stringify(applications));
    
    updateApplicationCount();
    
    alert(`Application submitted successfully for ${applicationData.jobTitle} at ${applicationData.company}!\n\nStatus: ${randomStatus}\nYou will receive a confirmation email at ${applicationData.applicantEmail}`);
    
    closeApplyModal();
    
    console.log('Application Data:', applicationData);
}

window.onclick = (event) => {
    const jobModal = document.getElementById('jobModal');
    const applyModal = document.getElementById('applyModal');
    if (event.target === jobModal) {
        closeModal();
    }
    if (event.target === applyModal) {
        closeApplyModal();
    }
};

function toggleApplications() {
    document.getElementById('applicationsPanel').classList.toggle('active');
    displayApplications();
}

function displayApplications() {
    const container = document.getElementById('applicationsList');
    const applications = JSON.parse(localStorage.getItem('applications')) || [];
    
    if (applications.length === 0) {
        container.innerHTML = '<div class="empty-state">No applications yet</div>';
        return;
    }
    
    container.innerHTML = applications.reverse().map(app => {
        const logoUrl = app.companyLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(app.company)}&background=667eea&color=fff&size=40`;
        const statusClass = `status-${app.status.toLowerCase()}`;
        const date = new Date(app.appliedDate).toLocaleDateString('en-IN', { 
            day: 'numeric', 
            month: 'short', 
            year: 'numeric' 
        });
        
        return `
        <div class="app-item">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                <img src="${logoUrl}" alt="${app.company}" style="width: 40px; height: 40px; border-radius: 6px;" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(app.company)}&background=667eea&color=fff&size=40'">
                <div style="flex: 1;">
                    <h4 style="margin: 0; font-size: 16px;">${app.jobTitle}</h4>
                    <div style="font-size: 14px; color: #667eea;">${app.company}</div>
                </div>
            </div>
            <div style="font-size: 13px; color: #666; margin-bottom: 8px;">
                <i class="fas fa-map-marker-alt"></i> ${app.location}
            </div>
            <div style="font-size: 13px; color: #666; margin-bottom: 8px;">
                <i class="fas fa-calendar"></i> Applied on ${date}
            </div>
            <div style="margin: 10px 0;">
                <span class="app-status ${statusClass}">${app.status}</span>
            </div>
            ${generateRoundsHTML(app)}
            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 10px;">
                <a href="${app.applicantResume}" target="_blank" style="font-size: 12px; color: #667eea;">
                    <i class="fas fa-file"></i> View Resume
                </a>
            </div>
        </div>
        `;
    }).join('');
}

function updateApplicationCount() {
    const applications = JSON.parse(localStorage.getItem('applications')) || [];
    document.getElementById('appCount').textContent = applications.length;
}

updateApplicationCount();

function generateInterviewRounds(status) {
    const rounds = [
        { name: 'Online Test', status: 'Not Started', date: null, link: null },
        { name: 'Technical Round', status: 'Not Started', date: null, link: null },
        { name: 'HR Round', status: 'Not Started', date: null, link: null }
    ];
    
    if (status === 'Reviewed' || status === 'Shortlisted') {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        rounds[0].status = 'Scheduled';
        rounds[0].date = tomorrow.toISOString();
        rounds[0].link = 'https://meet.google.com/test-' + Math.random().toString(36).substr(2, 9);
    }
    
    if (status === 'Shortlisted') {
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        rounds[1].status = 'Scheduled';
        rounds[1].date = nextWeek.toISOString();
        rounds[1].link = 'https://meet.google.com/tech-' + Math.random().toString(36).substr(2, 9);
        
        const twoWeeks = new Date();
        twoWeeks.setDate(twoWeeks.getDate() + 14);
        rounds[2].status = 'Scheduled';
        rounds[2].date = twoWeeks.toISOString();
        rounds[2].link = 'https://meet.google.com/hr-' + Math.random().toString(36).substr(2, 9);
    }
    
    return rounds;
}

function generateRoundsHTML(app) {
    if (!app.rounds || app.rounds.length === 0) return '';
    
    const hasScheduled = app.rounds.some(r => r.status === 'Scheduled');
    if (!hasScheduled) return '';
    
    let html = '<div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid #e0e0e0;">';
    html += '<div style="font-weight: 600; font-size: 13px; margin-bottom: 8px; color: #333;">Interview Rounds:</div>';
    
    app.rounds.forEach(round => {
        if (round.status === 'Scheduled') {
            const date = new Date(round.date);
            const dateStr = date.toLocaleDateString('en-IN', { 
                day: 'numeric', 
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
            });
            
            html += `
            <div style="background: #f0f7ff; padding: 8px; border-radius: 6px; margin-bottom: 6px; font-size: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>${round.name}</strong>
                        <div style="color: #666; margin-top: 2px;">
                            <i class="fas fa-clock"></i> ${dateStr}
                        </div>
                    </div>
                    <a href="${round.link}" target="_blank" style="background: #667eea; color: white; padding: 4px 10px; border-radius: 4px; text-decoration: none; font-size: 11px;">
                        Join
                    </a>
                </div>
            </div>`;
        }
    });
    
    html += '</div>';
    return html;
}

function showSearchSuggestions(query) {
    const container = document.getElementById('searchSuggestions');
    
    if (!query || query.length < 2) {
        container.classList.remove('active');
        return;
    }
    
    const lowerQuery = query.toLowerCase();
    const suggestions = new Map();
    
    MOCK_JOBS.forEach(job => {
        if (job.title.toLowerCase().includes(lowerQuery)) {
            suggestions.set(job.title, { title: job.title, company: job.company.display_name, type: 'job' });
        }
        if (job.company.display_name.toLowerCase().includes(lowerQuery)) {
            suggestions.set(job.company.display_name, { title: job.company.display_name, company: '', type: 'company' });
        }
    });
    
    const uniqueSuggestions = Array.from(suggestions.values()).slice(0, 8);
    
    if (uniqueSuggestions.length === 0) {
        container.classList.remove('active');
        return;
    }
    
    container.innerHTML = uniqueSuggestions.map(item => `
        <div class="suggestion-item" onclick="selectSuggestion('${item.title.replace(/'/g, "\\'")}', 'search')">
            <div class="suggestion-title">
                ${item.type === 'job' ? '<i class="fas fa-briefcase"></i>' : '<i class="fas fa-building"></i>'} 
                ${item.title}
            </div>
            ${item.company ? `<div class="suggestion-company">${item.company}</div>` : ''}
        </div>
    `).join('');
    
    container.classList.add('active');
}

function showLocationSuggestions(query) {
    const container = document.getElementById('locationSuggestions');
    
    if (!query || query.length < 2) {
        container.classList.remove('active');
        return;
    }
    
    const lowerQuery = query.toLowerCase();
    const locations = new Set();
    
    MOCK_JOBS.forEach(job => {
        if (job.location.display_name.toLowerCase().includes(lowerQuery)) {
            locations.add(job.location.display_name);
        }
    });
    
    const uniqueLocations = Array.from(locations).slice(0, 6);
    
    if (uniqueLocations.length === 0) {
        container.classList.remove('active');
        return;
    }
    
    container.innerHTML = uniqueLocations.map(location => `
        <div class="suggestion-item" onclick="selectSuggestion('${location}', 'location')">
            <div class="suggestion-title">
                <i class="fas fa-map-marker-alt"></i> ${location}
            </div>
        </div>
    `).join('');
    
    container.classList.add('active');
}

function selectSuggestion(value, type) {
    if (type === 'search') {
        document.getElementById('searchInput').value = value;
        document.getElementById('searchSuggestions').classList.remove('active');
    } else {
        document.getElementById('locationInput').value = value;
        document.getElementById('locationSuggestions').classList.remove('active');
    }
    searchJobs();
}
