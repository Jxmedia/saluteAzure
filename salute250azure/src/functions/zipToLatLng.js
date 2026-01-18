const { app } = require("@azure/functions");
const google = process.env.GOOGLE_API;

app.http("zipToLatLng", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log(`Http function processed request for url "${request.url}"`);

    const zip = await request.json();
    context.log(zip, "zip");
    context.log(google);

    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      zip
    )}&key=${google}`;

    try {
      const res = await fetch(url); // ✅ native fetch (Node.js 18+)
      const data = await res.json();

      if (data.status !== "OK" || !data.results?.length) {
        return {
          status: 500,
          body: JSON.stringify(`Geocoding failed: ${data.status}`),
        };
      }

      const location = data.results[0].geometry.location;

      return {
        status: 200,

        body: JSON.stringify({
          zip,
          lat: location.lat,
          lng: location.lng,
        }),
      };
    } catch (error) {
      return {
        status: 500,
        body: JSON.stringify(`Server error: ${error.message}`),
      };
    }
  },
});
