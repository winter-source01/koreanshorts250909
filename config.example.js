/**
 * Configuration Example for Korea Trending Shorts Analyzer
 * 
 * Instructions:
 * 1. Copy this file to 'config.js'
 * 2. Replace 'YOUR_YOUTUBE_API_KEY' with your actual YouTube Data API v3 key
 * 3. Modify other settings as needed
 * 4. Make sure to add 'config.js' to your .gitignore file to keep your API key secure
 */

const CONFIG = {
    // YouTube Data API v3 Key
    // Get your API key from: https://console.cloud.google.com/
    apiKey: 'YOUR_YOUTUBE_API_KEY',
    
    // Region code for trending videos (KR = South Korea)
    regionCode: 'KR',
    
    // Maximum number of videos to display
    maxResults: 10,
    
    // Video category ID (20 = Gaming, which often contains shorts)
    // You can change this to other categories or remove it to get all categories
    videoCategoryId: '20',
    
    // Cache duration in milliseconds (5 minutes = 5 * 60 * 1000)
    cacheDuration: 5 * 60 * 1000,
    
    // Debounce delay for refresh button in milliseconds
    debounceDelay: 300,
    
    // Enable/disable features
    features: {
        lazyLoading: true,
        offlineSupport: true,
        errorReporting: true,
        analytics: false // Set to true if you want to add analytics
    },
    
    // API endpoints
    endpoints: {
        youtube: 'https://www.googleapis.com/youtube/v3',
        // Add other endpoints if needed
    },
    
    // UI customization
    ui: {
        theme: 'dark', // 'dark' or 'light'
        language: 'ko', // 'ko' for Korean, 'en' for English
        showChannelAvatars: true,
        showViewCounts: true,
        showUploadTimes: true
    }
};

// Export for use in main script
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
} else {
    window.CONFIG = CONFIG;
}
