import axios from "axios";

export async function getDatasets(accessToken) {
  const res = await axios.get(
    `https://api.powerbi.com/v1.0/myorg/groups/${process.env.EASTWAY_GROUP_ID}/datasets`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  const reportData = res.data.value.map((item) => ({
    reportName: item.name,
    datasetId: item.id,
  }));

  //   console.log(res.data);

  return reportData;
}
