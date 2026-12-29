const SavedItem = require("../models/SavedItem");

async function listItems(req, res, next) {
  try {
    const { type, q } = req.query;
    const filter = { user: req.user._id };
    if (type && type !== "all") {
      filter.type = type;
    }
    if (q && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ title: regex }, { content: regex }];
    }

    const items = await SavedItem.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

async function getItem(req, res, next) {
  try {
    const item = await SavedItem.findOne({ _id: req.params.id, user: req.user._id });
    if (!item) return res.status(404).json({ error: "Saved item not found." });
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const deleted = await SavedItem.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) return res.status(404).json({ error: "Saved item not found." });
    return res.json({ success: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = { listItems, getItem, deleteItem };
