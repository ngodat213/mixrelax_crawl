const { crawlAudioInfo } = require('./infos');

// URL to crawl
const url = 'https://mixrelax.com/';

// Execute the crawl function
crawlAudioInfo(url).then(infos => {
    console.log('Crawled Audio Information:', infos);
}).catch(error => {
    console.error('Error during crawling:', error);
});
