const { chromium } = require('playwright');
const fs = require('fs');

async function crawlAudioInfo(url) {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    await page.goto(url);

    const containers = await page.$$('div.audio-player-container');
    console.log(`Found ${containers.length} audio containers`);
    const audioInfos = [];

    for (let i = 0; i < containers.length; i++) {
        try {
            console.log(`Processing container ${i + 1}/${containers.length}`);
            const container = containers[i];
            const audioElement = await container.$('audio');
            if (audioElement) {
                const audioId = await audioElement.getAttribute('id');
                console.log(`Processing audio element: ${audioId}`);
                
                // Click on the anchor element instead of audio element
                const anchorElement = await container.$('a.img-title.player-sound');
                if (anchorElement) {
                    console.log(`Found anchor element for ${audioId}, clicking...`);
                    await anchorElement.scrollIntoViewIfNeeded(); // Scroll into view
                    await page.waitForFunction(el => el.offsetParent !== null, {}, anchorElement); // Ensure visibility
                    await anchorElement.click(); // Click on the anchor to reveal audio
                    
                    // Add a small delay to let any dynamic content load
                    await page.waitForTimeout(1000);
                } else {
                    console.log(`No anchor element found for ${audioId}`);
                }
                
                const audioLink = await audioElement.getAttribute('src');
                const titleElement = await container.$('h3.soundtitle');
                const title = titleElement ? await titleElement.textContent() : null;
                
                // Extract icon information
                const iconElement = await container.$('div.audio-img img');
                let iconSrc = iconElement ? await iconElement.getAttribute('src') : null;
                const iconAlt = iconElement ? await iconElement.getAttribute('alt') : null;
                
                // Ensure iconSrc has full URL
                if (iconSrc && !iconSrc.startsWith('http')) {
                    iconSrc = `https://mixrelax.com${iconSrc}`;
                }
                
                console.log(`Audio ${audioId}: ${title} - ${audioLink} - Icon: ${iconSrc}`);
                audioInfos.push({ audioId, audioLink, title, iconSrc, iconAlt });
            }
        } catch (error) {
            console.error(`Error processing container ${i + 1}:`, error.message);
            continue; // Continue with next container
        }
    }

    await browser.close();

    // Write to JSON file
    fs.writeFileSync('audioInfos.json', JSON.stringify(audioInfos, null, 2));
    return audioInfos;
}

module.exports = { crawlAudioInfo };