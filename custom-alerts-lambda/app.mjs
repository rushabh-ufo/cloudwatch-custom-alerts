import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
const ses = new SESClient({ region: 'ap-south-1'}); // change region if needed

export const lambdaHandler = async (event, context) => {
    console.log("Event received:", event);

    try {
        const snsRecord = event.Records[0].Sns;
        console.log("SNS Record:", snsRecord);
        const messageStr = snsRecord.Message;
        const messageObj = JSON.parse(messageStr);

        console.log("Parsed message:", messageObj);

        const alarmName = messageObj.AlarmName;
        const alarmDescription = messageObj.AlarmDescription || '';
        const currentState = messageObj.NewStateValue;
        const reason = messageObj.NewStateReason;
        const timeStamp = snsRecord.Timestamp;
        const region = messageObj.Region;

        let alarmCategory = 'WARNING'; // you can have custom logic to decide if this is WARNING or ERROR

        const environment = 'Staging' // this can be decided based on the attributes from the message from SNS



        const htmlBody = `
            <h2 style="color:#D32F2F;">🔥 ${environment} | CloudWatch Alarm Triggered - ${alarmCategory}</h2>
            <p><strong>Alarm Name:</strong> ${alarmName}</p>
            <p><strong>Status:</strong> ${currentState} </p>
            <p><strong>Reason:</strong> ${reason} </p>
            <p><strong>Timestamp:</strong> ${timeStamp}</p>
            <hr>
            <p style="color:#888;">This is an automated alert.</p>
        `;

        const params = {
            Source: "info@yourdomin.com", // update this to your verified SES email
            Destination: { ToAddresses: ["test@example.com"] }, // update this to have the list of recipient
            Message: {
                Subject: { Data: `🚨 ${alarmCategory} | ${environment} | CloudWatch Alert: ${alarmName}` },
                Body: { Html: { Data: htmlBody } }
            }
        };

        await ses.send(new SendEmailCommand(params))

    } catch (err) {
        console.error("Error processing alert:", err);
        throw err;
    }
  };
  