import Ad from '../models/Ad.js';

// @desc    Get all ads
// @route   GET /api/ads
// @access  Private
const getAds = async (req, res) => {
  const pageSize = Number(req.query.limit) || 10;
  const page = Number(req.query.page) || 1;

  const count = await Ad.countDocuments();
  const ads = await Ad.find()
    .populate('createdBy', 'name')
    .limit(pageSize)
    .skip(pageSize * (page - 1))
    .sort({ createdAt: -1 });

  res.json({ ads, page, pages: Math.ceil(count / pageSize), count });
};

// @desc    Create a new ad
// @route   POST /api/ads
// @access  Private/Admin
const createAd = async (req, res) => {
  const { title, description, imageUrl, linkUrl, status, publishDate, expiryDate } = req.body;

  const ad = new Ad({
    title,
    description,
    imageUrl,
    linkUrl,
    status: status || 'Active',
    publishDate: publishDate || Date.now(),
    expiryDate,
    createdBy: req.user._id,
  });

  const createdAd = await ad.save();
  res.status(201).json(createdAd);
};

// @desc    Update an ad
// @route   PUT /api/ads/:id
// @access  Private/Admin
const updateAd = async (req, res) => {
  const { title, description, imageUrl, linkUrl, status, publishDate, expiryDate } = req.body;

  const ad = await Ad.findById(req.params.id);

  if (ad) {
    ad.title = title || ad.title;
    ad.description = description || ad.description;
    ad.imageUrl = imageUrl || ad.imageUrl;
    ad.linkUrl = linkUrl || ad.linkUrl;
    ad.status = status || ad.status;
    ad.publishDate = publishDate || ad.publishDate;
    ad.expiryDate = expiryDate || ad.expiryDate;

    const updatedAd = await ad.save();
    res.json(updatedAd);
  } else {
    res.status(404);
    throw new Error('Ad not found');
  }
};

// @desc    Delete an ad
// @route   DELETE /api/ads/:id
// @access  Private/Admin
const deleteAd = async (req, res) => {
  const ad = await Ad.findById(req.params.id);

  if (ad) {
    await ad.deleteOne();
    res.json({ message: 'Ad removed' });
  } else {
    res.status(404);
    throw new Error('Ad not found');
  }
};

// @desc    Track ad click
// @route   PATCH /api/ads/:id/track-click
// @access  Public
const trackAdClick = async (req, res) => {
  const ad = await Ad.findById(req.params.id);

  if (ad) {
    ad.totalClicks += 1;
    await ad.save();
    
    // In Phase 4, we'll implement detailed click tracking in a separate collection.
    // For now, just incrementing the counter.
    
    res.json({ message: 'Click tracked successfully', totalClicks: ad.totalClicks });
  } else {
    res.status(404);
    throw new Error('Ad not found');
  }
};

export {
  getAds,
  createAd,
  updateAd,
  deleteAd,
  trackAdClick,
};
