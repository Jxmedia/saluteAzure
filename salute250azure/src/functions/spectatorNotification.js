const { app } = require("@azure/functions");
const { CosmosClient } = require("@azure/cosmos");
const endpoint = process.env.COSMOS_ENDPOINT;
const key = process.env.COSMOS_KEY;
const client = new CosmosClient({ endpoint, key });
const database = client.database("Spectators");
const container = database.container("data");
const databaseEvents = client.database("Events");
const containerEvents = databaseEvents.container("data");
const sgMail = require("@sendgrid/mail");
sgMail.setApiKey(process.env.SENDGRID_KEY);

app.http("spectatorNotification", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",
  handler: async (request, context) => {
    context.log(`Http function processed request for url "${request.url}"`);

    //
    const querySpec = {
      query: "SELECT * FROM c ORDER BY c.created DESC",
    };

    const spectators = await container.items.query(querySpec).fetchAll();

    const querySpecEvents = {
      query: "SELECT * FROM c where c.approved = true ORDER BY c._created DESC",
    };

    const events = await containerEvents.items
      .query(querySpecEvents)
      .fetchAll();

    ///
    //
    function haversineDistance(lat1, lon1, lat2, lon2) {
      const toRad = (deg) => (deg * Math.PI) / 180;
      const R = 3958.8; // Radius in miles

      const dLat = toRad(lat2 - lat1);
      const dLon = toRad(lon2 - lon1);

      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

      return R * c;
    }
    ///
    //
    //
    //
    //
    for (const spectator of spectators.resources) {
      const specLng = spectator.latLng.lng;
      const specLat = spectator.latLng.lat;
      const radius = Number(
        spectator.spectator.distance.replace(/[^\d.]/g, ""),
      );
      const selectedEvents = spectator.selectedEvents;

      const nearbyEvents = events.resources.filter((event) => {
        const eventLng = event.lng;
        const eventLat = event.lat;
        const distance = haversineDistance(
          specLat,
          specLng,
          eventLat,
          eventLng,
        );
        const isWithinRadius = distance <= radius;
        const matchesType = selectedEvents.includes(event.eventType);

        return isWithinRadius && matchesType;
      });

      if (nearbyEvents.length > 0) {
        const eventDetails = `
<ul style="padding-left:16px;margin:0;">
  ${nearbyEvents
    .map((e) => {
      const date = new Date(
        Array.isArray(e.dateTime) ? e.dateTime[0] : e.dateTime,
      ).toLocaleString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      return `<li>${e.name} at ${date}</li>`;
    })
    .join("")}
</ul>
`;

        context.log(
          eventDetails,
          "nearby events for spectator",
          spectator.spectator.email,
        );
        // const msg = {
        //   to: "jns08d@gmail.com",
        //   from: "support@saluteacrossamerica250.com",
        //   subject: "📍 Events Near You!",
        //   text: `Hi there!\n\nHere are events happening near you:\n\n${eventDetails}\n\nEnjoy!`,
        // };

        const name =
          spectator.spectator.firstName + " " + spectator.spectator.lastName;

        const msg = {
          personalizations: [
            {
              to: [
                //  {
                //    email: "info@saa250.com",
                //  },
                //  {
                //    email: "info@saluteacrossamerica250.com",
                //  },
                {
                  email: "jns08d@gmail.com",
                },
              ],

              bcc: [
                //  {
                //    email: "jns08d@gmail.com",
                //  },
              ],
            },
          ],

          from: {
            email: "support@saluteacrossamerica250.com",
            name: "Salute Across America 250",
          },

          templateId: "d-7da9d9da9ca0481e9eeab2973bedf5cd",
          dynamic_template_data: {
            Event_details: eventDetails,
            Spectator_Name: name,
          },
        };

        try {
          await sgMail.send(msg);
          context.log(`✅ Email sent to ${spectator.spectator.email}`);
        } catch (error) {
          context.log.error(
            `❌ Failed to send email to ${spectator.spectator.email}:`,
            error,
          );
        }
      }
    }
    ///////////////////

    const name = request.query.get("name") || (await request.text()) || "world";

    return { body: `Hello, ${name}!` };
  },
});
