const SavedItem = require("../models/SavedItem");

async function listItems(req, res, next) {
  try {
    const { type, q } = req.query;
    const match = { user: req.user._id };
    if (type && type !== "all") {
      match.type = type;
    }
    if (q && q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      match.$or = [{ title: regex }, { content: regex }];
    }

    // Fast lightweight list: return only a short preview instead of huge full content bodies
    const items = await SavedItem.aggregate([
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $limit: 100 },
      {
        $project: {
          type: 1,
          title: 1,
          createdAt: 1,
          updatedAt: 1,
          preview: { $substrCP: ["$content", 0, 140] },
        },
      },
    ]);

    return res.json({ items });
  } catch (err) {
    return next(err);
  }
}

async function getItem(req, res, next) {
  try {
    const item = await SavedItem.findOne({ _id: req.params.id, user: req.user._id }).lean();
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
