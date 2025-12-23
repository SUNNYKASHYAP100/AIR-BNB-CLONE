const Listing = require("../models/listing.js");
const geocode = require('../geocode'); // Adjust the path to geocode.js
const OpenCage = require('opencage-api-client');

module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
    
    if (!listing) {
      req.flash("error", "Listing you requested for does not exist!");
      return res.redirect("/listings"); // Add return to prevent further execution
    }
    console.log(listing);
    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {
  // Forward geocode address to get coordinates
  try {
    // Perform geocoding using OpenCage API
    const response = await OpenCage.geocode({
      q: req.body.listing.location,
      key: process.env.OPENCAGE_API_KEY // API key from environment variable
    });

    if (response.results.length > 0) {
      const { lat, lng } = response.results[0].geometry; // Adjust based on actual response structure
      const coordinates = [lng, lat]; // Convert to [longitude, latitude]
      // console.log('Coordinates:', coordinates); // Print coordinates to console
      
      // Create and save new listing
      let url = req.file.path;
      let filename = req.file.filename;
      const newListing = new Listing({
        ...req.body.listing,
        owner: req.user._id,
        image: { url, filename },
        coordinates: { type: 'Point', coordinates }
      });
      let savedListing = await newListing.save();
      console.log(savedListing);
      req.flash("success", "New Listing Created!");
      res.redirect("/listings");
    } else {
      console.log('No results found for the provided address');
      res.status(400).send('No results found for the provided address');
    }
  } catch (error) {
    console.error('Error during geocoding or listing creation:', error);
    res.status(500).send('Error during geocoding or listing creation');
  }

    
    
    // let url = req.file.path;
    // let filename = req.file.filename;    
    // const newListing = new Listing(req.body.listing);
    // newListing.owner = req.user._id;
    // newListing.image = {url, filename};
    // await newListing.save();
    // req.flash("success", "New Listing Created!");
    // // Redirect to the index page after successfully creating the listing
    // res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
      req.flash("error", "Listing you requested for does not exist!");
      return res.redirect("/listings"); // Add return to prevent further execution
    }
    let originalImageURL = listing.image.url;
    originalImageURL = originalImageURL.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing,  originalImageURL});
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if(typeof req.file  !== "undefined"){
      let url = req.file.path;
      let filename = req.file.filename;
      listing.image = {url, filename};
      await listing.save();
    }
    
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", " Listing Deleted!");
    res.redirect("/listings");
  };

// Add the new getGeocode function here
module.exports.getGeocode = async (req, res) => {
  const address = req.query.address;

  if (!address) {
      return res.status(400).json({ error: 'Address is required' });
  }

  try {
      const location = await geocode(address);
      if (location) {
          res.json(location);
      } else {
          res.status(404).json({ error: 'Location not found' });
      }
  } catch (error) {
      console.error('Geocoding error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
  }
}; 