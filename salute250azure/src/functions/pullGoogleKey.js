const { app } = require("@azure/functions");
const google = process.env.GOOGLE_API;

app.http("pullGoogleKey", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log(`Http function processed request for url "${request.url}"`);

    const name = request.query.get("name") || (await request.text()) || "world";

    return {
      // status: 200, /* Defaults to 200 */
      body: JSON.stringify(google),
    };
  },
});
