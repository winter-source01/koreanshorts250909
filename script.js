/**
 * Korea Trending Shorts Analyzer
 * A responsive web application for displaying top Korean YouTube Shorts
 */

class KoreaShortsAnalyzer {
    constructor() {
        // Configuration
        this.config = {
            apiKey: 'AIzaSyDCzGU_eN04RWM5gnoWKnKXScBeNYwehyQ', // Replace with your actual API key
            regionCode: 'KR',
            maxResults: 10,
            videoCategoryId: '20', // Gaming category (shorts are often in gaming)
            cacheDuration: 5 * 60 * 1000, // 5 minutes in milliseconds
            debounceDelay: 300, // 300ms debounce for refresh button
        };

        // State management
        this.state = {
            videos: [],
            isLoading: false,
            lastFetch: null,
            error: null,
            cache: new Map(),
        };

        // DOM elements
        this.elements = {
            loadingState: document.getElementById('loadingState'),
            errorState: document.getElementById('errorState'),
            videoGrid: document.getElementById('videoGrid'),
            refreshBtn: document.getElementById('refreshBtn'),
            retryBtn: document.getElementById('retryBtn'),
            lastUpdated: document.getElementById('lastUpdated'),
            errorMessage: document.getElementById('errorMessage'),
            aboutModal: document.getElementById('aboutModal'),
            aboutLink: document.getElementById('aboutLink'),
            closeModal: document.getElementById('closeModal'),
        };

        // Initialize the application
        this.init();
    }

    /**
     * Initialize the application
     */
    async init() {
        this.setupEventListeners();
        await this.testApiKey();
        this.loadVideos();
        this.setupIntersectionObserver();
    }

    /**
     * Test API key validity
     */
    async testApiKey() {
        try {
            console.log('Testing API key...');
            const testResponse = await this.makeApiRequest('videos', {
                part: 'snippet',
                chart: 'mostPopular',
                regionCode: this.config.regionCode,
                maxResults: 1,
            });
            console.log('API key is valid!');
            return true;
        } catch (error) {
            console.error('API key test failed:', error);
            this.showError(`API 키 테스트 실패: ${error.message}`);
            return false;
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Refresh button with debouncing
        this.debouncedRefresh = this.debounce(() => this.loadVideos(true), this.config.debounceDelay);
        this.elements.refreshBtn.addEventListener('click', () => this.debouncedRefresh());

        // Retry button
        this.elements.retryBtn.addEventListener('click', () => this.loadVideos(true));

        // Modal controls
        this.elements.aboutLink.addEventListener('click', (e) => {
            e.preventDefault();
            this.showModal();
        });

        this.elements.closeModal.addEventListener('click', () => this.hideModal());

        // Close modal on backdrop click
        this.elements.aboutModal.addEventListener('click', (e) => {
            if (e.target === this.elements.aboutModal) {
                this.hideModal();
            }
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.elements.aboutModal.classList.contains('hidden')) {
                this.hideModal();
            }
        });

        // Handle online/offline status
        window.addEventListener('online', () => {
            if (this.state.error) {
                this.loadVideos(true);
            }
        });

        window.addEventListener('offline', () => {
            this.showError('인터넷 연결이 없습니다. 연결을 확인해주세요.');
        });
    }

    /**
     * Setup intersection observer for lazy loading
     */
    setupIntersectionObserver() {
        if ('IntersectionObserver' in window) {
            this.imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        const src = img.dataset.src;
                        if (src) {
                            img.src = src;
                            img.removeAttribute('data-src');
                            this.imageObserver.unobserve(img);
                        }
                    }
                });
            }, {
                rootMargin: '50px 0px',
                threshold: 0.1
            });
        }
    }

    /**
     * Load videos from YouTube API or cache
     */
    async loadVideos(forceRefresh = false) {
        // Check if we have valid cached data
        if (!forceRefresh && this.isCacheValid()) {
            this.displayVideos(this.state.videos);
            return;
        }

        // Check if API key is configured
        if (this.config.apiKey === 'YOUR_YOUTUBE_API_KEY') {
            this.showError('YouTube API 키가 설정되지 않았습니다. script.js 파일에서 API 키를 설정해주세요.');
            return;
        }

        this.setLoadingState(true);
        this.hideError();

        try {
            const videos = await this.fetchTrendingShorts();
            this.state.videos = videos;
            this.state.lastFetch = Date.now();
            this.state.error = null;
            
            this.displayVideos(videos);
            this.updateLastUpdatedTime();
        } catch (error) {
            console.error('Error loading videos:', error);
            this.state.error = error;
            this.showError(this.getErrorMessage(error));
        } finally {
            this.setLoadingState(false);
        }
    }

    /**
     * Fetch trending shorts from YouTube API
     */
    async fetchTrendingShorts() {
        try {
            console.log('Starting to fetch trending shorts...');
            
            // Strategy 1: Get trending videos and filter for shorts
            const trendingResponse = await this.makeApiRequest('videos', {
                part: 'snippet,statistics,contentDetails',
                chart: 'mostPopular',
                regionCode: this.config.regionCode,
                maxResults: 50,
            });

            console.log('Trending videos fetched:', trendingResponse.items?.length || 0);

            // Filter for shorts (duration <= 60 seconds)
            const shorts = trendingResponse.items?.filter(video => {
                const duration = this.parseDuration(video.contentDetails.duration);
                console.log(`Video: ${video.snippet.title}, Duration: ${duration}s`);
                return duration <= 60;
            }) || [];

            console.log('Shorts found in trending:', shorts.length);

            // Strategy 2: Search for popular recent videos
            let searchShorts = [];
            if (shorts.length < 3) {
                console.log('Not enough shorts in trending, searching for popular videos...');
                
                const searchResponse = await this.makeApiRequest('search', {
                    part: 'snippet',
                    regionCode: this.config.regionCode,
                    maxResults: 50,
                    order: 'viewCount',
                    type: 'video',
                    publishedAfter: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // Last 30 days
                });

                console.log('Search results:', searchResponse.items?.length || 0);

                if (searchResponse.items && searchResponse.items.length > 0) {
                    // Get video details for search results
                    const videoIds = searchResponse.items.map(item => item.id.videoId).join(',');
                    const videoDetailsResponse = await this.makeApiRequest('videos', {
                        part: 'snippet,statistics,contentDetails',
                        id: videoIds,
                    });

                    // Filter for shorts from search results
                    searchShorts = videoDetailsResponse.items?.filter(video => {
                        const duration = this.parseDuration(video.contentDetails.duration);
                        return duration <= 60;
                    }) || [];
                }
            }

            // Strategy 3: If still no shorts, get any popular videos and show them
            let finalVideos = [...shorts, ...searchShorts];
            if (finalVideos.length === 0) {
                console.log('No shorts found, showing popular videos instead...');
                finalVideos = trendingResponse.items?.slice(0, 10) || [];
            }

            console.log('Final videos to display:', finalVideos.length);

            // Sort by view count and take top 10
            const sortedVideos = finalVideos
                .sort((a, b) => parseInt(b.statistics.viewCount) - parseInt(a.statistics.viewCount))
                .slice(0, this.config.maxResults);

            // Get additional channel information
            const channelIds = [...new Set(sortedVideos.map(video => video.snippet.channelId))];
            let channelsMap = new Map();
            
            if (channelIds.length > 0) {
                const channelsResponse = await this.makeApiRequest('channels', {
                    part: 'snippet',
                    id: channelIds.join(','),
                });

                channelsResponse.items?.forEach(channel => {
                    channelsMap.set(channel.id, channel);
                });
            }

            // Combine video and channel data
            const result = sortedVideos.map((video, index) => ({
                id: video.id,
                title: video.snippet.title,
                description: video.snippet.description,
                thumbnail: video.snippet.thumbnails.maxres || video.snippet.thumbnails.high || video.snippet.thumbnails.medium,
                channelId: video.snippet.channelId,
                channelTitle: video.snippet.channelTitle,
                channelInfo: channelsMap.get(video.snippet.channelId),
                viewCount: parseInt(video.statistics.viewCount),
                likeCount: parseInt(video.statistics.likeCount || 0),
                publishedAt: video.snippet.publishedAt,
                duration: this.parseDuration(video.contentDetails.duration),
                rank: index + 1,
                isShort: this.parseDuration(video.contentDetails.duration) <= 60,
            }));

            console.log('Returning videos:', result.length);
            return result;
        } catch (error) {
            console.error('Error in fetchTrendingShorts:', error);
            throw error;
        }
    }

    /**
     * Make API request to YouTube Data API
     */
    async makeApiRequest(endpoint, params) {
        const url = new URL(`https://www.googleapis.com/youtube/v3/${endpoint}`);
        url.searchParams.append('key', this.config.apiKey);
        
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                url.searchParams.append(key, value);
            }
        });

        console.log('Making API request to:', url.toString());

        const response = await fetch(url);
        
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            console.error('API Error:', errorData);
            
            if (errorData.error) {
                if (errorData.error.code === 403 && errorData.error.message.includes('quota')) {
                    throw new Error('API 할당량이 초과되었습니다. 잠시 후 다시 시도해주세요.');
                } else if (errorData.error.code === 400 && errorData.error.message.includes('API key')) {
                    throw new Error('YouTube API 키가 유효하지 않습니다.');
                } else {
                    throw new Error(errorData.error.message || 'API 요청 중 오류가 발생했습니다.');
                }
            }
            
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        console.log('API Response:', data);
        return data;
    }

    /**
     * Parse YouTube duration format (PT1M30S) to seconds
     */
    parseDuration(duration) {
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!match) return 0;
        
        const hours = parseInt(match[1] || 0);
        const minutes = parseInt(match[2] || 0);
        const seconds = parseInt(match[3] || 0);
        
        return hours * 3600 + minutes * 60 + seconds;
    }

    /**
     * Display videos in the grid
     */
    displayVideos(videos) {
        this.elements.videoGrid.innerHTML = '';
        
        if (videos.length === 0) {
            this.elements.videoGrid.innerHTML = `
                <div class="no-videos">
                    <div class="no-videos-icon">📺</div>
                    <h2>인기 영상을 불러오는 중...</h2>
                    <p>YouTube API에서 데이터를 가져오고 있습니다. 잠시만 기다려주세요.</p>
                    <button onclick="window.koreaShortsAnalyzer.loadVideos(true)" class="retry-btn" style="margin-top: 1rem;">
                        다시 시도
                    </button>
                </div>
            `;
            this.elements.videoGrid.classList.remove('hidden');
            return;
        }

        videos.forEach(video => {
            const videoCard = this.createVideoCard(video);
            this.elements.videoGrid.appendChild(videoCard);
        });

        this.elements.videoGrid.classList.remove('hidden');
    }

    /**
     * Create a video card element
     */
    createVideoCard(video) {
        const card = document.createElement('div');
        card.className = 'video-card';
        card.setAttribute('data-video-id', video.id);
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', `${video.rank}위: ${video.title}`);

        // Format numbers for Korean display
        const viewCount = this.formatKoreanNumber(video.viewCount);
        const timeAgo = this.getTimeAgo(video.publishedAt);

        card.innerHTML = `
            <div class="video-thumbnail">
                <div class="rank-badge">${video.rank}위</div>
                ${video.isShort ? '<div class="shorts-badge">SHORTS</div>' : ''}
                <img 
                    data-src="${video.thumbnail.url}" 
                    alt="${video.title}"
                    loading="lazy"
                    onerror="this.src='data:image/svg+xml,<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 320 180\"><rect width=\"320\" height=\"180\" fill=\"%23333\"/><text x=\"50%\" y=\"50%\" text-anchor=\"middle\" dy=\".3em\" fill=\"%23999\" font-family=\"Arial\">썸네일 없음</text></svg>'"
                >
                <div class="play-button">▶</div>
            </div>
            <div class="video-info">
                <h3 class="video-title">${this.escapeHtml(video.title)}</h3>
                <div class="channel-info">
                    <div class="channel-avatar">
                        ${video.channelInfo?.snippet?.thumbnails?.default?.url 
                            ? `<img src="${video.channelInfo.snippet.thumbnails.default.url}" alt="${video.channelTitle}" width="32" height="32">`
                            : '📺'
                        }
                    </div>
                    <span class="channel-name">${this.escapeHtml(video.channelTitle)}</span>
                </div>
                <div class="video-stats">
                    <span class="view-count">조회수 ${viewCount}</span>
                    <span class="upload-time">${timeAgo}</span>
                    ${video.isShort ? '<span class="duration-badge">' + this.formatDuration(video.duration) + '</span>' : ''}
                </div>
            </div>
        `;

        // Add click handler
        card.addEventListener('click', () => this.openVideo(video.id));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.openVideo(video.id);
            }
        });

        // Setup lazy loading for thumbnail
        const img = card.querySelector('img[data-src]');
        if (img && this.imageObserver) {
            this.imageObserver.observe(img);
        }

        return card;
    }

    /**
     * Open video in new tab
     */
    openVideo(videoId) {
        const url = `https://www.youtube.com/watch?v=${videoId}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    }

    /**
     * Format numbers for Korean display
     */
    formatKoreanNumber(num) {
        if (num >= 100000000) {
            return (num / 100000000).toFixed(1).replace('.0', '') + '억';
        } else if (num >= 10000) {
            return (num / 10000).toFixed(1).replace('.0', '') + '만';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1).replace('.0', '') + '천';
        }
        return num.toLocaleString('ko-KR');
    }

    /**
     * Get time ago string in Korean
     */
    getTimeAgo(dateString) {
        const now = new Date();
        const date = new Date(dateString);
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) {
            return '방금 전';
        } else if (diffInSeconds < 3600) {
            const minutes = Math.floor(diffInSeconds / 60);
            return `${minutes}분 전`;
        } else if (diffInSeconds < 86400) {
            const hours = Math.floor(diffInSeconds / 3600);
            return `${hours}시간 전`;
        } else if (diffInSeconds < 2592000) {
            const days = Math.floor(diffInSeconds / 86400);
            return `${days}일 전`;
        } else {
            return date.toLocaleDateString('ko-KR');
        }
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Set loading state
     */
    setLoadingState(isLoading) {
        this.state.isLoading = isLoading;
        
        if (isLoading) {
            this.elements.loadingState.classList.remove('hidden');
            this.elements.videoGrid.classList.add('hidden');
            this.elements.errorState.classList.add('hidden');
            this.elements.refreshBtn.disabled = true;
        } else {
            this.elements.loadingState.classList.add('hidden');
            this.elements.refreshBtn.disabled = false;
        }
    }

    /**
     * Show error state
     */
    showError(message) {
        this.elements.errorMessage.textContent = message;
        this.elements.errorState.classList.remove('hidden');
        this.elements.videoGrid.classList.add('hidden');
        this.elements.loadingState.classList.add('hidden');
    }

    /**
     * Hide error state
     */
    hideError() {
        this.elements.errorState.classList.add('hidden');
    }

    /**
     * Get user-friendly error message
     */
    getErrorMessage(error) {
        const message = error.message || error.toString();
        
        if (message.includes('API key')) {
            return 'YouTube API 키가 유효하지 않습니다.';
        } else if (message.includes('quota')) {
            return 'API 할당량이 초과되었습니다. 잠시 후 다시 시도해주세요.';
        } else if (message.includes('network') || message.includes('fetch')) {
            return '네트워크 연결을 확인해주세요.';
        } else if (message.includes('404')) {
            return '요청한 데이터를 찾을 수 없습니다.';
        } else if (message.includes('403')) {
            return 'API 접근이 거부되었습니다.';
        } else {
            return '데이터를 불러오는 중 오류가 발생했습니다.';
        }
    }

    /**
     * Update last updated time display
     */
    updateLastUpdatedTime() {
        if (this.state.lastFetch) {
            const timeString = new Date(this.state.lastFetch).toLocaleString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            this.elements.lastUpdated.querySelector('.update-time').textContent = timeString;
        }
    }

    /**
     * Check if cache is valid
     */
    isCacheValid() {
        if (!this.state.lastFetch) return false;
        return Date.now() - this.state.lastFetch < this.config.cacheDuration;
    }

    /**
     * Show modal
     */
    showModal() {
        this.elements.aboutModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    /**
     * Hide modal
     */
    hideModal() {
        this.elements.aboutModal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    /**
     * Debounce function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Utility functions for Korean localization
const KoreanUtils = {
    /**
     * Format duration in Korean
     */
    formatDuration(seconds) {
        if (seconds < 60) {
            return `${seconds}초`;
        } else {
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            return remainingSeconds > 0 ? `${minutes}분 ${remainingSeconds}초` : `${minutes}분`;
        }
    },

    /**
     * Format large numbers in Korean
     */
    formatLargeNumber(num) {
        if (num >= 100000000) {
            return (num / 100000000).toFixed(1).replace('.0', '') + '억';
        } else if (num >= 10000) {
            return (num / 10000).toFixed(1).replace('.0', '') + '만';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1).replace('.0', '') + '천';
        }
        return num.toLocaleString('ko-KR');
    }
};

// Service Worker registration for offline support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check for required features
    if (!window.fetch) {
        document.body.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #ff6b6b;">
                <h2>지원되지 않는 브라우저</h2>
                <p>이 애플리케이션은 최신 브라우저가 필요합니다.</p>
            </div>
        `;
        return;
    }

    // Initialize the app
    window.koreaShortsAnalyzer = new KoreaShortsAnalyzer();
});

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { KoreaShortsAnalyzer, KoreanUtils };
}
