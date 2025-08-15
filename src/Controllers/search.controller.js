import Shop from "../Models/shopauth.model.js";
import ShopItem from "../Models/shopitem.model.js";

export const searchAll = async (req, res) => {
  try {
    const query = (req.query.q || "").trim();
    if (!query) {
      return res.status(200).json({ success: true, shops: [], items: [] });
    }

    const regex = new RegExp(query, "i");

    const [shops, items] = await Promise.all([
      Shop.find({
        $or: [
          { shopName: regex },
          { shopCategory: regex },
          { shopAddress: regex }
        ]
      })
        .limit(20)
        .lean(),
      ShopItem.aggregate([
        {
          $match: {
            $or: [
              { name: { $regex: regex } },
              { category: { $regex: regex } },
              { description: { $regex: regex } }
            ]
          }
        },
        {
          $lookup: {
            from: "shopdetails",
            localField: "shopId",
            foreignField: "_id",
            as: "shop"
          }
        },
        { $unwind: { path: "$shop", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            shopId: 1,
            name: 1,
            category: 1,
            description: 1,
            imageUrl: 1,
            units: 1,
            price: 1,
            mrp: 1,
            available: 1,
            shopName: "$shop.shopName"
          }
        },
        { $limit: 50 }
      ])
    ]);

    res.status(200).json({ success: true, shops, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


