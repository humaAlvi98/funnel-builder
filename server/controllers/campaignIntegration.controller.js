const CampaignMetaDataModel = require('../models/campaignMetaData');
const CampaignModel = require('../models/campaign');
const PageModel = require('../models/page');
const logger = require('../config/logger');
const fbEvents = require('../utils/helpers/metaPixelEventsList');
const tiktokEvents = require('../utils/helpers/tiktokPixelEventsList');
const axios = require('axios');
const crypto = require('crypto');

//To retrieve both fb events and user custom events
exports.getAllEventsData = async (req, res) => {
    try {
        const id = req.params.id;
        const campaignMeta = await CampaignMetaDataModel.findOne({ campaign: id });
        if (!campaignMeta) {
            return res.status(404).send({ message: 'Campaign not found', status: 404 });
        }
        return res.status(200).json({
            fbEvents: fbEvents,
            userCustomEvents: campaignMeta.customActions
        });
    } catch (error){
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

//send fb event to meta 
exports.sendEvent = async (req, res) => {
    try {
        const campaignId = req.body.id; //campaignId
        const event = req.body.event; //event name
        const eventSourceUrl = req.body.eventSourceUrl;
        const userData = req.body.userData;
        const anonymousId = req.body.anonymousId;

        if (req.body === null || Object.keys(req.body).length === 0 || !req.body.event) {
            return res.status(400).send({ message: "Body cannot be empty.", status: 400 });
        }
        //first check if campaign facebook integration exists or not
        //if facebook inetgration exists then look for the sent event that either it exists in mapped events or not
        //if it exists then send the event to meta pixel else do nothing

        /*
            need event name, event source url ( page url), user data if any , anonymousId
            if user data is present then hash the data (like user email, contact no. etc)
        */

            const campaignData = await CampaignModel.findById(campaignId);

            if(campaignData?.attributes?.isFacebookIntegrated){

                const pixelId = campaignData.attributes?.facebook?.pixelId;
                const accessToken = campaignData.attributes?.facebook?.accessToken;
                const mappedEvents = campaignData.attributes?.facebook?.eventMapping;
                const fbEventName = mappedEvents[event];

                if(fbEventName){
                  
                    const response = await axios.post(
                        `https://graph.facebook.com/v16.0/${pixelId}/events`,
                        {
                          data: [
                            {
                              event_name: fbEventName, // Mapped Facebook event
                              event_time: Math.floor(new Date() / 1000),
                              event_source_url: eventSourceUrl,
                              user_data: hashData(userData),
                              custom_data: {anonymousId: anonymousId } // Custom event data
                            }
                          ]
                        },
                        {
                          params: { access_token: accessToken }
                        }
                      );
                      console.log('Event successfully sent:', response.data);
                }

            }
        return res.sendStatus(204);
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

function hashData(data) {
    let hashedObject = {};

    // Check if the value is an object and not null
    if (typeof data === 'object' && data !== null) {
        for (let key in data) {
            if (data.hasOwnProperty(key)) {
                hashedObject[key] = hashUserData(data[key]);
            }
        }
    } else {
        hashedObject = hashUserData(data);
    }

    return hashedObject;
}

// Function to hash user data (emails, phones, etc.)
const hashUserData = (data) => {
    return crypto.createHash('sha256').update(data).digest('hex');
};

exports.isCustomActionMapped = async (req, res) => {
    try {
        const id = req.params.id;   //campaign id    
        if (req.body === null || Object.keys(req.body).length === 0) {
            return res.status(400).send({ message: "Body cannot be empty.", status: 400 });
        }

        const type = req.body.type;
        const src = req.body.src || req.body.label;

        const campaignData = await CampaignModel.findById(id);

        if(campaignData?.attributes?.isFacebookIntegrated === false){
            return res.status(404).send({ message: 'Campaign is not integrated with facebook.', status: 404 });
        }
        const campaignMeta = await CampaignMetaDataModel.findOne({ campaign: id });
        if (!campaignMeta) {
            return res.status(404).send({ message: 'Campaign not found', status: 404 });
        }
        let eventResponse = {};
        let eventsArray = campaignData?.attributes?.facebook?.integrationData?.eventMappings || []; 
        for (const element of campaignMeta.customActions) {
            if(type === 'button'){
                if (element.type == type && element.label == src) {
                    eventResponse = await getMappedEvent(eventsArray, element.label)
                    return res.status(200).json(eventResponse);
                }
            } if(type === 'video' && element.type == type){
                console.log(element.src)
                let dbVideoPlatform = getPlatformFromUrl(element.src);
                let inputVideoPlatform = getPlatformFromUrl(src);
                let dbVideoUrlId = extractVideoId(element.src, dbVideoPlatform);
                let inputVideoUrlId = extractVideoId(src, inputVideoPlatform); 
                //console.log(dbVideoUrlId, inputVideoUrlId);
                if (element.type == type && dbVideoUrlId == inputVideoUrlId) {
                    eventResponse = await getMappedEvent(eventsArray, element.src)
                    return res.status(200).json(eventResponse);
                }
            }
            else if (element.type == type && element.src == src) {
                eventResponse = await getMappedEvent(eventsArray, element.src)
                return res.status(200).json(eventResponse);
            }
        }
        return res.status(200).json({  metaEvent: null, isMapped: false });
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

async function getMappedEvent(eventsArray, src) {
    try {
        let isMapped = false;
        for( const element of eventsArray) {
            isMapped = compareSrc(element?.customElement, src);
            if( isMapped ) {
                return { metaEvent: element?.metaEvent, isMapped: isMapped };
            }
        }
        return { metaEvent: null, isMapped: false };
    } catch (error) {
        logger.error(error);
        return { metaEvent: null, isMapped: false };
    }
}

function compareSrc(object, input) {

    const objSrc = object.toLowerCase();
    const inputSrc = input.toLowerCase();
 
    // Function to extract the relevant part based on different cases
    function extractRelevantPart(text) {
        if (text.includes('button') && text.includes('-')) {
            const parts = text.split(/[:\-]/);
            if (parts.length >= 2) {
                return parts[1].trim();  // Get the part between colon and dash
            }
        }
        else {
            // For other cases
            return text.split(':').slice(1).join(':').trim();
        }
        return text;
    }
    const normalizedObjSrc = extractRelevantPart(objSrc);
    return normalizedObjSrc.includes(inputSrc);
}

function extractVideoId(url, platform) {
    let videoId = '';

    if (platform === 'youtube') {
        const watchPattern = /watch\?v=([a-zA-Z0-9_-]+)/; // for db URLs
        const embedPattern = /embed\/([a-zA-Z0-9_-]+)/; // for frontend input URLs

        if (watchPattern.test(url)) {
            videoId = url.match(watchPattern)[1];
        } else if (embedPattern.test(url)) {
            videoId = url.match(embedPattern)[1];
        }
    } else if (platform === 'vimeo') {
        const vimeoPattern = /vimeo\.com\/(?:video\/|)(\d+)/;
        videoId = url.match(vimeoPattern) ? url.match(vimeoPattern)[1] : '';
    } else if (platform === 'dailymotion') {
        const dailymotionPattern = /dailymotion\.com\/(?:video|hub)\/([^_]+)/;
        videoId = url.match(dailymotionPattern) ? url.match(dailymotionPattern)[1] : '';
    }else {
        videoId = url;
    }

    return videoId;
}

function getPlatformFromUrl(url) {
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
        return 'youtube';
    } else if (url.includes('vimeo.com')) {
        return 'vimeo';
    } else if (url.includes('dailymotion.com')) {
        return 'dailymotion';
    } else {
        return 'unknown';
    }
}
