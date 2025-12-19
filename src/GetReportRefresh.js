// services/GetReportRefresh.js
import { customReportFetch } from "../services/customReportFetch.js";
import { Delay } from "./utils/Dealy.js";

export const GetReportRefresh = async (datasetId, accessToken) => {
  const res = await customReportFetch.get(
    `/groups/${process.env.EASTWAY_GROUP_ID}/datasets/${datasetId}/refreshes`,
    {
      params: { $top: 1 },
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.data.value.length) {
    return false;
  }

  const latestRefresh = res.data.value[0];

  await Delay(1000);

  return latestRefresh;
};
