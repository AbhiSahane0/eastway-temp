// index.js
import dotenv from "dotenv";
dotenv.config({ path: "./.env" }); // force load from project root
import { GetToken } from "./src/GetToken.js";
import { getDatasets } from "./src/GetDatasets.js";
import { GetReportRefresh } from "./src/GetReportRefresh.js";
import sql from "mssql";

const emailSqlConfig = {
  user: process.env.EMAIL_DB_USER,
  password: process.env.EMAIL_DB_PWD,
  database: process.env.EMAIL_DB_NAME,
  server: process.env.EMAIL_DB_SERVER,
};

const accessToken = await GetToken();

const datasets = await getDatasets(accessToken);

// console.log(datasets);
// {
//     reportName: 'DSCO AOG Dashboard',
//     datasetId: 'a01b0e1f-3e51-44e4-97fa-dc60be36b631'
//   }

const reportRefreshData = [];

const processDatasets = async () => {
  for (const item of datasets) {
    const data = await GetReportRefresh(item.datasetId, accessToken);
    if (data) {
      reportRefreshData.push({ ...data, reportName: item.reportName });
    }
  }
};

// console.log(reportRefreshData);
// {
//     requestId: 'd69e1b6f-e25a-43ab-99f5-c9663393ef2f',
//     id: 2197726641,
//     refreshType: 'Scheduled',
//     startTime: '2025-12-18T08:03:28.417Z',
//     endTime: '2025-12-18T08:11:10.453Z',
//     status: 'Completed',
//     refreshAttempts: [ [Object], [Object] ],
//     reportName: 'DSCO AOG Dashboard'
//   }

await processDatasets();

const rows = reportRefreshData
  .map(
    (item) => `
    <tr style="background-color: #f2f2f2">
      <td style="padding: 8px; border: 1px solid #ddd">
        ${item.reportName}
      </td>
      <td style="padding: 8px; border: 1px solid #ddd">
        ${item.endTime}
      </td>
      <td style="padding: 8px; border: 1px solid #ddd">
        Total Shipment - 30 <br />
        Total Shipment - 30
      </td>
      <td style="padding: 8px; border: 1px solid #ddd">
        ${item.status}
      </td>
    </tr>
  `
  )
  .join("");

const body = `
<html>
  <body>
    <h1 style="font-family: Arial, Helvetica, sans-serif; color: #333">
      Eastway summary of import
    </h1>

    <table style="font-family: Arial; border-collapse: collapse; width: 100%;">
      <tr style="background-color: #04aa6d; color: white">
        <th style="padding: 12px; border: 1px solid #ddd">Report Name</th>
        <th style="padding: 12px; border: 1px solid #ddd">Dataset Refresh</th>
        <th style="padding: 12px; border: 1px solid #ddd">Summary</th>
        <th style="padding: 12px; border: 1px solid #ddd">Error in any</th>
      </tr>

      ${rows}
    </table>
  </body>
</html>
`;

const connectToEmailDB = async () => {
  try {
    await sql.connect(emailSqlConfig);

    await sql.query`
      INSERT INTO [dbo].[EmailsToSend]
      (
        [Flag],
        [ToEmail],
        [EmailSubject],
        [EmailBody]
      )
      VALUES
      (
        0,
        'user@example.com',
        'Eastway daily refresh report.',
        ${body}
      )
    `;
  } catch (err) {
    console.log("Error in connecting Email DB", err);
  }
};

connectToEmailDB();
