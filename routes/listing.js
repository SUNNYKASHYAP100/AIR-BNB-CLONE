const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedin, isOwner, validateListing} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer');
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });
const { getGeocode } = require('../controllers/listings');

router
 .route("/")
 .get(wrapAsync(listingController.index))
 .post(
    isLoggedin,
    upload.single("listing[image]"),
    validateListing, 
    wrapAsync(listingController.createListing)
  );

//New Route
router.get("/new", isLoggedin, listingController.renderNewForm);

router
 .route("/:id")
 .get(wrapAsync(listingController.showListing))
 .put(isLoggedin, isOwner, upload.single("listing[image]"), validateListing, 
  wrapAsync(listingController.updateListing)
  )
 .delete(isLoggedin, isOwner, wrapAsync(listingController.destroyListing)
);

//Edit Route
router.get("/:id/edit", isLoggedin, isOwner, wrapAsync(listingController.renderEditForm));

// Route to handle geocoding requests
router.get('/geocode', getGeocode);

module.exports = router;