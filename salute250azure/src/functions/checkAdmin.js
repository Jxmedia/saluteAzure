const { app } = require("@azure/functions");

app.http("checkAdmin", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log(`Http function processed request for url "${request.url}"`);

    const data = await request.json();
    context.log(data, "data");

    // if (!data) {
    //   return {
    //     status: 400,
    //     body: JSON.stringify({ success: false }),
    //   };
    // }

    if (data.password === process.env.ADMIN_PASSWORD) {
      return {
        status: 200,
        body: JSON.stringify({ success: true }),
      };
    } else {
      return {
        status: 401,
        body: JSON.stringify({ success: false }),
      };
    }
  },
});
