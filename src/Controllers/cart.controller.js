import UserCart from "../Models/cart.model.js";

const recalcShopTotals = (shopCart) => {
  shopCart.totalPrice = (shopCart.items || []).reduce((sum, it) => sum + (it.price || 0) * (it.qty || 0), 0);
  shopCart.lastUpdated = new Date();
};

export const addToCart = async (req, res) => {
  try {
    const userId = req.user?._id?.toString() || req.body.userId; // fallback for testing
    if (!userId) return res.status(400).json({ success: false, message: "Missing userId" });

    const { shopId, shopName, item } = req.body;
    if (!shopId || !shopName || !item) return res.status(400).json({ success: false, message: "Missing fields" });

    const { id, name, qty, price, imageUrl, unit } = item;
    if (!id || !name || qty == null || price == null) return res.status(400).json({ success: false, message: "Invalid item" });

    let doc = await UserCart.findOne({ userId });
    if (!doc) doc = await UserCart.create({ userId, carts: [] });

    let shopCart = doc.carts.find((c) => c.shopId === shopId);
    if (!shopCart) {
      shopCart = { shopId, shopName, items: [], totalPrice: 0, lastUpdated: new Date() };
      doc.carts.push(shopCart);
    }

    const existing = shopCart.items.find((it) => it.id === id);
    if (existing) {
      existing.qty = qty;
      existing.price = price;
      if (imageUrl) existing.imageUrl = imageUrl;
      if (unit) existing.unit = unit;
    } else {
      shopCart.items.push({ id, name, qty, price, imageUrl, unit });
    }

    // Remove items with qty <= 0
    shopCart.items = shopCart.items.filter((it) => (it.qty || 0) > 0);
    recalcShopTotals(shopCart);

    await doc.save();
    return res.status(200).json({ success: true, carts: doc.carts });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const getCarts = async (req, res) => {
  try {
    const userId = req.user?._id?.toString() || req.query.userId;
    if (!userId) return res.status(400).json({ success: false, message: "Missing userId" });

    const doc = await UserCart.findOne({ userId });
    return res.status(200).json({ success: true, carts: doc?.carts || [] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteShopCart = async (req, res) => {
  try {
    const userId = req.user?._id?.toString() || req.query.userId;
    const { shopId } = req.params;
    if (!userId || !shopId) return res.status(400).json({ success: false, message: "Missing fields" });

    const doc = await UserCart.findOne({ userId });
    if (!doc) return res.status(200).json({ success: true, carts: [] });

    doc.carts = (doc.carts || []).filter((c) => c.shopId !== shopId);
    await doc.save();
    return res.status(200).json({ success: true, carts: doc.carts });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

export const clearAllCarts = async (req, res) => {
  try {
    const userId = req.user?._id?.toString() || req.query.userId;
    if (!userId) return res.status(400).json({ success: false, message: "Missing userId" });

    const doc = await UserCart.findOne({ userId });
    if (!doc) return res.status(200).json({ success: true, carts: [] });

    doc.carts = [];
    await doc.save();
    return res.status(200).json({ success: true, carts: [] });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};


