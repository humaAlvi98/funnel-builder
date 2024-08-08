const express = require('express')
const router = express.Router();
const WorkspaceController = require("../controllers/workspace.controller");

router.post('/create', WorkspaceController.create);
router.get('/getByCompanyId/:id', WorkspaceController.getCompanyWorkspaces);
router.get('/getById/:id', WorkspaceController.findOne);
router.patch('/update/:id', WorkspaceController.update);
router.delete('/delete/:id', WorkspaceController.delete);
router.post('/addUser', WorkspaceController.addUserInWorkspace);

module.exports = router;
