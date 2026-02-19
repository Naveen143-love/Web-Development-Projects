const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const errorDiv = document.getElementById('error');
const profileDiv = document.getElementById('profile');
const reposDiv = document.getElementById('repos');

const API_URL = 'https://api.github.com/users/';

searchBtn.addEventListener('click', () => fetchUser());
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchUser();
});

async function fetchUser() {
    const username = searchInput.value.trim();
    
    if (!username) {
        showError('Please enter a username');
        return;
    }
    
    hideError();
    profileDiv.classList.remove('show');
    reposDiv.classList.remove('show');
    
    try {
        const [userRes, reposRes] = await Promise.all([
            fetch(API_URL + username),
            fetch(API_URL + username + '/repos?sort=updated&per_page=9')
        ]);
        
        if (!userRes.ok) {
            throw new Error('User not found');
        }
        
        const user = await userRes.json();
        const repos = await reposRes.json();
        
        displayProfile(user);
        displayRepos(repos);
    } catch (error) {
        showError(error.message);
    }
}

function displayProfile(user) {
    const createdDate = new Date(user.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
    
    profileDiv.innerHTML = `
        <div class="profile-header">
            <img src="${user.avatar_url}" alt="${user.name}" class="profile-avatar">
            <div class="profile-info">
                <h2 class="profile-name">${user.name || user.login}</h2>
                <div class="profile-username">@${user.login}</div>
                ${user.bio ? `<p class="profile-bio">${user.bio}</p>` : ''}
                <div class="profile-stats">
                    <div class="stat">
                        <div class="stat-value">${user.public_repos}</div>
                        <div class="stat-label">Repositories</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${formatNumber(user.followers)}</div>
                        <div class="stat-label">Followers</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">${formatNumber(user.following)}</div>
                        <div class="stat-label">Following</div>
                    </div>
                </div>
            </div>
        </div>
        <div class="profile-details">
            ${user.company ? `
                <div class="detail-item">
                    <svg viewBox="0 0 16 16"><path d="M1.75 16A1.75 1.75 0 010 14.25V1.75C0 .784.784 0 1.75 0h8.5C11.216 0 12 .784 12 1.75v12.5c0 .085-.006.168-.018.25h2.268a.25.25 0 00.25-.25V8.285a.25.25 0 00-.111-.208l-1.055-.703a.75.75 0 11.832-1.248l1.055.703c.487.325.779.871.779 1.456v5.965A1.75 1.75 0 0114.25 16h-3.5a.75.75 0 01-.197-.026c-.099.017-.2.026-.303.026h-3a.75.75 0 01-.75-.75V14h-1v1.25a.75.75 0 01-.75.75h-3zM1.75 1.5a.25.25 0 00-.25.25v12.5c0 .138.112.25.25.25h2.5a.25.25 0 00.25-.25V1.75a.25.25 0 00-.25-.25h-2.5zM6 1.75A.25.25 0 016.25 1.5h2.5a.25.25 0 01.25.25v12.5a.25.25 0 01-.25.25h-2.5a.25.25 0 01-.25-.25V1.75zM10.5 5V3.75a.25.25 0 01.25-.25h2.5a.25.25 0 01.25.25V5h-3z"/></svg>
                    <span>${user.company}</span>
                </div>
            ` : ''}
            ${user.location ? `
                <div class="detail-item">
                    <svg viewBox="0 0 16 16"><path d="M11.536 3.464a5 5 0 010 7.072L8 14.07l-3.536-3.535a5 5 0 117.072-7.072v.001zm1.06 8.132a6.5 6.5 0 10-9.192 0l3.535 3.536a1.5 1.5 0 002.122 0l3.535-3.536zM8 9a2 2 0 100-4 2 2 0 000 4z"/></svg>
                    <span>${user.location}</span>
                </div>
            ` : ''}
            ${user.blog ? `
                <div class="detail-item">
                    <svg viewBox="0 0 16 16"><path d="M7.775 3.275a.75.75 0 001.06 1.06l1.25-1.25a2 2 0 112.83 2.83l-2.5 2.5a2 2 0 01-2.83 0 .75.75 0 00-1.06 1.06 3.5 3.5 0 004.95 0l2.5-2.5a3.5 3.5 0 00-4.95-4.95l-1.25 1.25zm-4.69 9.64a2 2 0 010-2.83l2.5-2.5a2 2 0 012.83 0 .75.75 0 001.06-1.06 3.5 3.5 0 00-4.95 0l-2.5 2.5a3.5 3.5 0 004.95 4.95l1.25-1.25a.75.75 0 00-1.06-1.06l-1.25 1.25a2 2 0 01-2.83 0z"/></svg>
                    <a href="${user.blog.startsWith('http') ? user.blog : 'https://' + user.blog}" target="_blank" style="color: #0366d6; text-decoration: none;">${user.blog}</a>
                </div>
            ` : ''}
            ${user.twitter_username ? `
                <div class="detail-item">
                    <svg viewBox="0 0 16 16"><path d="M5.026 15c6.038 0 9.341-5.003 9.341-9.334 0-.14 0-.282-.006-.422A6.685 6.685 0 0016 3.542a6.658 6.658 0 01-1.889.518 3.301 3.301 0 001.447-1.817 6.533 6.533 0 01-2.087.793A3.286 3.286 0 007.875 6.03a9.325 9.325 0 01-6.767-3.429 3.289 3.289 0 001.018 4.382A3.323 3.323 0 01.64 6.575v.045a3.288 3.288 0 002.632 3.218 3.203 3.203 0 01-.865.115 3.23 3.23 0 01-.614-.057 3.283 3.283 0 003.067 2.277A6.588 6.588 0 01.78 13.58a6.32 6.32 0 01-.78-.045A9.344 9.344 0 005.026 15z"/></svg>
                    <a href="https://twitter.com/${user.twitter_username}" target="_blank" style="color: #0366d6; text-decoration: none;">@${user.twitter_username}</a>
                </div>
            ` : ''}
            <div class="detail-item">
                <svg viewBox="0 0 16 16"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
                <span>Joined ${createdDate}</span>
            </div>
        </div>
        <a href="${user.html_url}" target="_blank" class="profile-link">View on GitHub</a>
    `;
    
    profileDiv.classList.add('show');
}

function displayRepos(repos) {
    if (repos.length === 0) {
        reposDiv.innerHTML = '<p class="repos-header">No public repositories</p>';
        reposDiv.classList.add('show');
        return;
    }
    
    reposDiv.innerHTML = `
        <h3 class="repos-header">Latest Repositories</h3>
        <div class="repos-grid">
            ${repos.map(repo => `
                <div class="repo-card">
                    <a href="${repo.html_url}" target="_blank" class="repo-name">${repo.name}</a>
                    <p class="repo-description">${repo.description || 'No description available'}</p>
                    <div class="repo-stats">
                        <span class="repo-stat">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="#586069"><path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/></svg>
                            ${formatNumber(repo.stargazers_count)}
                        </span>
                        <span class="repo-stat">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="#586069"><path d="M5 3.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm0 2.122a2.25 2.25 0 10-1.5 0v.878A2.25 2.25 0 005.75 8.5h1.5v2.128a2.251 2.251 0 101.5 0V8.5h1.5a2.25 2.25 0 002.25-2.25v-.878a2.25 2.25 0 10-1.5 0v.878a.75.75 0 01-.75.75h-4.5A.75.75 0 015 6.25v-.878zm3.75 7.378a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm3-8.75a.75.75 0 100-1.5.75.75 0 000 1.5z"/></svg>
                            ${formatNumber(repo.forks_count)}
                        </span>
                    </div>
                    ${repo.language ? `<span class="language-badge">${repo.language}</span>` : ''}
                </div>
            `).join('')}
        </div>
    `;
    
    reposDiv.classList.add('show');
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
}

function hideError() {
    errorDiv.classList.remove('show');
}

function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num;
}
