

// export const getNearbyShops = async (req, res) => {

//     try {
//         const userLocation = req.user.location;
//         if (!userLocation || !userLocation.latitude || !userLocation.longitude) {
//             return res.status(400).json({ message: "User location not available or invalid" });
//         }

//         const { latitude, longitude } = userLocation;
//         const page = parseInt(req.query.page) || 1;
//         const limit = 5;
//         const skip = (page - 1) * limit;

//         const aggregateQuery = [
//             {
//                 $geoNear: {
//                     near: {
//                         type: "Point",
//                         coordinates: [longitude, latitude],
//                     },
//                     distanceField: "distance",
//                     maxDistance: 5000, // in meters
//                     spherical: true,
//                 },
//             },
//             { $skip: skip },
//             { $limit: limit },
//         ];

//         const shops = await Shop.aggregate(aggregateQuery);
//         const totalShops = await Shop.countDocuments(); // Approx count

//         if (!shops.length) {
//             return res.status(404).json({ message: "No shops found nearby" });
//         }

//         res.status(200).json({
//             success: true,
//             currentPage: page,
//             totalPages: Math.ceil(totalShops / limit),
//             totalShops,
//             shops,
//         });


//     } catch (err) {
//         res.status(500).json({ success: false, message: err.message });
//     }
// };



import Shop from "../Models/shopauth.model.js";

export const getNearbyShops = async (req, res) => {
    try {
        if (!req.user.location?.coordinates) {
            return res.status(400).json({ message: "User location not available" });
        }

        const [longitude, latitude] = req.user.location.coordinates;
        const page = parseInt(req.query.page) || 1;
        const limit = 5;
        const skip = (page - 1) * limit;

        const shops = await Shop.aggregate([
            {
                $geoNear: {
                    near: { type: "Point", coordinates: [longitude, latitude] },
                    distanceField: "distance",
                    maxDistance: 5000,
                    spherical: true
                }
            },
            { $skip: skip },
            { $limit: limit }
        ]);

        res.status(200).json({
            success: true,
            shops,
            currentPage: page,
            totalPages: Math.ceil((await Shop.countDocuments()) / limit)
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
