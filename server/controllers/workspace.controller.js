const WorkspaceModel = require('../models/workspace');
const CompanyModel = require('../models/company');
const logger = require("../config/logger");
const mongoose = require("mongoose");

exports.create = async (req, res) => {
    const body = req.body;

    if (req.body === null || Object.keys(req.body).length === 0 ){
        return res.status(400).send({ message: "Body can not be empty.", status: 400 });
    }
    else
    {
        //name and userID
        const newWorkspace = new WorkspaceModel({ name: body.name, users: body.userId });
        await newWorkspace.save().then(async data => {
            //add workspace in a user's company too
            const company = await CompanyModel.findOne({ users: { $in: [body.userId] } })
            if(company){
                company.workspaces.push(data._id);
                await company.save();
            }
            res.send({
                message: "Workspace created successfully.",
                data: data, 
                status: 200
            });
        }).catch(err => {
            logger.error(err)
            res.status(500).json({ message: 'Internal server error', status: 500 });
        });
    }

};

exports.getCompanyWorkspaces = async (req, res) => {
  
    try {
      const companyId = req.params.id;
      const workspaces = await CompanyModel.findById(companyId).populate([{ path: 'workspaces'}]).lean().exec();
      res.status(200).json({data: workspaces, status:200});
    } catch(error) {
        logger.error(error);
        res.status(500).json({message: "Internal server error.", status: 500});
    }
};

exports.findOne = async (req, res) => {
    try {
        const id = req.params.id;
        if(mongoose.Types.ObjectId.isValid(id)) {
            const data = await WorkspaceModel.findOne({ _id: id } );
            if(data==null)
                res.status(404).send({ message: "Workspace not found." , status: 404});
            else
                res.status(200).json({ data, status: 200 });
        }
        else{
            res.status(400).send({ message: "Please provide correct id." , status: 400});
        }
    } catch (error) {
        logger.error(error)
        res.status(500).json({ message: 'Internal server error', status: 500 });
    }
};

exports.update = async (req, res) => {
    try {
        if(req.body === null || Object.keys(req.body).length === 0 ) {
            return res.status(400).send({ message: "Body can not be empty.", status: 400 });
        }
        const id = req.params.id;
        let bodyData = req.body;
        const data = await WorkspaceModel.findByIdAndUpdate(id, {$set: bodyData}, { new: true })
        if (!data) {
            res.status(404).send({
                message: 'Workspace not found.', status: 404
            });
        }else{
            res.send({ message: "Workspace updated successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

exports.delete = async (req,res) => {
    try {
        const id = req.params.id;
       
        const workspace = await WorkspaceModel.findById(id);
        if (!workspace) {
            res.status(404).send({
                message: 'Workspace not found.', status: 404
            });
        }else{
            if(workspace.attributes?.type !== undefined && workspace.attributes.type  === 'default'){
                return res.status(404).send({ message: "Default workspace can't be deleted.", status: 404 });
            }
            const company = await CompanyModel.find({ workspaces: { $in: [id] } });
            //adding workspaces in company's default workspace
            if(company){

                let defaultWorkspace = company.defaultWorkspace;
                let secondWorkspace = await WorkspaceModel.findById(defaultWorkspace);
            
                if(secondWorkspace){
                    secondWorkspace.campaigns.push(data?.campaigns);
                    await secondWorkspace.save();
                }
            }  
            await WorkspaceModel.deleteOne({_id: id});
         
            res.send({ message: "Workspace deleted successfully.", status: 200})
        }
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};

exports.addUserInWorkspace = async (req, res) => {
    try {
        const workspaceId = req.body.workspaceId;
        const user = req.body.userId;

        const data = await WorkspaceModel.updateOne(
            { _id: workspaceId},
            { $push: { users: user } }
          );
        return res.status(200).json({ message: "User added successfully.", status: 200 });  
    } catch (error) {
        logger.error(error);
        res.status(500).json({message: 'Internal server error', status: 500}); 
    }
};