const express = require("express");
const router = express.Router();
const traitController = require("../controllers/traitController");
const { validate } = require("../middleware/validate");
const { createTraitSchema } = require("../validation/traitValidator");

// CRUD
router.post("/", validate(createTraitSchema), traitController.createTrait);
router.get("/", traitController.listTraits);
router.get("/:id", traitController.getTrait);
router.put("/:id", validate(createTraitSchema), traitController.updateTrait);
router.delete("/:id", traitController.deleteTrait);

// helper
router.get("/:id/bucket", traitController.getBucket);

module.exports = router;
