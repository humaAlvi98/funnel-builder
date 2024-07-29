const PlanModel = require("../models/plan");

exports.getAllPlans = async (req, res) => {
  
    try {
      const plans = await PlanModel.find({});
      res.status(200).json({data: plans, status:200});
    } catch(error) {
        res.status(500).json({message: error.message, status: 500});
    }
  };