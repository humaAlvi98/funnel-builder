const CampaignMetaDataModel = require('../../models/campaignMetaData');
const CampaignModel = require('../../models/campaign');
const PageModel = require('../../models/page');
const logger = require('../../config/logger');

async function saveCustomActions( id ) {
    try {
        const campaignExist = await CampaignModel.findOne({ _id: id });
        if (!campaignExist) {
            return res.status(404).send({ message: 'Campaign not found', status: 404 });
        }

        const campaignMetaExist = await CampaignMetaDataModel.findOne({ campaign: id });
        const customActions = await retrieveCustomActions(campaignExist);
        if (campaignMetaExist) {
            await CampaignMetaDataModel.findOneAndUpdate(
                { campaign: id },
                { customActions: customActions },
                { new: true }
            );
            return { message: 'Custom actions updated successfully', isError: false };
        } else {
            await CampaignMetaDataModel.create({ campaign: id, customActions: customActions });
            return { message: 'Custom actions saved successfully', isError: false };
        }

    } catch (err) {
        logger.error(err);
        return { message: 'Error occurred', isError: true };
    }
};


async function retrieveCustomActions(campaign) {
    try {
        const customActions = []; 
        const pagesArray = campaign?.pages || [];
        
        for (const element of pagesArray) {
            let page = await PageModel.findById(element);
            
            if (page && page.jsonData) {
                // Recursive function to find all objects that contain 'buttons' key
                function findButtons(obj) {
                    if (obj && typeof obj === 'object') {
                        for (const key in obj) {
                            if (key === 'buttons' && Array.isArray(obj[key])) {
                                // If 'buttons' key is found, push each button to customActions
                                obj[key].forEach(button => {
                                    customActions.push({
                                        label: button.label,
                                        pageCustomId: page.id,
                                        type: 'button'
                                    });
                                });
                            }else if( key === 'type' && obj[key]=== 'Video'){
                                if (obj.props && obj.props.src) {
                                    customActions.push({
                                        src: obj.props.src,
                                        type: 'video'
                                    });
                                }
                            } 
                            else if( key === 'type' && obj[key]=== 'Form'){
                                if (obj.props && obj.props.Heading) {
                                    customActions.push({
                                        src: obj.props.Heading,
                                        type: 'form'
                                    });
                                }
                            } 
                            else if( key === 'type' && obj[key]=== 'Dropdown'){
                                if (obj.props && obj.props.Heading) {
                                    customActions.push({
                                        src: obj.props.Heading,
                                        type: 'dropdown'
                                    });
                                }
                            } 
                            else if( key === 'type' && obj[key]=== 'Choice'){
                                if (obj.props && obj.props.Heading) {
                                    customActions.push({
                                        src: obj.props.Heading,
                                        type: 'choice'
                                    });
                                }
                            } 
                            else if( key === 'type' && obj[key]=== 'Message'){
                                if (obj.props && obj.props.Heading) {
                                    customActions.push({
                                        src: obj.props.Heading,
                                        type: 'message'
                                    });
                                }
                            } 
                            else if (typeof obj[key] === 'object') {
                                // Recursively search for 'buttons' in nested objects
                                findButtons(obj[key]);
                            }
                        }
                    }
                }

                // Start searching for 'buttons' within the page's jsonData
                findButtons(page.jsonData);
            }
            customActions.push({
                name: page?.name,
                src: page.id,
                type: 'page'
            });
        }
        
        //console.log(customActions);  // Output the collected buttons
        return customActions;  // Return the array for further use if needed
    } catch (error) {
        logger.error("Error retrieving custom actions:", error);
        return [];  // Return an empty array in case of any error
    }
}
module.exports = { saveCustomActions };   