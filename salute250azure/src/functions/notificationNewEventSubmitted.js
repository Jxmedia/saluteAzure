const { app } = require("@azure/functions");
const sgMail = require("@sendgrid/mail");
sgMail.setApiKey(process.env.SENDGRID_KEY);

app.http("notificationNewEventSubmitted", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log(`Http function processed request for url "${request.url}"`);

    const data = await request.json();
    context.log(data, "data");
    //

    // const message = {
    //   to: "jns08d@gmail.com",
    //   from: "support@saluteacrossamerica250.com",
    //   subject: "New Event Submitted",
    //   text: "Check the event details for approval in the admin portal",
    //   html: "<strong>Sent from Salute250 Website</strong>",
    // };

    const message = {
      personalizations: [
        {
          to: [
            {
              email: "info@saa250.com",
            },
            {
              email: "info@saluteacrossamerica250.com",
            },
          ],

          bcc: [
            {
              email: "jns08d@gmail.com",
            },
          ],
        },
      ],

      from: {
        email: "support@saluteacrossamerica250.com",
        name: "Salute Across America 250",
      },

      templateId: "d-230f8338399f4ff4ae2474033860cac4",
      dynamic_template_data: {
        Event_Id: data,
      },
    };

    try {
      await sgMail.send(message);
      return {
        status: 200,
        body: JSON.stringify("Email sent!"),
      };
    } catch (err) {
      return {
        status: 500,
        body: JSON.stringify(err.toString()),
      };
    }
  },
});
